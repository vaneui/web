// Writes the module of one demo. An unknown name is left out of the imports, so tsc reports it at the fence.

import ts from 'typescript';

/** The headings of `@vaneui/ui` that wrappers import from app/docs/demoHeadings.tsx instead. */
export const DEMO_HEADINGS = {
  module: '../../demoHeadings',
  names: new Set(['PageTitle', 'SectionTitle', 'Title']),
};

/**
 * @param {ts.Expression} expr
 * @returns {boolean}
 */
function isJsxLike(expr) {
  if (
    ts.isJsxElement(expr) ||
    ts.isJsxFragment(expr) ||
    ts.isJsxSelfClosingElement(expr)
  ) {
    return true;
  }
  if (ts.isParenthesizedExpression(expr)) {
    return isJsxLike(expr.expression);
  }
  return false;
}

/**
 * Whether the body is one JSX expression, which the wrapper then puts in `return (...)`.
 * @param {string} body
 * @returns {boolean}
 */
function isSingleJsxExpression(body) {
  const sf = ts.createSourceFile(
    'demo.tsx',
    body,
    ts.ScriptTarget.Latest,
    /* setParentNodes */ true,
    ts.ScriptKind.TSX,
  );

  const statements = sf.statements;
  if (statements.length !== 1) return false;
  const only = statements[0];
  if (!ts.isExpressionStatement(only)) return false;
  return isJsxLike(only.expression);
}

/**
 * A name that several packages have goes to react, then VaneUI, the charts and lucide-react.
 * @param {string[]} identifiers
 * @param {SymbolTables} symbolTables
 * @param {boolean} standalone
 */
function bucketIdentifiers(identifiers, symbolTables, standalone) {
  /** @type {{ react: string[], 'lucide-react': string[], '@vaneui/ui': string[], '@vaneui/charts': string[], demoHeadings: string[] }} */
  const buckets = { react: [], 'lucide-react': [], '@vaneui/ui': [], '@vaneui/charts': [], demoHeadings: [] };
  const charts = symbolTables['@vaneui/charts'];

  for (const id of identifiers) {
    if (symbolTables.react.has(id)) {
      if (id !== 'React') buckets.react.push(id);
      continue;
    }
    if (symbolTables['@vaneui/ui'].has(id)) {
      buckets[DEMO_HEADINGS.names.has(id) && !standalone ? 'demoHeadings' : '@vaneui/ui'].push(id);
      continue;
    }
    if (charts?.has(id)) {
      buckets['@vaneui/charts'].push(id);
      continue;
    }
    if (symbolTables['lucide-react'].has(id)) {
      buckets['lucide-react'].push(id);
      continue;
    }
    // A name left out here fails tsc on the wrapper, at the fence that needs it.
  }

  for (const key of Object.keys(buckets)) {
    buckets[key] = [...new Set(buckets[key])].sort();
  }

  return buckets;
}

/**
 * @param {string} src
 * @returns {string}
 */
function dedent(src) {
  const lines = src.replace(/^\n+/, '').replace(/\s+$/, '').split('\n');
  if (lines.length === 0) return '';
  let minIndent = Infinity;
  for (const line of lines) {
    if (line.trim() === '') continue;
    const m = line.match(/^[ \t]*/);
    const indent = m ? m[0].length : 0;
    if (indent < minIndent) minIndent = indent;
  }
  if (!isFinite(minIndent) || minIndent === 0) return lines.join('\n');
  return lines.map((l) => (l.length >= minIndent ? l.slice(minIndent) : l)).join('\n');
}

/**
 * Indent every line of `src` by `prefix`. Empty lines stay empty.
 *
 * @param {string} src
 * @param {string} prefix
 * @returns {string}
 */
function indent(src, prefix) {
  return src
    .split('\n')
    .map((l) => (l.length === 0 ? l : prefix + l))
    .join('\n');
}

/**
 * Emit a single named-imports line, or empty string if the bucket is empty.
 *
 * @param {string[]} names
 * @param {string} pkg
 * @returns {string}
 */
function importLine(names, pkg) {
  if (names.length === 0) return '';
  return `import { ${names.join(', ')} } from '${pkg}';\n`;
}

/**
 * @typedef {{ '@vaneui/ui': Set<string>, '@vaneui/charts'?: Set<string>, 'lucide-react': Set<string>, 'react': Set<string> }} SymbolTables
 */

/**
 * @param {{
 *   slug: string,
 *   idx: number,
 *   body: string,
 *   identifiers: string[],
 *   symbolTables: SymbolTables,
 *   mdSourcePath: string,
 *   mdLine: number,
 *   setupBody?: string,
 *   standalone?: boolean,
 * }} opts `standalone` is for an app of its own: the headings come from the package, and no "use client" is added
 * @returns {string}
 */
export function emitWrapper(opts) {
  const {
    body,
    identifiers,
    symbolTables,
    mdSourcePath,
    mdLine,
    setupBody,
    standalone = false,
  } = opts;

  const buckets = bucketIdentifiers(identifiers, symbolTables, standalone);
  const singleJsx = isSingleJsxExpression(body);

  const header = `// @vane-source: ${mdSourcePath}:${mdLine}\n`;
  const useClient = standalone ? '' : `'use client';\n`;
  const reactNs = `import * as React from 'react';\n`;

  // Order: react, lucide-react, @vaneui/ui, @vaneui/charts, demo headings.
  const imports =
    importLine(buckets.react, 'react') +
    importLine(buckets['lucide-react'], 'lucide-react') +
    importLine(buckets['@vaneui/ui'], '@vaneui/ui') +
    importLine(buckets['@vaneui/charts'], '@vaneui/charts') +
    importLine(buckets.demoHeadings, DEMO_HEADINGS.module);

  // Build function body.
  let fnBody = '';
  const dedentedSetup = setupBody ? dedent(setupBody) : '';
  const dedentedBody = dedent(body);

  if (singleJsx) {
    if (dedentedSetup) {
      fnBody += indent('// --- setup (from MD file) ---', '  ') + '\n';
      fnBody += indent(dedentedSetup, '  ') + '\n';
      fnBody += indent('// --- end setup ---', '  ') + '\n';
    }
    fnBody += '  return (\n';
    fnBody += indent(dedentedBody, '    ') + '\n';
    fnBody += '  );\n';
  } else {
    fnBody += '  // author must include a return statement\n';
    if (dedentedSetup) {
      fnBody += indent('// --- setup (from MD file) ---', '  ') + '\n';
      fnBody += indent(dedentedSetup, '  ') + '\n';
      fnBody += indent('// --- end setup ---', '  ') + '\n';
    }
    fnBody += indent(dedentedBody, '  ') + '\n';
  }

  const fn = `export default function Demo() {\n${fnBody}}\n`;

  return header + useClient + reactNs + imports + fn;
}
