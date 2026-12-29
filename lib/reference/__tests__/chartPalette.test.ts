// Reads the chart tokens from the installed @vaneui/charts stylesheet, so a copy by hand that drifts fails.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { REFERENCE_BLOCK_NAMES } from '../blocks.mjs';
import { oklchToRgbUnclamped, oklchToRgb, parseColor, toHex } from '../../color/color';

const NAMES = ['1', '2', '3', '4', '5', '6', '7', '8', 'success', 'danger', 'warning', 'info', 'muted'].map((n) => `--chart-${n}`);

/** The installed charts stylesheet, as the package exports it */
const CSS = readFileSync(require.resolve('@vaneui/charts/css'), 'utf8');

/** The arguments of a CSS function call that starts at `from`, split at its top-level commas */
function argsAt(text: string, from: number): { args: string[]; end: number } {
  const open = text.indexOf('(', from);
  let depth = 0;
  let start = open + 1;
  const args: string[] = [];
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth === 0) { args.push(text.slice(start, i).trim()); return { args, end: i + 1 }; }
    } else if (ch === ',' && depth === 1) { args.push(text.slice(start, i).trim()); start = i + 1; }
  }
  throw new Error(`unclosed call at ${from}`);
}

/** A value with its seed fallback taken (`var(--vane-chart-seed-accent, X)` is X) */
function unseeded(value: string): string {
  const v = value.trim();
  if (/^var\(\s*--vane-chart-seed-/.test(v)) return unseeded(argsAt(v, 0).args[1] ?? '');
  return v;
}

/** Every value the stylesheet declares for a custom property, in order */
function declarations(name: string): string[] {
  const out: string[] = [];
  const re = new RegExp(`(?<![\\w-])${name.replace(/[-]/g, '\\-')}\\s*:`, 'g');
  for (const m of CSS.matchAll(re)) {
    let depth = 0;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < CSS.length; i++) {
      const ch = CSS[i];
      if (ch === '(') depth += 1;
      else if (ch === ')') depth -= 1;
      else if ((ch === ';' || ch === '}') && depth === 0) break;
    }
    out.push(CSS.slice(start, i).trim());
  }
  return out;
}

