// Builds the one file a block page offers to copy. In the repo a page imports the sections and
// cards it is built from, and every block imports helpers and sample data from the shared modules
// (`_shared.tsx`, `_data.ts`). The copy is a single file anyway: the local modules are inlined in
// dependency order, the shared modules contribute only the declarations the block uses, and the
// package imports are merged and trimmed to the names the file still uses. The site's own pictures
// get their full address, so the copy shows them in any project.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { SITE_URL } from '../seo/structuredData';

/** A module whose name starts with `_` holds helpers or data, not a block */
const isSharedModule = (file: string) => path.basename(file).startsWith('_');

interface PackageImport {
  defaultName?: string;
  namespaceName?: string;
  /** Imported name → local name and whether it is a type */
  named: Map<string, { local: string; type: boolean }>;
  /** `import type { ... }` for every name */
  typeOnly: boolean;
}

interface Chunk {
  file: string;
  /** The statement's text, with its leading comments, and `export` removed outside the entry */
  text: string;
  /** Top-level names the statement declares */
  declares: string[];
  /** Identifiers the statement mentions */
  mentions: Set<string>;
  shared: boolean;
  /** No blank line before it in its file, so it stays right under the statement before it */
  tight: boolean;
}

function resolveLocal(fromFile: string, specifier: string): string {
  const base = path.resolve(path.dirname(fromFile), specifier);
  for (const ext of ['.tsx', '.ts']) {
    if (fs.existsSync(base + ext)) return base + ext;
  }
  throw new Error(`${path.basename(fromFile)}: cannot find the module "${specifier}"`);
}

function parse(file: string, text = fs.readFileSync(file, 'utf8')): ts.SourceFile {
  return ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
}

/**
 * The same file with the site's address before every `/images/` that starts an address in a string or a
 * template: at its start, or after a `(`, a quote, a comma or a space (`url(...)`, a `srcSet`). JSX text,
 * and a path that goes on from another host or folder, stay as they are.
 */
function withFullAddresses(source: ts.SourceFile): ts.SourceFile {
  let text = '';
  let end = 0;
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteral(node) || ts.isTemplateLiteralToken(node)) {
      text += source.text.slice(end, node.getStart(source));
      text += node.getText(source).replace(/(["'`(,\s])(?=\/images\/)/g, `$1${SITE_URL}`);
      end = node.getEnd();
    }
    node.forEachChild(visit);
  };
  visit(source);
  return parse(source.fileName, text + source.text.slice(end));
}

function declaredNames(statement: ts.Statement): string[] {
  if (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)
    || ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement) || ts.isEnumDeclaration(statement)) {
    return statement.name ? [statement.name.text] : [];
  }
  if (ts.isVariableStatement(statement)) {
    const names: string[] = [];
    const collect = (name: ts.BindingName) => {
      if (ts.isIdentifier(name)) names.push(name.text);
      else name.elements.forEach(el => { if (!ts.isOmittedExpression(el)) collect(el.name); });
    };
    statement.declarationList.declarations.forEach(d => collect(d.name));
    return names;
  }
  return [];
}

function mentionedNames(node: ts.Node): Set<string> {
  const names = new Set<string>();
  const visit = (n: ts.Node) => {
    if (ts.isIdentifier(n)) names.add(n.text);
    // A JSX tag like <Card> is an identifier too; `React.Fragment` gives React
    n.forEachChild(visit);
  };
  visit(node);
  return names;
}

/**
 * The statement's text with the comments right above it, minus a leading `export` keyword. A comment
 * parted from the statement by a blank line (a file's header) stays out.
 */
