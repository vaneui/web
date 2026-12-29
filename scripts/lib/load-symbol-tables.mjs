// The value exports of each package, read from its .d.ts files. React's are a list: its .d.ts is mostly types.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
// scripts/lib/load-symbol-tables.mjs -> repo root is two levels up.
const REPO_ROOT = path.resolve(__filename, '..', '..', '..');

const MAX_RECURSION_DEPTH = 5;

/** A value export of React that is missing here must be added by hand. */
export const REACT_BUILTINS = new Set([
  // Hooks
  'useState',
  'useEffect',
  'useMemo',
  'useCallback',
  'useRef',
  'useReducer',
  'useContext',
  'useLayoutEffect',
  'useImperativeHandle',
  'useDebugValue',
  'useId',
  'useTransition',
  'useDeferredValue',
  'useSyncExternalStore',
  'useInsertionEffect',
  'useActionState',
  'useFormStatus',
  'useOptimistic',
  'useFormState',
  // Other value exports
  'Fragment',
  'Suspense',
  'StrictMode',
  'Children',
  'cloneElement',
  'createContext',
  'forwardRef',
  'lazy',
  'memo',
  'startTransition',
]);

/** Without these a demo that forgets to declare `icons` would import every icon. `Icon` is VaneUI's. */
const NOT_ICONS = ['Icon', 'icons', 'createLucideIcon', 'LucideProvider', 'useLucideContext', 'Infinity'];

/** `<spec>.d.ts`, then `<spec>/index.d.ts`; null when neither exists. */
function resolveDtsModule(fromDir, specifier) {
  const base = path.resolve(fromDir, specifier);
  const candidates = [`${base}.d.ts`, path.join(base, 'index.d.ts')];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

/** `visited` holds the files already read, against cycles. */
function collectExportsFromDts(filePath, out, visited, depth) {
  if (depth > MAX_RECURSION_DEPTH) return;
  const resolved = path.resolve(filePath);
  if (visited.has(resolved)) return;
  visited.add(resolved);

  const source = fs.readFileSync(resolved, 'utf8');
  const sf = ts.createSourceFile(resolved, source, ts.ScriptTarget.Latest, /* setParentNodes */ false, ts.ScriptKind.TS);
  const fromDir = path.dirname(resolved);

  ts.forEachChild(sf, (node) => {
    if (ts.isExportDeclaration(node)) {
      // Whole declaration is `export type { ... }`  ->  skip everything.
      if (node.isTypeOnly) return;

      // `export * from "./mod"`  ->  recurse.
      if (!node.exportClause && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
        const target = resolveDtsModule(fromDir, node.moduleSpecifier.text);
        if (target) collectExportsFromDts(target, out, visited, depth + 1);
        return;
      }

      // `export { A, type B, C }` — possibly with a `from "./mod"` tail.
      if (node.exportClause && ts.isNamedExports(node.exportClause)) {
        for (const spec of node.exportClause.elements) {
          if (spec.isTypeOnly) continue;
          // `export { Foo as Bar }`  ->  the *outward* name is `Bar` (spec.name).
          out.add(spec.name.text);
        }
      }
      return;
    }

    // export declare const Foo: ...   |   export const Foo = ...
    if (ts.isVariableStatement(node)) {
      const isExported = (node.modifiers ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      if (!isExported) return;
      for (const decl of node.declarationList.declarations) {
        if (ts.isIdentifier(decl.name)) out.add(decl.name.text);
      }
      return;
    }

    // export declare function foo(): void
    if (ts.isFunctionDeclaration(node)) {
      const isExported = (node.modifiers ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      if (isExported && node.name) out.add(node.name.text);
      return;
    }

    // export declare class Foo {}
    if (ts.isClassDeclaration(node)) {
      const isExported = (node.modifiers ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      if (isExported && node.name) out.add(node.name.text);
      return;
    }

    // export enum Foo { ... } — enums emit a value at runtime, treat as a value export.
    if (ts.isEnumDeclaration(node)) {
      const isExported = (node.modifiers ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      if (isExported && node.name) out.add(node.name.text);
      return;
    }

    // Interfaces and types are no values.
  });
}

function resolvePackageTypes(packageName) {
  const pkgDir = path.resolve(REPO_ROOT, 'node_modules', packageName);
  const pkgJsonPath = path.join(pkgDir, 'package.json');
  if (fs.existsSync(pkgJsonPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
    const typesField = pkg.types ?? pkg.typings;
    if (typesField) {
      const candidate = path.join(pkgDir, typesField);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  const fallback = path.join(pkgDir, 'dist', 'index.d.ts');
  if (fs.existsSync(fallback)) return fallback;
  throw new Error(`Could not locate .d.ts entry for package "${packageName}"`);
}

/**
 * @returns {{ '@vaneui/ui': Set<string>, '@vaneui/charts': Set<string>, 'lucide-react': Set<string>, 'react': Set<string> }}
 */
export function loadSymbolTables() {
  const vaneui = new Set();
  collectExportsFromDts(resolvePackageTypes('@vaneui/ui'), vaneui, new Set(), 0);

  const charts = new Set();
  collectExportsFromDts(resolvePackageTypes('@vaneui/charts'), charts, new Set(), 0);

  const icons = new Set();
  collectExportsFromDts(resolvePackageTypes('lucide-react'), icons, new Set(), 0);
  for (const name of NOT_ICONS) icons.delete(name);

  return {
    '@vaneui/ui': vaneui,
    '@vaneui/charts': charts,
    'lucide-react': icons,
    react: new Set(REACT_BUILTINS),
  };
}
