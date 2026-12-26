import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import { loadSymbolTables, REACT_BUILTINS } from '../lib/load-symbol-tables.mjs';

const tables = loadSymbolTables();

test('returns three Set instances keyed by package name', () => {
  assert.ok(tables['@vaneui/ui'] instanceof Set, '@vaneui/ui should be a Set');
  assert.ok(tables['lucide-react'] instanceof Set, 'lucide-react should be a Set');
  assert.ok(tables['react'] instanceof Set, 'react should be a Set');
});

test('@vaneui/ui table includes core value exports (recurses through export *)', () => {
  const vaneui = tables['@vaneui/ui'];
  // Top-level named re-exports.
  assert.ok(vaneui.has('Button'), 'Button should be present');
  assert.ok(vaneui.has('Card'), 'Card should be present');
  assert.ok(vaneui.has('Row'), 'Row should be present');
  assert.ok(vaneui.has('ComponentKeys'), 'ComponentKeys should be present');
  assert.ok(vaneui.has('defaultTheme'), 'defaultTheme should be present');
});

test('@vaneui/ui table filters type-only re-exports', () => {
  const vaneui = tables['@vaneui/ui'];
  // `ComponentKey` is exported as `type ComponentKey` inside an
  // `export { ... }` declaration in the root index.d.ts, so it must be
  // filtered out at the specifier level.
  assert.ok(!vaneui.has('ComponentKey'), 'ComponentKey (type) must NOT be present');
  // `OverlayProps` is exported via a whole-declaration `export type { ... }`
  // and must be filtered out at the declaration level.
  assert.ok(!vaneui.has('OverlayProps'), 'OverlayProps (type) must NOT be present');
  // `ButtonProps` is type-only (interface).
  assert.ok(!vaneui.has('ButtonProps'), 'ButtonProps (type) must NOT be present');
});

test('react table contains hooks and core utilities', () => {
  const react = tables['react'];
  assert.ok(react.has('useState'));
  assert.ok(react.has('useEffect'));
  assert.ok(react.has('useMemo'));
  assert.ok(react.has('Fragment'));
  assert.ok(react.has('forwardRef'));
});

test('REACT_BUILTINS is exported as a Set for inspection', () => {
  assert.ok(REACT_BUILTINS instanceof Set);
  assert.ok(REACT_BUILTINS.has('useState'));
  assert.ok(REACT_BUILTINS.has('Fragment'));
});

test('lucide-react table holds the icons, by every name they have, and nothing else', () => {
  const icons = tables['lucide-react'] ?? new Set();
  assert.ok(icons.has('ExternalLink'), 'ExternalLink icon should be present');
  assert.ok(icons.has('House'), 'House icon should be present');
  // Next to VaneUI's Menu, the icon is used by its suffixed name
  assert.ok(icons.has('MenuIcon'), 'MenuIcon should be present');
  assert.ok(!icons.has('GitHub'), 'Lucide has no company marks');
  // A demo that forgets to declare `icons` must fail the type check, not import every icon there is
  for (const name of ['icons', 'createLucideIcon', 'LucideProvider', 'useLucideContext']) {
    assert.ok(!icons.has(name), `${name} is not an icon and must NOT be present`);
  }
  // `Infinity` in a demo is the number; the icon is InfinityIcon
  assert.ok(!icons.has('Infinity'), 'Infinity must NOT be present');
  assert.ok(icons.has('InfinityIcon'), 'InfinityIcon should be present');
});

test('symbol tables contain a non-trivial number of entries', () => {
  // Sanity check: confirms recursion actually fired and we're not just
  // returning the 30-ish lines of the root index.d.ts.
  assert.ok(tables['@vaneui/ui'].size >= 30, `expected >= 30 vaneui exports, got ${tables['@vaneui/ui'].size}`);
  assert.ok(tables['lucide-react']?.size >= 1000, `expected >= 1000 lucide icons, got ${tables['lucide-react']?.size}`);
});

// ---- @vaneui/charts ------------------------------------------------------------------------------
// A docs fence may use the charts of @vaneui/charts (the chart colors page in Foundations), so the
// table has them, read from the package's type declarations the same way as @vaneui/ui: the value
// exports, never the types, and never a list kept by hand.

const REPO = fileURLToPath(new URL('../..', import.meta.url));

/**
 * The value exports of an installed package, by the TypeScript checker from the declarations its
 * package.json names as `types`: an account of the package that does not go through the loader.
 *
 * @param {string} name
 */
function valueExportsOf(name) {
  const dir = path.join(REPO, 'node_modules', name);
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const entry = path.join(dir, pkg.types ?? pkg.typings);
  const program = ts.createProgram([entry], { skipLibCheck: true, noEmit: true, jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler });
  const checker = program.getTypeChecker();
  const moduleSymbol = checker.getSymbolAtLocation(/** @type {ts.SourceFile} */ (program.getSourceFile(entry)));
  assert.ok(moduleSymbol, `${entry} is no module`);
  const values = new Set();
  const types = new Set();
  for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    (target.flags & ts.SymbolFlags.Value ? values : types).add(symbol.name);
  }
  return { values, types };
}