function statementText(statement: ts.Statement, source: ts.SourceFile, keepExport: boolean): string {
  const start = statement.getStart(source);
  let leading = source.text.slice(statement.getFullStart(), start);
  let lastBlank = -1;
  for (const m of leading.matchAll(/\n[ \t]*\r?\n/g)) lastBlank = (m.index ?? 0) + m[0].length;
  if (lastBlank >= 0) leading = leading.slice(lastBlank);
  leading = leading.replace(/^\s*\n/, '');

  let body = source.text.slice(start, statement.getEnd());
  const modifiers = ts.canHaveModifiers(statement) ? ts.getModifiers(statement) : undefined;
  const exportKeyword = modifiers?.find(m => m.kind === ts.SyntaxKind.ExportKeyword);
  if (exportKeyword && !keepExport) {
    const at = exportKeyword.getStart(source) - start;
    body = body.slice(0, at) + body.slice(exportKeyword.getEnd() - start).replace(/^\s+/, '');
  }
  return (leading + body).replace(/\s+$/, '');
}

/**
 * The block `entry` (a file in the library) as one self-contained module. Throws when two
 * inlined modules declare the same top-level name, or when a part uses an export form the
 * inliner does not handle.
 */
export function flattenBlock(entry: string): string {
  const order: string[] = [];
  const sources = new Map<string, ts.SourceFile>();
  const visiting = new Set<string>();

  const visit = (file: string) => {
    if (sources.has(file)) return;
    if (visiting.has(file)) throw new Error(`Import cycle through ${path.basename(file)}`);
    visiting.add(file);
    const source = withFullAddresses(parse(file));
    for (const statement of source.statements) {
      if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier)
        && statement.moduleSpecifier.text.startsWith('.')) {
        visit(resolveLocal(file, statement.moduleSpecifier.text));
      }
    }
    visiting.delete(file);
    sources.set(file, source);
    order.push(file);
  };
  visit(entry);

  // Shared modules first, so helpers and data sit above the blocks that use them
  const ordered = [...order.filter(isSharedModule), ...order.filter(f => !isSharedModule(f))];

  const packages = new Map<string, PackageImport>();
  /** File → the names it imports from packages */
  const importedIn = new Map<string, Set<string>>();
  const chunks: Chunk[] = [];

  for (const file of ordered) {
    const source = sources.get(file)!;
    const imported = new Set<string>();
    importedIn.set(file, imported);
    for (const statement of source.statements) {
      if (ts.isImportDeclaration(statement)) {
        const specifier = (statement.moduleSpecifier as ts.StringLiteral).text;
        if (specifier.startsWith('.')) continue;
        const clause = statement.importClause;
        if (!clause) throw new Error(`${path.basename(file)}: side-effect import "${specifier}" is not supported`);
        const entryImport: PackageImport = packages.get(specifier) ?? { named: new Map(), typeOnly: clause.isTypeOnly };
        if (!clause.isTypeOnly) entryImport.typeOnly = false;
        if (clause.name) entryImport.defaultName = clause.name.text;
        const bindings = clause.namedBindings;
        if (bindings && ts.isNamespaceImport(bindings)) entryImport.namespaceName = bindings.name.text;
        if (bindings && ts.isNamedImports(bindings)) {
          for (const el of bindings.elements) {
            const name = (el.propertyName ?? el.name).text;
            const known = entryImport.named.get(name);
            const type = clause.isTypeOnly || el.isTypeOnly;
            entryImport.named.set(name, { local: el.name.text, type: known ? known.type && type : type });
            imported.add(el.name.text);
          }
        }
        packages.set(specifier, entryImport);
        continue;
      }
      if (ts.isExportDeclaration(statement) || ts.isExportAssignment(statement)) {
        throw new Error(`${path.basename(file)}: export lists and default exports are not supported in blocks`);
      }
      chunks.push({
        file,
        text: statementText(statement, source, file === entry),
        declares: declaredNames(statement),
        mentions: mentionedNames(statement),
        shared: isSharedModule(file),
        tight: !/^[ \t]*\r?\n[ \t]*\r?\n/.test(statement.getFullText(source)) && !/^\S/.test(statement.getFullText(source)),
      });
    }
  }

  // Keep every statement of the blocks, and from the shared modules only what they reach. A name a
  // block declares itself is its own, so a shared helper of the same name is not pulled in for it
  const kept = new Set(chunks.filter(c => !c.shared));
  const ownNames = new Set([...kept].flatMap(c => c.declares));
  const needed = new Set<string>();
  const queue = [...kept];
  while (queue.length) {
    const chunk = queue.pop()!;
    for (const name of chunk.mentions) {
      if (needed.has(name) || ownNames.has(name)) continue;
      needed.add(name);
      for (const candidate of chunks) {
        if (candidate.shared && !kept.has(candidate) && candidate.declares.includes(name)) {
          kept.add(candidate);
          queue.push(candidate);
        }
      }
    }
  }
  const body = chunks.filter(c => kept.has(c));

  const declaredIn = new Map<string, string>();
  for (const chunk of body) {
    for (const name of chunk.declares) {
      const other = declaredIn.get(name);
      if (other && other !== chunk.file) {
        throw new Error(`"${name}" is declared in both ${path.basename(other)} and ${path.basename(chunk.file)}`);
      }
      declaredIn.set(name, chunk.file);
    }
  }
  // An icon in one part and a component of the same name in another would silently become one
  for (const chunk of body) {
    for (const name of chunk.mentions) {
      const other = importedIn.get(chunk.file)!.has(name) ? declaredIn.get(name) : undefined;
      if (other) throw new Error(`"${name}" is imported in ${path.basename(chunk.file)} and declared in ${path.basename(other)}`);
    }
  }

  const used = new Set<string>();
  body.forEach(c => c.mentions.forEach(n => used.add(n)));

  const importLines: string[] = [];
  for (const [specifier, imp] of packages) {
    // A name the file declares is its own: only a shared helper that stays out imports the package's
    const named = [...imp.named].filter(([, v]) => used.has(v.local) && !declaredIn.has(v.local));
    const defaultName = imp.defaultName && used.has(imp.defaultName) ? imp.defaultName : undefined;
    const namespaceName = imp.namespaceName && used.has(imp.namespaceName) ? imp.namespaceName : undefined;
    if (!named.length && !defaultName && !namespaceName) continue;
    const allTypes = named.length > 0 && named.every(([, v]) => v.type) && !defaultName && !namespaceName;
    const names = named
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([imported, v]) => `${v.type && !allTypes ? 'type ' : ''}${imported === v.local ? imported : `${imported} as ${v.local}`}`);
    const parts = [defaultName, namespaceName && `* as ${namespaceName}`, names.length ? `{ ${names.join(', ')} }` : undefined]
      .filter(Boolean).join(', ');
    let line = `import ${allTypes ? 'type ' : ''}${parts} from "${specifier}";`;
    if (line.length > 120 && names.length) {
      line = `import ${allTypes ? 'type ' : ''}${[defaultName, namespaceName && `* as ${namespaceName}`].filter(Boolean).map(s => `${s}, `).join('')}{\n  ${wrap(names, 116).join('\n  ')}\n} from "${specifier}";`;
    }
    importLines.push(line);
  }

  const code = body.map((c, i) => (i === 0 ? '' : c.tight && body[i - 1].file === c.file ? '\n' : '\n\n') + c.text).join('');
  return `${importLines.join('\n')}\n\n${code}\n`;
}

/** Comma-separated names in lines no longer than `width` */
function wrap(names: string[], width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const name of names) {
    const next = line ? `${line} ${name},` : `${name},`;
    if (next.length > width && line) {
      lines.push(line);
      line = `${name},`;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The local modules a block imports directly, as slugs (shared modules left out) */
export function directParts(entry: string): string[] {
  const source = parse(entry);
  return source.statements
    .filter((s): s is ts.ImportDeclaration => ts.isImportDeclaration(s) && ts.isStringLiteral(s.moduleSpecifier))
    .map(s => (s.moduleSpecifier as ts.StringLiteral).text)
    .filter(spec => spec.startsWith('./') && !path.basename(spec).startsWith('_'))
    .map(spec => path.basename(spec));
}
