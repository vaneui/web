// Finds the old names of renamed @vaneui/ui props in code and in Markdown, for the guard in
// oldPropNames.test.ts and the tests of what the site exports. The on/off props come from the
// library's own DeprecatedKeys, so a prop it renames later is found without a change here.
//
// Code is read with the TypeScript parser and Markdown with Markdoc's. A camelCase name such as
// `desktopHide` exists for one reason only, so it counts on any component (a wrapper of the site
// passes it on) and as a word a reader sees. `tag`, `popup` and `radiogroup` are ordinary words
// too: they count only where they are a prop of an @vaneui/ui component.

import Markdoc, { type Node as MarkdocNode } from '@markdoc/markdoc';
import * as VaneUI from '@vaneui/ui';
import ts from 'typescript';

const ON_OFF: Record<string, string> = VaneUI.DeprecatedKeys;

/** The renamed props that take a value: DeprecatedKeys holds only the on/off ones */
const VALUE_PROPS: Record<string, string> = { tag: 'as', startSection: 'prefix', endSection: 'suffix', popup: 'content' };

/** Every old name and its new one */
export const RENAMED: Record<string, string> = { ...ON_OFF, ...VALUE_PROPS };

const isOnOff = (name: string) => Object.hasOwn(ON_OFF, name);
const isOld = (name: string) => Object.hasOwn(RENAMED, name);
/** A name nothing else uses: `desktopHide` and `startSection`, not `tag`, `popup` or `radiogroup` */
const isUnmistakable = (name: string) => isOld(name) && /[a-z][A-Z]/.test(name);

const word = (name: string) => new RegExp(`(?<![\\w$-])${name}(?![\\w$-])`);
const UNMISTAKABLE = Object.keys(RENAMED).filter(isUnmistakable).map((name) => ({ name, re: word(name) }));

/** The exports of the package a JSX tag can name */
const COMPONENTS = new Set(Object.keys(VaneUI).filter((name) => /^[A-Z][a-z]/.test(name)));

export interface OldName {
  /** 1-based line in the text that was read */
  line: number;
  name: string;
}

/** One entry per line and name, in line order */
function inOrder(found: OldName[]): OldName[] {
  const once = new Map(found.map((f) => [`${f.line}:${f.name}`, f]));
  return [...once.values()].sort((a, b) => a.line - b.line || a.name.localeCompare(b.name));
}

/** The unmistakable old names in a text, each with the line it is on */
function wordsIn(text: string, firstLine: number): OldName[] {
  return text.split('\n').flatMap((line, i) =>
    UNMISTAKABLE.filter(({ re }) => re.test(line)).map(({ name }) => ({ line: firstLine + i, name })));
}

/** A value prop or an old `type` written as an attribute in a text that is not a whole element: `pass tag="section"` */
function attributesIn(text: string, firstLine: number): OldName[] {
  const names = [...Object.keys(VALUE_PROPS).map((name) => ({ name, re: new RegExp(`(?<![\\w$-])${name}=["'{]`) })),
    ...Object.keys(ON_OFF).map((name) => ({ name, re: new RegExp(`(?<![\\w$-])type=(["'])${name}\\1`) }))];
  return text.split('\n').flatMap((line, i) =>
    names.filter(({ re }) => re.test(line)).map(({ name }) => ({ line: firstLine + i, name })));
}

const HAS_COMPONENT = /<[A-Z]/;

