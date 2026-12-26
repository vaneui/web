// Unit tests for the color data behind the visual token reference (lib/reference/colorTokens.ts):
// the palette of chips, the token tables and the contrast they print. Every value is checked
// against @vaneui/ui/tokens.json, read here with a resolver of this file's own, so neither the
// module nor a page can print a color the library does not paint. Run with:
//   npx tsx --test lib/reference/__tests__/colorTokens.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { contrastRatio as wcagRatio, parseColor, oklchToRgb } from '../../color/color';
import {
  APPEARANCES,
  APPEARANCE_ROLES,
  CHART_TOKENS,
  OTHER_TOKENS,
  ROLE_TOKENS,
  contrastRatio,
  paletteRows,
} from '../colorTokens';

type Scheme = 'light' | 'dark';
type TokenValue = string | { hex: string; alpha?: number };
type TokenFile = Record<Scheme, { color: Record<string, { $value: TokenValue } | string> }>;

const tokens = JSON.parse(readFileSync(require.resolve('@vaneui/ui/tokens.json'), 'utf8')) as TokenFile;

/** The color keys of a scheme in tokens.json, without the `$type` and other `$` fields */
const keysOf = (scheme: Scheme) => Object.keys(tokens[scheme].color).filter((key) => !key.startsWith('$'));
const ALL_KEYS = [...new Set([...keysOf('light'), ...keysOf('dark')])];

/** The node at a tokens.json path (`dark.color.bg-primary`, `palette.neutral.950`) */
function nodeAt(path: string): unknown {
  return path.split('.').reduce<unknown>((node, key) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined), tokens);
}

/**
 * A token's hex in a scheme, aliases followed wherever they point (the other scheme, the neutral
 * ramp of `palette`); null when the scheme leaves it out
 */
function hexOf(scheme: Scheme, name: string): string | null {
  let path = `${scheme}.color.${name}`;
  for (let depth = 0; ; depth++) {
    assert.ok(depth < 10, `alias loop at ${scheme}.${name}`);
    const entry = nodeAt(path) as { $value?: TokenValue } | undefined;
    if (!entry || typeof entry !== 'object' || !('$value' in entry)) return null;
    const value = entry.$value!;
    if (typeof value !== 'string') return value.hex.toLowerCase();
    const alias = /^\{([\w.-]+)\}$/.exec(value);
    assert.ok(alias, `unknown alias ${value} at ${path}`);
    path = alias[1];
  }
}

const APPEARANCE_NAMES = ['primary', 'secondary', 'tertiary', 'accent', 'success', 'danger', 'warning', 'info'];
/** The ten roles of an appearance, in the order the palette shows them */
const ROLE_PATTERNS = (a: string) => [
  `text-${a}`, `bg-${a}`, `bg-hover-${a}`, `bg-active-${a}`, `bg-filled-${a}`, `bg-filled-hover-${a}`,
  `bg-filled-active-${a}`, `text-filled-${a}`, `border-${a}`, `focus-${a}`,
];
const ROLE_NAMES = [
  'surface', 'surface-raised', 'surface-overlay', 'ink', 'ink-secondary', 'ink-tertiary', 'ink-placeholder',
  'line', 'line-strong', 'selected', 'on-selected',
];

const varName = (name: string) => `--color-${name}`;
const bare = (token: string) => token.replace(/^--color-/, '');

interface Entry { token: string; light: string | null; dark: string | null }

/** An entry's colors are the ones tokens.json gives its token, in both schemes */
function assertResolved(entry: Entry, where: string) {
  assert.match(entry.token, /^--color-[a-z0-9-]+$/, `${where}: ${entry.token} is not a --color-* custom property`);
  for (const scheme of ['light', 'dark'] as const) {
    const expected = hexOf(scheme, bare(entry.token));
    const got = entry[scheme];
    assert.equal(got === null ? null : String(got).toLowerCase(), expected, `${where}: ${entry.token} in ${scheme}`);
  }
}

test('the eight appearances, in the order the props list them', () => {
  assert.deepEqual([...APPEARANCES], APPEARANCE_NAMES);
});

test('ten roles per appearance, each with a short label of its own', () => {
  assert.equal(APPEARANCE_ROLES.length, 10);
  const labels = APPEARANCE_ROLES.map((role) => role.label);
  for (const label of labels) {
    assert.equal(typeof label, 'string');
    assert.ok(label.trim().length > 0 && label.length <= 16, `"${label}" is not a short label for a column head`);
    assert.doesNotMatch(label, /[\u2013\u2014]/, `"${label}" has an en or em dash`);
  }
  assert.equal(new Set(labels.map((l) => l.toLowerCase())).size, labels.length, `two roles share a label: ${labels.join(', ')}`);
});

test('paletteRows: one row per appearance, one cell per role, in order, with the colors of tokens.json', () => {
  const rows = paletteRows();
  assert.deepEqual(rows.map((row) => row.appearance), APPEARANCE_NAMES);
  for (const row of rows) {
    assert.deepEqual(row.cells.map((cell) => cell.token), ROLE_PATTERNS(row.appearance).map(varName), `${row.appearance}: the roles are not in the palette's order`);
    for (const cell of row.cells) assertResolved(cell, `palette ${row.appearance}`);
  }
});

