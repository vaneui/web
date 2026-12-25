import { test } from 'node:test';
import assert from 'node:assert/strict';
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