/** Old names in a string that holds code: whole elements are parsed, a lone attribute is read as written */
function namesInCodeText(text: string, firstLine: number): OldName[] {
  // A Markdoc tag's attributes are not props: `{% callout tag="x" %}`
  const code = text.replace(/\{%[^]*?%\}/g, (tag) => tag.replace(/[^\n]/g, ' '));
  if (!HAS_COMPONENT.test(code)) return attributesIn(code, firstLine);
  // An attribute on its own, `label={<Text as="span">*</Text>}`, parses on an element
  const element = /^\s*[\w-]+=\{/.test(code) ? `<Field ${code}/>` : code;
  return oldNamesInCode(element, { ambient: true }).map((f) => ({ ...f, line: f.line + firstLine - 1 }));
}

const unwrap = (node: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node)
    ? unwrap(node.expression) : node;

/**
 * The old prop names in a piece of TSX or TypeScript. With `ambient`, a component the code neither
 * imports nor declares is the library's, as in a docs demo, whose imports the examples build adds.
 */
export function oldNamesInCode(source: string, { ambient = false }: { ambient?: boolean } = {}): OldName[] {
  const file = ts.createSourceFile('code.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: OldName[] = [];
  const lineOf = (node: ts.Node) => file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;
  const report = (node: ts.Node, name: string) => { found.push({ line: lineOf(node), name }); };

  // Local name -> the export it is, '*' for a namespace, null for anything of another module
  const imported = new Map<string, string | null>();
  // Local name -> what it is set to; an empty list for a function, a class or a parameter
  const declared = new Map<string, ts.Expression[]>();
  const declare = (name: string, value?: ts.Expression) => {
    declared.set(name, [...(declared.get(name) ?? []), ...(value ? [value] : [])]);
  };

  (function collect(node: ts.Node) {
    if (ts.isImportDeclaration(node) && node.importClause) {
      const from = (node.moduleSpecifier as ts.StringLiteral).text;
      const own = from === '@vaneui/ui' || from.startsWith('@vaneui/ui/');
      const { name, namedBindings } = node.importClause;
      if (name) imported.set(name.text, null);
      if (namedBindings && ts.isNamespaceImport(namedBindings)) imported.set(namedBindings.name.text, own ? '*' : null);
      if (namedBindings && ts.isNamedImports(namedBindings)) {
        for (const e of namedBindings.elements) imported.set(e.name.text, own ? (e.propertyName ?? e.name).text : null);
      }
    } else if ((ts.isVariableDeclaration(node) || ts.isParameter(node) || ts.isBindingElement(node)) && ts.isIdentifier(node.name)) {
      declare(node.name.text, ts.isVariableDeclaration(node) ? node.initializer : undefined);
    } else if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)) && node.name) {
      declare(node.name.text);
    } else if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isIdentifier(node.left)) {
      declare(node.left.text, node.right);
    }
    ts.forEachChild(node, collect);
  })(file);

  /** The library export an expression is, through `const Grid = wide ? Grid4 : Grid3` and the like */
  function exportOf(expression: ts.Expression, seen: ReadonlySet<string> = new Set()): string | undefined {
    const node = unwrap(expression);
    if (ts.isIdentifier(node)) {
      const name = node.text;
      if (seen.has(name)) return undefined;
      if (imported.has(name)) return imported.get(name) ?? undefined;
      if (declared.has(name)) {
        const next = new Set([...seen, name]);
        return declared.get(name)?.map((value) => exportOf(value, next)).find(Boolean);
      }
      return ambient && COMPONENTS.has(name) ? name : undefined;
    }
    if (ts.isPropertyAccessExpression(node)) return exportOf(node.expression, seen) === '*' ? node.name.text : undefined;
    if (ts.isConditionalExpression(node)) return exportOf(node.whenTrue, seen) ?? exportOf(node.whenFalse, seen);
    if (ts.isBinaryExpression(node)) return exportOf(node.left, seen) ?? exportOf(node.right, seen);
    if (ts.isElementAccessExpression(node)) return exportOf(node.expression, seen);
    if (ts.isObjectLiteralExpression(node)) {
      return node.properties.map((p) => (ts.isPropertyAssignment(p) ? exportOf(p.initializer, seen) : undefined)).find(Boolean);
    }
    return undefined;
  }

  /** The object literals an expression can be: `{...props}`, `{...(on ? { tag: 'a' } : {})}` */
  function objectsOf(expression: ts.Expression, seen: ReadonlySet<string> = new Set()): ts.ObjectLiteralExpression[] {
    const node = unwrap(expression);
    if (ts.isObjectLiteralExpression(node)) {
      return [node, ...node.properties.flatMap((p) => (ts.isSpreadAssignment(p) ? objectsOf(p.expression, seen) : []))];
    }
    if (ts.isConditionalExpression(node)) return [...objectsOf(node.whenTrue, seen), ...objectsOf(node.whenFalse, seen)];
    if (ts.isBinaryExpression(node)) return [...objectsOf(node.left, seen), ...objectsOf(node.right, seen)];
    if (ts.isIdentifier(node) && !seen.has(node.text)) {
      const next = new Set([...seen, node.text]);
      return (declared.get(node.text) ?? []).flatMap((value) => objectsOf(value, next));
    }
    return [];
  }

  /** Whether `name` on an element of the library is the old name: only PopupTrigger has `popup` */
  const isOldOn = (component: string, name: string) => isOld(name) && (name !== 'popup' || component === 'PopupTrigger');
  /** `type="radiogroup"` names a control of Field by its old name */
  const oldType = (name: string, value: ts.Node | undefined) => {
    const text = value && (ts.isJsxExpression(value) ? value.expression : value);
    return name === 'type' && text && ts.isStringLiteralLike(text) && isOnOff(text.text) ? text.text : undefined;
  };

  function readElement(node: ts.JsxOpeningElement | ts.JsxSelfClosingElement) {
    const tag = node.tagName.getText(file);
    if (/^[a-z]/.test(tag) && !tag.includes('.')) return;
    const component = exportOf(node.tagName as ts.Expression);
    for (const attribute of node.attributes.properties) {
      if (ts.isJsxAttribute(attribute)) {
        const name = attribute.name.getText(file);
        const type = component && oldType(name, attribute.initializer);
        if (component ? isOldOn(component, name) : isOnOff(name) && isUnmistakable(name)) report(attribute, name);
        else if (type) report(attribute, type);
      } else if (component) {
        for (const property of objectsOf(attribute.expression).flatMap((object) => [...object.properties])) {
          const name = property.name && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) ? property.name.text : '';
          const type = ts.isPropertyAssignment(property) ? oldType(name, property.initializer) : undefined;
          if (isOldOn(component, name)) report(property, name);
          else if (type) report(property, type);
        }
      }
    }
  }

  (function visit(node: ts.Node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      readElement(node);
    } else if (ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node) || ts.isPropertySignature(node)
      || ts.isPropertyAccessExpression(node) || ts.isBindingElement(node)) {
      // `themeDefaults={{ row: { desktopStack: true } }}`, a wrapper's own `{ desktopHide, ...props }`
      const key = ts.isBindingElement(node) ? node.propertyName ?? node.name : node.name;
      const name = ts.isIdentifier(key) || ts.isStringLiteral(key) ? key.text : '';
      if (isOnOff(name) && isUnmistakable(name)) report(key, name);
    } else if (ts.isJsxText(node)) {
      found.push(...wordsIn(node.getFullText(file), file.getLineAndCharacterOfPosition(node.getFullStart()).line + 1));
    } else if (ts.isStringLiteralLike(node)) {
      found.push(...namesInCodeText(node.text, lineOf(node)));
    } else if (ts.isTemplateExpression(node)) {
      // `${...}` reads as a plain character, so the code around it stays whole
      found.push(...namesInCodeText([node.head, ...node.templateSpans.map((s) => s.literal)].map((t) => t.text).join('0'), lineOf(node)));
    }
    ts.forEachChild(node, visit);
  })(file);

  return inOrder(found);
}

