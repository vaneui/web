// The stage 2 blocks of the visual token reference as Markdown (lib/reference/markdown.ts), for the
// `.md` route, llms-full.txt and search: each block prints a table of the values it draws, read here
// from @vaneui/ui/tokens.json with a resolver of this file's own (px, ms, the shadow's layers, the
// curve's points), and all-tokens prints one table per group with every token of the file. The
// block names are the ones a `reference` fence accepts (lib/reference/blocks.mjs). Run with:
//   npx tsx --test lib/reference/__tests__/markdown.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { REFERENCE_BLOCK_NAMES } from '../blocks.mjs';

const NEW_BLOCKS = ['spacing-scale', 'radius-scale', 'control-heights', 'shadow-scale', 'motion-tokens', 'z-layers', 'breakpoints', 'all-tokens'];

type Json = { [key: string]: Json } & { $value?: unknown; $type?: string; $extensions?: { 'com.vaneui'?: { css?: string } } };
const tokens = JSON.parse(readFileSync(require.resolve('@vaneui/ui/tokens.json'), 'utf8')) as Json;
const nodeAt = (path: string) => path.split('.').reduce<Json | undefined>((n, k) => n?.[k], tokens);
function valueAt(path: string, depth = 0): unknown {
  const value = nodeAt(path)?.$value;
  const alias = typeof value === 'string' ? /^\{([\w.-]+)\}$/.exec(value) : null;
  return alias && depth < 10 ? valueAt(alias[1], depth + 1) : value;
}
type Dim = { value: number; unit: string };
const px = (d: unknown) => ((d as Dim).unit === 'rem' ? (d as Dim).value * 16 : (d as Dim).value);
const keys = (node: Json | undefined) => Object.keys(node ?? {}).filter((k) => !k.startsWith('$'));
const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];

/** The block's Markdown, from the module, which loads only once the color data reads the library */
async function block(name: string): Promise<string> {
  const { referenceBlockMarkdown } = await import('../markdown');
  return referenceBlockMarkdown(name);
}
/** The data rows of the Markdown tables in a text */
const tableRows = (text: string) => text.split('\n').filter((line) => /^\s*\|.*\|\s*$/.test(line) && !/^\s*\|[\s|:-]+\|\s*$/.test(line));
const numbersIn = (text: string) => [...text.matchAll(/-?\d*\.?\d+/g)].map((m) => Number(m[0]));
const prints = (text: string, n: number, slack = 0.01) => numbersIn(text).some((m) => Math.abs(m - n) <= slack);
/** The row that names `name` as a whole word (`md` not inside `--shadow-md-x`) */
const rowNaming = (rows: string[], name: string) => rows.find((line) => new RegExp(`(?<![\\w.-])${name.replace(/[.]/g, '\\.')}(?![\\w-])`).test(line));

test('a reference fence can place each stage 2 block', () => {
  for (const name of NEW_BLOCKS) assert.ok((REFERENCE_BLOCK_NAMES as readonly string[]).includes(name), `REFERENCE_BLOCK_NAMES has ${name}`);
});