test('every palette color exists in both schemes: no chip of the palette is left without a color', () => {
  for (const row of paletteRows()) {
    for (const cell of row.cells) {
      assert.match(String(cell.light), /^#[0-9a-f]{6}$/i, `${cell.token} has no light color`);
      assert.match(String(cell.dark), /^#[0-9a-f]{6}$/i, `${cell.token} has no dark color`);
    }
  }
});

test('ROLE_TOKENS: the role tokens for a page\'s own elements, aliases resolved, each with what uses it', () => {
  assert.deepEqual(ROLE_TOKENS.map((entry) => entry.token), ROLE_NAMES.map(varName));
  for (const entry of ROLE_TOKENS) {
    assertResolved(entry, 'roles');
    assert.ok(entry.usedBy.trim().length > 0, `${entry.token} says nothing about what uses it`);
  }
  // Role tokens are aliases: the dark raised surface is the raised background, not the page
  const byName = new Map(ROLE_TOKENS.map((entry) => [bare(entry.token), entry]));
  assert.equal(byName.get('surface-raised')?.dark, hexOf('dark', 'bg-raised'));
  assert.equal(byName.get('surface-raised')?.light, hexOf('light', 'bg-primary'));
  assert.notEqual(hexOf('dark', 'bg-raised'), hexOf('dark', 'bg-primary'), 'the check above needs a raised step in dark');
});

test('CHART_TOKENS: chart-1 to chart-8 with both colors', () => {
  assert.deepEqual(CHART_TOKENS.map((entry) => entry.token), Array.from({ length: 8 }, (_, i) => varName(`chart-${i + 1}`)));
  for (const entry of CHART_TOKENS) assertResolved(entry, 'chart');
});

test('OTHER_TOKENS: the rest of the colors, each with what uses it', () => {
  assert.ok(OTHER_TOKENS.length > 0);
  for (const entry of OTHER_TOKENS) {
    assertResolved(entry, 'other');
    assert.ok(entry.usedBy.trim().length > 0, `${entry.token} says nothing about what uses it`);
  }
});

test('--color-bg-raised is the page in light: tokens.json names it an alias of the light page color', () => {
  // The library left it out of the light scheme before; it now names it, and no scheme leaves a color out
  assert.equal(hexOf('light', 'bg-raised'), hexOf('light', 'bg-primary'));
  assert.deepEqual(keysOf('light').sort(), keysOf('dark').sort(), 'both schemes name the same colors');
  const raised = OTHER_TOKENS.find((entry) => entry.token === '--color-bg-raised');
  assert.ok(raised, '--color-bg-raised is not among the other tokens');
  assert.equal(raised.light, hexOf('light', 'bg-primary'));
  assert.equal(raised.dark, hexOf('dark', 'bg-raised'));
});

test('coverage: every color of tokens.json is shown exactly once, in the palette, the roles, the chart or the other tokens', () => {
  const shown = [
    ...paletteRows().flatMap((row) => row.cells.map((cell) => cell.token)),
    ...ROLE_TOKENS.map((entry) => entry.token),
    ...CHART_TOKENS.map((entry) => entry.token),
    ...OTHER_TOKENS.map((entry) => entry.token),
  ];
  const twice = shown.filter((token, i) => shown.indexOf(token) !== i);
  assert.deepEqual(twice, [], `shown twice: ${twice.join(', ')}`);
  const missing = ALL_KEYS.map(varName).filter((token) => !shown.includes(token));
  assert.deepEqual(missing, [], `colors of tokens.json the reference does not show: ${missing.join(', ')}`);
  const unknown = shown.filter((token) => !ALL_KEYS.includes(bare(token)));
  assert.deepEqual(unknown, [], `tokens the library does not have: ${unknown.join(', ')}`);
});

test('the "used by" texts follow the docs style: no en or em dashes, no empty words', () => {
  for (const entry of [...ROLE_TOKENS, ...OTHER_TOKENS]) {
    assert.doesNotMatch(entry.usedBy, /[\u2013\u2014]/, `${entry.token}: "${entry.usedBy}" has an en or em dash`);
    assert.doesNotMatch(entry.usedBy, /\b(powerful|robust|easy|simple|intuitive|beautiful|elegant|seamless|effortless)\b/i, `${entry.token}: marketing word`);
    assert.equal(entry.usedBy, entry.usedBy.trim(), `${entry.token}: "used by" starts or ends with a space`);
  }
});

test('contrastRatio: the WCAG 2 ratio of two hex colors, the same as the contrast checker\'s', () => {
  const rgb = (hex: string) => {
    const parsed = parseColor(hex);
    assert.ok(parsed);
    return oklchToRgb(parsed.oklch);
  };
  assert.ok(Math.abs(contrastRatio('#000000', '#ffffff') - 21) < 0.01);
  assert.ok(Math.abs(contrastRatio('#ffffff', '#000000') - 21) < 0.01, 'the order of the colors does not matter');
  assert.ok(Math.abs(contrastRatio('#777777', '#777777') - 1) < 1e-9);
  for (const [a, b] of [['#767676', '#ffffff'], ['#155dfc', '#ffffff'], ['#0a0a0a', '#fafafa'], ['#a1a1a1', '#171717']]) {
    assert.ok(Math.abs(contrastRatio(a, b) - wcagRatio(rgb(a), rgb(b))) < 0.005, `${a} on ${b}`);
  }
  // Right at the line: #767676 on white passes 4.5:1, #777777 does not
  assert.ok(contrastRatio('#767676', '#ffffff') >= 4.5);
  assert.ok(contrastRatio('#777777', '#ffffff') < 4.5);
});