const CODE_LANGUAGE = /^(tsx|jsx|ts|js|typescript|javascript)$/;

/** Text and inline code of a run of prose, in reading order */
function leaves(node: MarkdocNode): MarkdocNode[] {
  if (node.type === 'text' || node.type === 'code') return [node];
  return node.children.flatMap(leaves);
}

const contentOf = (node: MarkdocNode | undefined) => (typeof node?.attributes.content === 'string' ? node.attributes.content : '');

/** Old names in one inline code span, read with the words around it */
function namesInSpan(code: string, before: string, after: string, prose: string): string[] {
  const inCode = [...wordsIn(code, 1), ...namesInCodeText(code, 1)].map((f) => f.name);
  if (inCode.length > 0) return inCode;
  // "the `radiogroup` role" and "a `radiogroup` is not labelable" are about ARIA, `works with `radiogroup`` about Field
  if (isOnOff(code)) return /\b(an?|the|each|every|its)\s+$/i.test(before) || /^\s+role\b/.test(after) ? [] : [code];
  // The prop of a component written in a `vaneui` fence, which @vaneui/md checks by this name
  if (code === 'tag') return /@vaneui\/md|Markdoc|\bfence/i.test(prose) ? [] : [code];
  if (code === 'popup') return /^\s+prop\b/.test(after) ? [code] : [];
  return [];
}