test('every block prints Markdown with a table, and a misspelled name still fails', async () => {
  for (const name of NEW_BLOCKS) {
    const md = await block(name);
    assert.ok(tableRows(md).length >= 3, `${name} prints no table:\n${md.slice(0, 300)}`);
    assert.doesNotMatch(md, /```/, `${name} prints a fence`);
  }
  const { referenceBlockMarkdown } = await import('../markdown');
  assert.throws(() => referenceBlockMarkdown('spacing-scales'), /spacing-scales/);
});

test('spacing-scale: every spacing step with its px, then the steps by size of each component at desktop, tablet and phone', async () => {
  const rows = tableRows(await block('spacing-scale'));
  for (const step of keys(tokens.spacing).filter((k) => /^\d+$/.test(k))) {
    const value = px(valueAt(`spacing.${step}`));
    assert.ok(rows.some((line) => new RegExp(`(?<![\\w.])${step}(?![\\w.])`).test(line) && prints(line, value)), `no row gives spacing ${step} as ${value}px`);
  }
  const { SIZE_STEPS } = (await import('../tokens' as string)) as { SIZE_STEPS: ReadonlyArray<{ what: string; components: string[]; values: Record<string, Record<'desktop' | 'tablet' | 'phone', number>> }> };
  for (const row of SIZE_STEPS) {
    const lines = rows.filter((line) => row.components.some((c) => line.includes(c)));
    assert.ok(lines.length, `no row for ${row.what}`);
    for (const size of SIZES) {
      for (const width of ['desktop', 'tablet', 'phone'] as const) {
        assert.ok(lines.some((line) => prints(line, row.values[size][width])), `${row.what} ${size} at ${width} (${row.values[size][width]}px) is not printed`);
      }
    }
  }
});

test('spacing-scale: the opening sentence claims no more than the scale holds (side padding follows a control\'s height)', async () => {
  const md = await block('spacing-scale');
  const prose = md.split('\n').filter((line) => line.trim() && !/^\s*\|/.test(line)).join(' ');
  // Most paddings and gaps are steps of the base, but not all: a control's side padding is set from
  // its height (a Button's is not a step of 4px at every size), so a sentence that says every padding,
  // gap and size is a step of it tells a reader something the next table contradicts
  for (const claim of [
    /\b(every|all|each)\b[^.]*\b(padding|paddings|gap|gaps|size|sizes)\b[^.]*\b(step|steps|multiple|multiples)\b/i,
    /\b(padding|paddings|gap|gaps)\b[^.]*\b(always|without exception)\b[^.]*\b(step|multiple)\b/i,
  ]) {
    assert.doesNotMatch(prose, claim, 'the block says every padding, gap and size is a step of the base');
  }
  // What is true: most paddings and gaps are steps, and the side padding follows the control's height
  assert.match(prose, /\b(most|many)\b[^.]*\b(padding|paddings|gap|gaps)\b/i, 'the block does not say which paddings and gaps are steps');
  assert.match(
    prose,
    /\b(side|inline|horizontal|left and right)\b[^.]*\bpadding\b[^.]*\bheight\b|\bheight\b[^.]*\b(side|inline|horizontal|left and right)\b[^.]*\bpadding\b/i,
    "the block does not say that a control's side padding follows its height",
  );
});

test('radius-scale: surface and control corners at each size, the base, the corner scale and the squircle scale', async () => {
  const md = await block('radius-scale');
  const rows = tableRows(md);
  for (const size of SIZES) {
    const line = rowNaming(rows, size);
    assert.ok(line, `no row for ${size}`);
    assert.ok(prints(line, px(valueAt(`radius.surface.${size}`))) && prints(line, px(valueAt(`radius.control.${size}`))), `${size}: the surface and control radius are not both printed\n${line}`);
  }
  for (const path of ['radius.base', 'radius.scale', 'radius.squircleScale']) {
    const css = nodeAt(path)?.$extensions?.['com.vaneui']?.css as string;
    const line = rows.find((l) => l.includes(css));
    assert.ok(line, `no row names ${css}`);
    const value = valueAt(path);
    assert.ok(prints(line, typeof value === 'number' ? value : px(value)), `${css} does not print its value\n${line}`);
  }
  assert.match(md, /0\.84/, 'says that a control stops changing above about 0.84');
});

test('control-heights: each size with the height of a Button, an Input and a Select, the default marked', async () => {
  const rows = tableRows(await block('control-heights'));
  for (const size of SIZES) {
    const line = rowNaming(rows, size);
    assert.ok(line && prints(line, px(valueAt(`controlHeight.${size}`))), `${size}: no row with ${px(valueAt(`controlHeight.${size}`))}px`);
  }
  assert.match(rowNaming(rows, 'sm') ?? '', /default/i, 'the default size is marked');
});

test('shadow-scale: each shadow with its light and dark layers (offset, blur, spread, alpha)', async () => {
  const rows = tableRows(await block('shadow-scale'));
  const names = ['raised', 'overlay', 'dialog', ...SIZES.map((s) => `ui-${s}`), ...SIZES.map((s) => `layout-${s}`)];
  for (const name of names) {
    const line = rowNaming(rows, `--shadow-${name}`);
    assert.ok(line, `no row names --shadow-${name}`);
    for (const scheme of ['light', 'dark']) {
      for (const layer of valueAt(`${scheme}.shadow.${name}`) as Array<Record<string, unknown>>) {
        for (const k of ['offsetY', 'blur', 'spread']) assert.ok(prints(line, px(layer[k])), `--shadow-${name} ${scheme}: no ${k} ${px(layer[k])}px\n${line}`);
        const alpha = (layer.color as { alpha?: number }).alpha ?? 1;
        assert.ok(prints(line, Math.round(alpha * 100), 0.5) || prints(line, alpha, 0.001), `--shadow-${name} ${scheme}: no alpha ${alpha}\n${line}`);
      }
    }
  }
});

test('motion-tokens: the durations in ms and each curve\'s points', async () => {
  const rows = tableRows(await block('motion-tokens'));
  for (const name of ['duration-fast', 'duration', 'duration-slow']) {
    const line = rowNaming(rows, `--transition-${name}`);
    assert.ok(line && prints(line, (valueAt(`transition.${name}`) as Dim).value), `--transition-${name}: no row with its ms`);
  }
  for (const name of ['timing', 'timing-enter', 'timing-exit']) {
    const line = rowNaming(rows, `--transition-${name}`);
    assert.ok(line, `no row names --transition-${name}`);
    for (const p of valueAt(`transition.${name}`) as number[]) assert.ok(prints(line, p, 0.0005), `--transition-${name}: no point ${p}\n${line}`);
  }
});

test('z-layers and breakpoints: each token with its value, the breakpoints with the props that act below them', async () => {
  const z = tableRows(await block('z-layers'));
  for (const name of keys(tokens.zIndex)) {
    const css = nodeAt(`zIndex.${name}`)?.$extensions?.['com.vaneui']?.css as string;
    const line = rowNaming(z, css);
    assert.ok(line && prints(line, valueAt(`zIndex.${name}`) as number), `${css}: no row with its value`);
  }
  const b = tableRows(await block('breakpoints'));
  const props: Record<string, RegExp> = { mobile: /mobileStack|mobileHide/, tablet: /tabletStack|tabletHide/, desktop: /laptopStack|laptopHide/ };
  for (const name of ['mobile', 'tablet', 'desktop']) {
    const line = b.find((l) => l.includes(name) && prints(l, px(valueAt(`breakpoint.${name}`))));
    assert.ok(line, `${name}: no row with ${px(valueAt(`breakpoint.${name}`))}px`);
    assert.match(line, props[name], `${name}: the props that act below it`);
  }
});

test('all-tokens: one table per group, every token named by its CSS name or path with its value', async () => {
  const md = await block('all-tokens');
  const tables = md.split(/\n\s*\n/).filter((part) => tableRows(part).length > 0);
  assert.ok(tables.length >= 10, `${tables.length} tables, one per group expected (color, typography, spacing, radius, heights, shadow, motion, z-index, breakpoints, the rest)`);
  const rows = tableRows(md);
  const leaves: Array<[string, Json]> = [];
  const visit = (node: Json, path: string[]) => {
    if ('$value' in node) { leaves.push([path.join('.'), node]); return; }
    for (const k of keys(node)) visit(node[k], [...path, k]);
  };
  visit(tokens, []);
  for (const [path, node] of leaves) {
    const m = /^(?:(?:light|dark)\.(color|shadow)|(transition|breakpoint))\.([\w-]+)$/.exec(path);
    // A step of the neutral ramp is the custom property the stylesheet declares: --color-neutral-475
    const step = /^palette\.([\w-]+)\.([\w-]+)$/.exec(path);
    const name = node.$extensions?.['com.vaneui']?.css ?? (step ? `--color-${step[1]}-${step[2]}` : m ? `--${m[1] ?? m[2]}-${m[3]}` : path);
    const line = rowNaming(rows, name);
    assert.ok(line, `no row names ${name}`);
    const value = valueAt(path);
    if (value && typeof value === 'object' && 'hex' in value) assert.ok(line.toLowerCase().includes((value as { hex: string }).hex.toLowerCase()), `${name} (${path}): no hex`);
    else if (value && typeof value === 'object' && 'unit' in value) assert.ok(prints(line, (value as Dim).unit === 'ms' ? (value as Dim).value : px(value)), `${name} (${path}): no value\n${line}`);
    else if (typeof value === 'number') assert.ok(prints(line, value, 0.00005), `${name} (${path}): no value ${value}\n${line}`);
  }
});
