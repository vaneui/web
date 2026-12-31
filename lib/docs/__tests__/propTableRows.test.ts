import test from 'node:test';
import assert from 'node:assert/strict';

import { ComponentCategories, ComponentKeys, defaultTheme, DeprecatedKeys } from '@vaneui/ui';
import { PropDescriptions } from '@vaneui/ui/props';
import { getPropTableRows, resolveThemeNode, type ThemeNode } from '../../../app/docs/propTableRows';

const theme = defaultTheme as unknown as Record<string, Record<string, ThemeNode> & ThemeNode>;

/** The library's own word on a prop kept for old code: renamed, or doing nothing */
const isDeprecated = (category: string, prop: string) =>
  /^Deprecated\b/.test((PropDescriptions as Record<string, { props?: Record<string, { description?: string }> }>)[category]?.props?.[prop]?.description ?? '');

const propsOf = (node: string) => getPropTableRows(node).map((r) => r.prop);
const defaultsOf = (node: string) => getPropTableRows(node).filter((r) => r.isDefault).map((r) => r.prop);

/** The defaults a node sets among the props its own categories list, in table order */
function nodeDefaults(node: ThemeNode): string[] {
  const keys = ComponentKeys as Record<string, readonly string[]>;
  return node.categories.flatMap((category) => keys[category] ?? []).filter((prop) => node.defaults[prop] === true);
}

test('a component key documents its own theme node', () => {
  assert.equal(resolveThemeNode('badge'), theme.badge);
  assert.deepEqual(defaultsOf('badge'), nodeDefaults(theme.badge));
  assert.ok(defaultsOf('badge').length > 0);
});

test('a compound component documents the part that receives its props', () => {
  assert.equal(resolveThemeNode('button'), theme.button.main);
  assert.equal(resolveThemeNode('modal'), theme.modal.content);
  assert.equal(resolveThemeNode('navLink'), theme.navLink.root);
  assert.equal(resolveThemeNode('checkbox'), theme.checkbox.input);
  assert.equal(resolveThemeNode('menu'), theme.menu.popup);
});

test('Menu documents the popup its props are spread on, not its items', () => {
  assert.deepEqual(defaultsOf('menu'), nodeDefaults(theme.menu.popup));
  assert.notDeepEqual(defaultsOf('menu'), defaultsOf('menu.item'));
  // Menu is a popup: its table lists where it opens, which no item takes
  for (const prop of ComponentKeys.placement) {
    assert.ok(propsOf('menu').includes(prop), prop);
    assert.ok(!propsOf('menu.item').includes(prop), prop);
  }
  const placement = getPropTableRows('menu').filter((r) => r.categoryKey === 'placement' && r.isDefault);
  assert.equal(placement.length, 1, 'one placement is the default');
});

test('a dotted path documents one part', () => {
  assert.equal(resolveThemeNode('menu.item'), theme.menu.item);
  assert.equal(resolveThemeNode('menu.label'), theme.menu.label);
  assert.equal(resolveThemeNode('card.header'), theme.card.header);
  assert.deepEqual(defaultsOf('menu.item'), nodeDefaults(theme.menu.item));
  assert.deepEqual(defaultsOf('card.header'), nodeDefaults(theme.card.header));
  // A part has its own categories, not its parent's
  assert.deepEqual(
    [...new Set(getPropTableRows('card.header').map((r) => r.categoryKey))],
    theme.card.header.categories.filter((category) => (ComponentKeys as Record<string, readonly string[]>)[category]?.length),
  );
});

test('a table keeps every category the library lists for its component', () => {
  for (const [key, categories] of Object.entries(ComponentCategories)) {
    // The library files the MenuItem categories under `menu`; the Menu table is the popup's
    if (key === 'menu') continue;
    const listed = new Set(getPropTableRows(key).map((r) => r.categoryKey));
    for (const category of categories) {
      const hasProps = ((ComponentKeys as Record<string, readonly string[]>)[category] ?? []).some((prop) => !isDeprecated(category, prop));
      assert.ok(!hasProps || listed.has(category), `${key}: ${category}`);
    }
  }
});