export interface MarkdownNames {
  /** In fenced code, comments and strings included: a reader sees them */
  code: OldName[];
  /** In the text, inline code and the frontmatter */
  prose: OldName[];
}

/** The old prop names in a Markdown file */
export function oldNamesInMarkdown(md: string): MarkdownNames {
  const lines = md.split('\n');
  const code: OldName[] = [];
  const prose: OldName[] = [];
  const ast = Markdoc.parse(md);
  if (typeof ast.attributes.frontmatter === 'string') prose.push(...wordsIn(ast.attributes.frontmatter, 2));

  (function visit(node: MarkdocNode) {
    if (node.type === 'fence') {
      const content = contentOf(node);
      // `lines` is 0-based and starts at the opening ```
      const first = node.lines[0] + 2;
      code.push(...wordsIn(content, first));
      if (CODE_LANGUAGE.test(String(node.attributes.language ?? ''))) {
        code.push(...oldNamesInCode(content, { ambient: true }).map((f) => ({ ...f, line: f.line + first - 1 })));
      }
      return;
    }
    if (node.type === 'inline') {
      const run = leaves(node);
      const text = run.map(contentOf).join('');
      run.forEach((leaf, i) => {
        const content = contentOf(leaf);
        const [start, end] = [leaf.lines[0] ?? node.lines[0], leaf.lines[1] ?? node.lines[1]];
        // A paragraph of several lines: the one that holds this piece
        const at = lines.slice(start, end).findIndex((line) => line.includes(content.trim()));
        const line = start + Math.max(at, 0) + 1;
        const names = leaf.type === 'code'
          ? namesInSpan(content, contentOf(run[i - 1]), contentOf(run[i + 1]), text)
          : wordsIn(content, 1).map((f) => f.name);
        prose.push(...names.map((name) => ({ line, name })));
      });
      return;
    }
    node.children.forEach(visit);
  })(ast);

  return { code: inOrder(code), prose: inOrder(prose) };
}

export interface OldNamesSection {
  /** 1-based first line, and the line after the last */
  start: number;
  end: number;
  /** The inline code of each table row, list item or paragraph, by its first line */
  rows: string[][];
  /** Old names no inline code in the section holds */
  missing: string[];
}

/** The section of a page that lists the old names: the one that names the most, the shortest of equals */
export function oldNamesSection(md: string): OldNamesSection {
  const headings = Markdoc.parse(md).children.filter((n) => n.type === 'heading');
  const spans = [...Markdoc.parse(md).walk()].filter((n) => n.type === 'code').map((n) => ({ line: n.lines[0] + 1, code: contentOf(n) }));
  const sections = headings.map((heading, i) => {
    const next = headings.slice(i + 1).find((h) => h.attributes.level <= heading.attributes.level);
    const [start, end] = [heading.lines[0] + 1, next ? next.lines[0] + 1 : md.split('\n').length + 1];
    const rows = new Map<number, string[]>();
    for (const { line, code } of spans) if (line >= start && line < end) rows.set(line, [...(rows.get(line) ?? []), code]);
    const missing = Object.keys(RENAMED).filter((name) => ![...rows.values()].flat().some((code) => word(name).test(code)));
    return { start, end, rows: [...rows.values()], missing };
  });
  return sections.sort((a, b) => a.missing.length - b.missing.length || (a.end - a.start) - (b.end - b.start))[0];
}

/** Whether a row of the section gives the new name next to the old one */
export function rowPairs(row: string[], name: string): boolean {
  return row.some((code) => word(name).test(code)) && row.some((code) => word(RENAMED[name]).test(code));
}