/** A variable's light color and the dark side of its light-dark(), each `var(--x)` followed to the end of the chain */
function colorOf(name: string, seen: Set<string> = new Set()): { light?: string; dark?: string } {
  if (seen.has(name)) return {};
  seen.add(name);
  let light: string | undefined;
  let dark: string | undefined;
  let pairLight: string | undefined;
  for (const value of declarations(name).map(unseeded)) {
    const alias = /^var\(\s*(--[\w-]+)\s*\)$/.exec(value)?.[1];
    if (alias) {
      const next = colorOf(alias, new Set(seen));
      light ??= next.light;
      dark ??= next.dark;
    } else if (/^light-dark\(/.test(value)) {
      const [first, second] = argsAt(value, 0).args;
      pairLight ??= first;
      dark ??= second;
    } else if (value && !/var\(/.test(value)) light ??= value; // a value that still reads a variable is a mix on a fill
  }
  return { light: light ?? pairLight, dark };
}

/** A chart token's light and dark color, as the stylesheet writes them at the end of its var() chain */
function palette(name: string): { light: string; dark: string } {
  assert.ok(declarations(name).length > 0, `the stylesheet does not declare ${name}`);
  const { light, dark } = colorOf(name);
  assert.ok(light, `no light color at the end of the chain of ${name}`);
  // A token with no dark step (warning) is the same color in both schemes
  return { light, dark: dark ?? light };
}

/** The forms a printed value may take: as written, its hex mapped into sRGB, its hex clipped */
function forms(value: string): { written: string; hexes: string[] } {
  const parsed = parseColor(value);
  assert.ok(parsed, `the stylesheet value ${value} is no color this test reads`);
  const clip = oklchToRgbUnclamped(parsed.oklch);
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  return {
    written: value.toLowerCase().replace(/\s+/g, ' '),
    hexes: [toHex(oklchToRgb(parsed.oklch)), toHex({ r: clamp(clip.r), g: clamp(clip.g), b: clamp(clip.b) })],
  };
}

/** Whether a table cell prints the value, as written or as a hex within one step per channel */
function printsColor(text: string, value: string): boolean {
  const lower = text.toLowerCase().replace(/\s+/g, ' ');
  const { written, hexes } = forms(value);
  if (lower.includes(written)) return true;
  const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return [...lower.matchAll(/#[0-9a-f]{6}\b/g)].some(([hex]) => hexes.some((want) => channels(hex).every((c, i) => Math.abs(c - channels(want)[i]) <= 1)));
}

const tableRows = (text: string) => text.split('\n').filter((line) => /^\s*\|.*\|\s*$/.test(line) && !/^\s*\|[\s|:-]+\|\s*$/.test(line));
const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

async function block(name: string): Promise<string> {
  const { referenceBlockMarkdown } = await import('../markdown');
  return referenceBlockMarkdown(name);
}

test('the stylesheet parser of this test reads the thirteen chart colors (a check of the check)', () => {
  for (const name of NAMES) {
    const { light, dark } = palette(name);
    assert.ok(parseColor(light) && parseColor(dark), `${name}: ${light} / ${dark}`);
  }
  assert.equal(palette('--chart-1').light.toLowerCase(), '#155dfc');
  assert.notEqual(palette('--chart-1').dark.toLowerCase(), '#155dfc');
});

test('a reference fence can place chart-palette, and color-chart stays for Design Tokens', () => {
  const names = REFERENCE_BLOCK_NAMES as readonly string[];
  assert.ok(names.includes('chart-palette'), 'REFERENCE_BLOCK_NAMES has no chart-palette');
  assert.ok(names.includes('color-chart'), 'color-chart was taken away');
});

test('chart-palette: one row per token a chart reads, with its light and dark value from the installed @vaneui/charts', async () => {
  const md = await block('chart-palette');
  const rows = tableRows(md);
  assert.ok(rows.length >= NAMES.length, `${rows.length} rows:\n${md}`);
  const header = cells(rows[0]).map((c) => c.toLowerCase());
  const lightAt = header.findIndex((c) => /light/.test(c));
  const darkAt = header.findIndex((c) => /dark/.test(c));
  assert.ok(lightAt > 0 && darkAt > 0, `the table has no Light and Dark columns: ${rows[0]}`);
  for (const name of NAMES) {
    const row = rows.find((line) => new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(line));
    assert.ok(row, `no row names ${name}`);
    const { light, dark } = palette(name);
    assert.ok(printsColor(cells(row)[lightAt] ?? '', light), `${name}: the Light column does not give ${light}: ${row}`);
    assert.ok(printsColor(cells(row)[darkAt] ?? '', dark), `${name}: the Dark column does not give ${dark}: ${row}`);
  }
});

test('chart-palette names the tokens a chart reads, not the --color-chart-* copies of @vaneui/ui', async () => {
  const md = await block('chart-palette');
  assert.doesNotMatch(md, /--color-chart-/, 'the block lists the copies, which no chart reads');
  // color-chart keeps listing the copies
  assert.match(await block('color-chart'), /--color-chart-1\b/);
});

test('the chart colors page shows the tokens a chart reads', async () => {
  const path = await import('node:path');
  const { readDocMarkdown, docsDataDir } = await import('../../docs/includes.mjs');
  const { findReferenceFences } = await import('../blocks.mjs');
  const root = path.resolve(__dirname, '../../..');
  const dataDir = docsDataDir(root);
  const md = readDocMarkdown(`${dataDir}/foundations/chart-colors.md`, { dataDir }) ?? '';
  assert.ok(findReferenceFences(md).some((f) => f.name === 'chart-palette'), 'chart-colors.md places no chart-palette block');
});