test('the @vaneui/charts table holds every chart the installed package exports, and none of its types', () => {
  const charts = tables['@vaneui/charts'];
  assert.ok(charts instanceof Set, 'the tables have no @vaneui/charts Set');
  const { values, types } = valueExportsOf('@vaneui/charts');
  assert.ok(values.size >= 13, `the installed @vaneui/charts exports ${values.size} values`);
  assert.deepEqual([...charts].sort(), [...values].sort(), 'the table is the value exports of the installed package');
  for (const name of ['BarChart', 'LineChart', 'AreaChart', 'DonutChart', 'Gauge', 'Sparkline', 'BarList', 'Heatmap']) {
    assert.ok(charts.has(name), `${name} should be present`);
  }
  // Types a fence never imports as values
  assert.ok(types.has('BarChartProps') && types.has('ChartColor'), 'the package exports its prop types');
  for (const name of ['BarChartProps', 'DonutChartPart', 'ChartColor', 'ChartSeries', 'ReferenceLine']) {
    assert.ok(!charts.has(name), `${name} (type) must NOT be present`);
  }
  // A function of a chart's module that the package entry does not export
  assert.ok(!charts.has('useBars'), 'useBars is not exported by the package');
});

test('the @vaneui/charts table is read from the installed package\'s declarations, not from a list', async () => {
  // A copy of the loader in a repository whose @vaneui/charts is a package written here, with charts
  // the real one does not have. Everything else in node_modules is a link to this repository's.
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'symbol-tables-')));
  /** @type {string[]} links into this repository, removed before the tree so nothing follows them */
  const links = [];
  const link = (target, at) => {
    fs.symlinkSync(target, at, fs.statSync(target).isDirectory() ? 'junction' : 'file');
    links.push(at);
  };
  try {
    // The loader finds the repository root from its own path, so its folder is a copy, not a link
    fs.mkdirSync(path.join(root, 'scripts', 'lib'), { recursive: true });
    for (const file of fs.readdirSync(path.join(REPO, 'scripts', 'lib'))) {
      fs.copyFileSync(path.join(REPO, 'scripts', 'lib', file), path.join(root, 'scripts', 'lib', file));
    }
    link(path.join(REPO, 'lib'), path.join(root, 'lib'));
    const modules = path.join(root, 'node_modules');
    fs.mkdirSync(path.join(modules, '@vaneui'), { recursive: true });
    for (const entry of fs.readdirSync(path.join(REPO, 'node_modules'))) {
      if (entry !== '@vaneui') link(path.join(REPO, 'node_modules', entry), path.join(modules, entry));
    }
    for (const entry of fs.readdirSync(path.join(REPO, 'node_modules', '@vaneui'))) {
      if (entry !== 'charts') link(path.join(REPO, 'node_modules', '@vaneui', entry), path.join(modules, '@vaneui', entry));
    }
    const pkg = path.join(modules, '@vaneui', 'charts');
    const files = {
      'package.json': JSON.stringify({ name: '@vaneui/charts', version: '9.0.0', type: 'module', types: 'dist/types/index.d.ts' }),
      'dist/types/index.d.ts': [
        'export { RadarChart } from "./radar";',
        'export type { RadarChartProps } from "./radar";',
        'export { Treemap, type TreemapProps } from "./treemap";',
        'export * from "./waterfall";',
        'export declare const ChartLegend: () => null;',
        'export type { ChartColor } from "./core";',
        'export interface ChartTheme { name: string }',
        '',
      ].join('\n'),
      'dist/types/radar.d.ts': 'export type RadarChartProps = { data: readonly object[] };\nexport declare const RadarChart: (props: RadarChartProps) => null;\n',
      'dist/types/treemap.d.ts': 'export type TreemapProps = { data: readonly object[] };\nexport declare const Treemap: (props: TreemapProps) => null;\n',
      'dist/types/waterfall.d.ts': 'export type WaterfallProps = { data: readonly object[] };\nexport declare function Waterfall(props: WaterfallProps): null;\n',
      'dist/types/core.d.ts': 'export type ChartColor = string;\n',
    };
    for (const [file, text] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(pkg, file)), { recursive: true });
      fs.writeFileSync(path.join(pkg, file), text);
    }

    const copy = await import(pathToFileURL(path.join(root, 'scripts', 'lib', 'load-symbol-tables.mjs')).href);
    const fixture = copy.loadSymbolTables();
    assert.ok(fixture['@vaneui/charts'] instanceof Set, 'the tables have no @vaneui/charts Set');
    assert.deepEqual([...fixture['@vaneui/charts']].sort(), ['ChartLegend', 'RadarChart', 'Treemap', 'Waterfall']);
    // The other tables still come from the installed packages
    assert.ok(fixture['@vaneui/ui'].has('Button'), '@vaneui/ui is read as before');
    assert.ok(fixture['lucide-react'].has('House'), 'lucide-react is read as before');
  } finally {
    for (const at of links) fs.unlinkSync(at);
    fs.rmSync(root, { recursive: true, force: true });
  }
});