test('layout and utility categories are marked common, the others are not', () => {
  const rows = getPropTableRows('row');
  assert.ok(rows.filter((r) => r.categoryKey === 'gap').every((r) => r.isCommon));
  assert.ok(rows.filter((r) => r.categoryKey === 'size').every((r) => !r.isCommon));
  assert.ok(rows.every((r) => r.category.length > 0));
});

test('a description names no default of its own: the table marks the node\'s defaults', () => {
  // The library calls `md` and `rounded` the default, next to the tick on `sm` for Button and `pill` for Avatar.
  const row = (node: string, prop: string) => getPropTableRows(node).find((r) => r.prop === prop);
  assert.equal(row('button', 'sm')?.isDefault, true);
  assert.equal(row('button', 'md')?.isDefault, false);
  assert.equal(row('button', 'md')?.description, 'Medium size');
  assert.equal(row('avatar', 'pill')?.isDefault, true);
  assert.equal(row('avatar', 'rounded')?.description, 'Round corners at the plain radius of the size');
  for (const key of Object.keys(ComponentCategories)) {
    for (const r of getPropTableRows(key)) {
      assert.doesNotMatch(r.description, /\((the )?default\)/i, `${key}.${r.prop}: ${r.description}`);
    }
  }
});

/** The path of every theme node: `badge`, `button.main`, `menu.item` */
function nodePaths(value: unknown = theme, path: string[] = []): string[] {
  if (!value || typeof value !== 'object') return [];
  const { defaults, categories } = value as Partial<ThemeNode>;
  if (defaults && Array.isArray(categories)) return [path.join('.')];
  return Object.entries(value).flatMap(([key, child]) => nodePaths(child, [...path, key]));
}

test('a deprecated prop has no row, and a renamed one is listed under its new name', () => {
  const old = Object.keys(DeprecatedKeys);
  const paths = nodePaths();
  assert.ok(paths.includes('field.main') || paths.includes('field'), paths.join(' '));
  assert.ok(paths.length > 60, `${paths.length} theme nodes`);
  const found = paths.flatMap((path) => getPropTableRows(path).filter((r) => old.includes(r.prop) || /^Deprecated\b/.test(r.description))
    .map((r) => `${path}: ${r.prop}`));
  assert.deepEqual([...new Set(found.map((row) => row.split(': ')[1]))], [], `${found.length} rows document an old name`);
  assert.ok(!propsOf('row').includes('justifyBaseline'), 'justifyBaseline does nothing');
  for (const path of paths) {
    const rows = getPropTableRows(path);
    const keys = resolveThemeNode(path).categories.flatMap((category) => ((ComponentKeys as Record<string, readonly string[]>)[category] ?? [])
      .filter((prop) => !isDeprecated(category, prop)));
    // Every other prop of the node keeps its row, in the library's order, the new names among them
    assert.deepEqual(rows.map((r) => r.prop), keys, path);
  }
});

test('the row of a renamed prop says what the prop does', () => {
  const renamed = new Set<string>(Object.values(DeprecatedKeys));
  const rows = nodePaths().flatMap((path) => getPropTableRows(path)).filter((r) => renamed.has(r.prop));
  assert.deepEqual([...new Set(rows.map((r) => r.prop))].sort(), [...renamed].sort());
  for (const row of rows) assert.ok(row.description.length > 10, `${row.prop}: "${row.description}"`);
});

test('a path that names no theme node throws and names the path', () => {
  for (const path of ['nope', 'menu.popupp', 'menu.item.defaults', 'constructor', 'menu.constructor', '']) {
    assert.throws(() => getPropTableRows(path), new RegExp(`^Error: "${path.replace(/\./g, '\\.')}" is not a theme node`), path);
  }
});
