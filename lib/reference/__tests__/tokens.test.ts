// Checked against tokens.json with a resolver of its own. Fails when the library adds a token the list misses.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Module from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type Width = 'desktop' | 'tablet' | 'phone';
interface Layer { offsetX: number; offsetY: number; blur: number; spread: number; color: { hex: string; alpha: number } }
interface Row { group: string; name: string; paths: string[]; values: Array<{ path: string; text: string }>; description: string | null; own: string | null; note: string | null; copy: string }
/** What lib/reference/tokens.ts exports, as the blocks, the Markdown printer and these tests read it */
interface TokensModule {
  SPACING_BASE: { px: number; css: string };
  SPACING_STEPS: ReadonlyArray<{ step: number; px: number; path: string }>;
  RADII: {
    surface: ReadonlyArray<{ size: Size; px: number; path: string }>;
    control: ReadonlyArray<{ size: Size; px: number; path: string }>;
    base: { px: number; css: string };
    scale: { value: number; css: string; description: string };
    squircleScale: { value: number; css: string; description: string | null };
  };
  CONTROL_HEIGHTS: ReadonlyArray<{ size: Size; px: number; path: string }>;
  DEFAULT_CONTROL_SIZE: Size;
  SHADOWS: ReadonlyArray<{ name: string; css: string; light: Layer[]; dark: Layer[] }>;
  DURATIONS: ReadonlyArray<{ name: string; css: string; ms: number; description: string | null }>;
  TIMINGS: ReadonlyArray<{ name: string; css: string; points: [number, number, number, number]; description: string | null }>;
  Z_LAYERS: ReadonlyArray<{ name: string; css: string; value: number; description: string | null }>;
  BREAKPOINTS: ReadonlyArray<{ name: string; css: string; px: number; description: string | null }>;
  SIZE_STEPS: ReadonlyArray<{ what: string; components: string[]; measure: string; values: Record<Size, Record<Width, number>> }>;
  ALL_TOKEN_GROUPS: ReadonlyArray<{ id: string; label: string }>;
  GROUP_DESCRIPTIONS: Record<string, string>;
  allTokenRows: (file?: unknown) => Row[];
  allTokenGroups: (file?: unknown) => Array<{ id: string; label: string; rows: Row[] }>;
  groupLeads: (rows: readonly Row[]) => Array<{ from: string; text: string }>;
}

const MODULE: string = '../tokens';
async function load(): Promise<TokensModule> {
  try {
    return (await import(MODULE)) as TokensModule;
  } catch (error) {
    assert.fail(`lib/reference/tokens.ts does not load: ${(error as Error).message.split('\n')[0]}`);
  }
}

type Json = { [key: string]: Json } & { $value?: unknown; $type?: string; $description?: string; $extensions?: { 'com.vaneui'?: { css?: string } } };
const tokens = JSON.parse(readFileSync(require.resolve('@vaneui/ui/tokens.json'), 'utf8')) as Json;
const CSS = readFileSync(require.resolve('@vaneui/ui/css'), 'utf8');
const SIZES: Size[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const WIDTHS: Width[] = ['desktop', 'tablet', 'phone'];

const nodeAt = (path: string, file: Json = tokens) => path.split('.').reduce<Json | undefined>((n, k) => n?.[k], file);
/** The value at a path, aliases followed */
function valueAt(path: string, file: Json = tokens, depth = 0): unknown {
  const value = nodeAt(path, file)?.$value;
  const alias = typeof value === 'string' ? /^\{([\w.-]+)\}$/.exec(value) : null;
  return alias && depth < 10 ? valueAt(alias[1], file, depth + 1) : value;
}
type Dim = { value: number; unit: string };
const px = (d: unknown) => ((d as Dim).unit === 'rem' ? (d as Dim).value * 16 : (d as Dim).value);
const ms = (d: unknown) => ((d as Dim).unit === 's' ? (d as Dim).value * 1000 : (d as Dim).value);
const cssOf = (path: string) => nodeAt(path)?.$extensions?.['com.vaneui']?.css ?? null;
const keys = (node: Json | undefined) => Object.keys(node ?? {}).filter((k) => !k.startsWith('$'));

/** Every token of a file: [path, its own $description, the nearest group's $description] */
function leaves(file: Json = tokens): Array<[string, string | null, string | null]> {
  const out: Array<[string, string | null, string | null]> = [];
  const visit = (node: Json, path: string[], inherited: string | null) => {
    if ('$value' in node) {
      out.push([path.join('.'), node.$description ?? null, inherited]);
      return;
    }
    for (const key of keys(node)) visit(node[key], [...path, key], node.$description ?? inherited);
  };
  visit(file, [], null);
  return out;
}

/** The numbers in a text */
const numbersIn = (text: string) => [...text.matchAll(/-?\d*\.?\d+/g)].map((m) => Number(m[0]));
const prints = (text: string, n: number, slack = 0.01) => numbersIn(text).some((m) => Math.abs(m - n) <= slack);

test('SPACING: the base and every step of tokens.json spacing, in px', async () => {
  const { SPACING_BASE, SPACING_STEPS } = await load();
  assert.deepEqual(SPACING_BASE, { px: px(valueAt('spacing.base')), css: cssOf('spacing.base') });
  const steps = keys(tokens.spacing).filter((k) => /^\d+$/.test(k));
  assert.deepEqual(SPACING_STEPS.map((s) => s.step), steps.map(Number));
  for (const s of SPACING_STEPS) {
    assert.equal(s.path, `spacing.${s.step}`);
    assert.equal(s.px, px(valueAt(s.path)), `spacing.${s.step}`);
    assert.equal(s.px, s.step * SPACING_BASE.px, `step ${s.step} is ${s.step} times the base`);
  }
});

test('RADII: surface and control corners at xs to xl, the base, the scale and the squircle scale, with their CSS names and what the scale does', async () => {
  const { RADII } = await load();
  for (const group of ['surface', 'control'] as const) {
    assert.deepEqual(RADII[group].map((r) => r.size), SIZES);
    for (const r of RADII[group]) {
      assert.equal(r.path, `radius.${group}.${r.size}`);
      assert.equal(r.px, px(valueAt(r.path)), r.path);
    }
  }
  assert.deepEqual(RADII.base, { px: px(valueAt('radius.base')), css: cssOf('radius.base') });
  assert.equal(RADII.scale.value, valueAt('radius.scale'));
  assert.equal(RADII.scale.css, cssOf('radius.scale'));
  assert.equal(RADII.scale.description, nodeAt('radius.scale')?.$description, 'the scale says where a control stops changing');
  assert.match(RADII.scale.description, /0\.84/);
  assert.equal(RADII.squircleScale.value, valueAt('radius.squircleScale'));
  assert.equal(RADII.squircleScale.css, cssOf('radius.squircleScale'));
});

test('CONTROL_HEIGHTS: the height of a control at xs to xl, and the default size of a Button and a field', async () => {
  const { CONTROL_HEIGHTS, DEFAULT_CONTROL_SIZE } = await load();
  assert.deepEqual(CONTROL_HEIGHTS.map((h) => h.size), SIZES);
  for (const h of CONTROL_HEIGHTS) {
    assert.equal(h.path, `controlHeight.${h.size}`);
    assert.equal(h.px, px(valueAt(h.path)), h.path);
  }
  assert.equal(DEFAULT_CONTROL_SIZE, 'sm', 'Button, Input, Textarea and Select default to sm');
});

test('SHADOWS: the elevation tokens and the ui and layout steps, each layer in px with its color, light and dark', async () => {
  const { SHADOWS } = await load();
  const names = ['raised', 'overlay', 'dialog', ...SIZES.map((s) => `ui-${s}`), ...SIZES.map((s) => `layout-${s}`)];
  assert.deepEqual([...SHADOWS.map((s) => s.name)].sort(), [...names].sort());
  assert.deepEqual(SHADOWS.slice(0, 3).map((s) => s.name), ['raised', 'overlay', 'dialog'], 'the elevation tokens come first');
  for (const shadow of SHADOWS) {
    assert.equal(shadow.css, `--shadow-${shadow.name}`);
    assert.ok(CSS.includes(`${shadow.css}:`), `${shadow.css} is declared by the stylesheet`);
    for (const scheme of ['light', 'dark'] as const) {
      const want = valueAt(`${scheme}.shadow.${shadow.name}`) as Array<Record<string, unknown>>;
      assert.equal(shadow[scheme].length, want.length, `${scheme} ${shadow.name}: layers`);
      shadow[scheme].forEach((layer, i) => {
        const w = want[i];
        assert.deepEqual([layer.offsetX, layer.offsetY, layer.blur, layer.spread], ['offsetX', 'offsetY', 'blur', 'spread'].map((k) => px(w[k])), `${scheme} ${shadow.name} layer ${i}`);
        const color = w.color as { hex: string; alpha?: number };
        assert.deepEqual(layer.color, { hex: color.hex.toLowerCase(), alpha: color.alpha ?? 1 }, `${scheme} ${shadow.name} layer ${i} color`);
      });
    }
  }
  const dark = SHADOWS.find((s) => s.name === 'raised')!.dark;
  const light = SHADOWS.find((s) => s.name === 'raised')!.light;
  assert.ok(dark[0].color.alpha > light[0].color.alpha, 'the dark scheme casts darker shadows');
});

test('DURATIONS and TIMINGS: the motion tokens in ms and as cubic-bezier points, aliases followed', async () => {
  const { DURATIONS, TIMINGS } = await load();
  assert.deepEqual(DURATIONS.map((d) => d.name), ['duration-fast', 'duration', 'duration-slow']);
  for (const d of DURATIONS) {
    assert.equal(d.css, `--transition-${d.name}`);
    assert.equal(d.ms, ms(valueAt(`transition.${d.name}`)), d.name);
  }
  assert.deepEqual(TIMINGS.map((t) => t.name), ['timing', 'timing-enter', 'timing-exit']);
  for (const t of TIMINGS) {
    assert.equal(t.css, `--transition-${t.name}`);
    assert.deepEqual(t.points, valueAt(`transition.${t.name}`), t.name);
  }
  for (const entry of [...DURATIONS, ...TIMINGS]) {
    const own = nodeAt(`transition.${entry.name}`)?.$description ?? null;
    if (own) assert.equal(entry.description, own, `${entry.name} keeps its description`);
  }
});

test('Z_LAYERS and BREAKPOINTS: the z-index tokens and the breakpoints, with their CSS names', async () => {
  const { Z_LAYERS, BREAKPOINTS } = await load();
  assert.deepEqual(Z_LAYERS.map((z) => z.name), keys(tokens.zIndex));
  for (const z of Z_LAYERS) {
    assert.equal(z.value, valueAt(`zIndex.${z.name}`));
    assert.equal(z.css, cssOf(`zIndex.${z.name}`));
  }
  assert.deepEqual(BREAKPOINTS.map((b) => b.name), ['mobile', 'tablet', 'desktop']);
  for (const b of BREAKPOINTS) {
    assert.equal(b.px, px(valueAt(`breakpoint.${b.name}`)), `${b.name} in px`);
    assert.equal(b.css, `--breakpoint-${b.name}`);
  }
});

test('SIZE_STEPS: the rows of "Steps by size" and "Padding on smaller screens", xs to xl, at desktop, tablet and phone', async () => {
  const { SIZE_STEPS } = await load();
  const wanted = [/gap/i, /Card|Modal/, /Popup|Alert/, /Stack/, /Section/, /Button/];
  for (const re of wanted) assert.ok(SIZE_STEPS.some((row) => re.test(`${row.what} ${row.components.join(' ')}`)), `a row for ${re}`);
  assert.equal(SIZE_STEPS.length, 7, 'the gap of the layout boxes, the padding of Card and Modal, of Popup and Alert, of Stack, of Section, the gap in Section, the icon to label gap in a Button');
  for (const row of SIZE_STEPS) {
    assert.ok(row.components.length > 0, row.what);
    assert.match(row.measure, /^(gap|padding|padding-block|padding-inline)$/, row.what);
    for (const size of SIZES) {
      const at = row.values[size];
      for (const width of WIDTHS) assert.ok(Number.isFinite(at[width]) && at[width] >= 0, `${row.what} ${size} ${width}: ${at[width]}`);
      assert.ok(at.desktop >= at.tablet && at.tablet >= at.phone, `${row.what} ${size}: a smaller screen never gets more room`);
    }
  }
});

test('allTokenRows: every token of tokens.json in exactly one row, named by its CSS name or else its path, a scheme pair in one row', async () => {
  const { allTokenRows, ALL_TOKEN_GROUPS } = await load();
  const rows = allTokenRows();
  const seen = rows.flatMap((r) => r.paths);
  const all = leaves().map(([path]) => path);
  assert.deepEqual([...seen].sort(), [...all].sort(), 'every leaf token is shown once');
  assert.equal(new Set(seen).size, seen.length);
  assert.equal(new Set(rows.map((r) => r.name)).size, rows.length, 'one row per name');
  for (const row of rows) {
    for (const path of row.paths) {
      const css = cssOf(path) ?? (/^palette\./.test(path) ? `--color-${path.replace(/^palette\./, '').replace(/\./g, '-')}`
        : /^(?:moreContrast\.)?(?:light|dark)\.(?:color|shadow)\.|^transition\.|^breakpoint\./.test(path)
          ? `--${path.replace(/^(?:moreContrast\.)?(?:light|dark)\./, '').replace('.', '-')}` : null);
      assert.equal(row.name, css ?? path, `${path} is named ${css ?? path}`);
    }
    assert.equal(row.copy, row.name.startsWith('--') ? `var(${row.name})` : row.name, `${row.name} copies var(--name), or its path`);
    if (row.name.startsWith('--')) assert.ok(CSS.includes(`${row.name}:`), `${row.name} is declared by the stylesheet`);
  }
  assert.deepEqual(rows.find((r) => r.name === '--color-bg-primary')?.paths, ['light.color.bg-primary', 'dark.color.bg-primary']);
  assert.deepEqual(rows.find((r) => r.name === '--shadow-raised')?.paths, ['light.shadow.raised', 'dark.shadow.raised']);
  // What more contrast makes of a color stands in the row of that color, not under a path no stylesheet knows
  assert.deepEqual(rows.find((r) => r.name === '--color-text-secondary')?.paths, ['light', 'dark', 'moreContrast.light', 'moreContrast.dark'].map((scheme) => `${scheme}.color.text-secondary`));
  // Every step, the tuned ones too, is a --color-neutral-N in the library, so rows go by that name.
  const steps = leaves().map(([path]) => path).filter((path) => path.startsWith('palette.neutral.'));
  assert.ok(steps.length >= 17 && steps.includes('palette.neutral.475'), `${steps.length} steps of the ramp, 475 among them`);
  for (const path of steps) {
    const name = `--color-neutral-${path.split('.').pop()}`;
    const row = rows.find((r) => r.paths.includes(path));
    assert.ok(CSS.includes(`${name}:`), `the stylesheet declares ${name}`);
    assert.equal(row?.name, name, `${path} is named ${name}, not by its path`);
    assert.equal(row?.copy, `var(${name})`, `${path} copies var(${name}), which is CSS`);
    // The list's search reads a row's name, values and description, as the reader sees them
    const found = rows.filter((r) => [r.name, ...r.values.map((v) => v.text), r.description ?? ''].join(' ').toLowerCase().includes(name));
    assert.ok(found.some((r) => r.paths.includes(path)), `searching ${name} finds ${path} (found ${found.map((r) => r.name).join(', ') || 'nothing'})`);
  }
  // The groups, as the file groups its tokens
  assert.deepEqual(ALL_TOKEN_GROUPS.map((g) => g.id), ['color', 'typography', 'spacing', 'radius', 'height', 'shadow', 'motion', 'z-index', 'breakpoint', 'other']);
  for (const g of ALL_TOKEN_GROUPS) assert.ok(g.label.trim(), g.id);
  const groupOf = (path: string) => {
    const [top, second] = path.split('.');
    if (top === 'palette' || second === 'color') return 'color';
    if (second === 'shadow') return 'shadow';
    return ({ typography: 'typography', spacing: 'spacing', radius: 'radius', controlHeight: 'height', transition: 'motion', zIndex: 'z-index', breakpoint: 'breakpoint' } as Record<string, string>)[top] ?? 'other';
  };
  for (const row of rows) assert.equal(row.group, groupOf(row.paths[0]), `${row.name} is in ${groupOf(row.paths[0])}`);
});

test('allTokenRows: each row prints its value as tokens.json gives it, and its description', async () => {
  const { allTokenRows } = await load();
  const byPath = new Map(leaves().map(([path, own, group]) => [path, { own, group }]));
  for (const row of allTokenRows()) {
    assert.deepEqual(row.values.map((v) => v.path), row.paths, `${row.name}: one value per path`);
    for (const { path, text } of row.values) {
      const value = valueAt(path);
      const where = `${row.name} (${path}): "${text}"`;
      const type = (() => { let t: string | undefined; path.split('.').reduce<Json | undefined>((n, k) => { const next = n?.[k]; if (next?.$type) t = next.$type; return next; }, tokens); return t ?? tokens.$type; })();
      if (value && typeof value === 'object' && 'hex' in value) {
        const c = value as { hex: string; alpha?: number };
        assert.ok(text.toLowerCase().includes(c.hex.toLowerCase()), `${where} gives no hex ${c.hex}`);
        if ((c.alpha ?? 1) < 1) assert.ok(prints(text, Math.round(c.alpha! * 100), 0.5) || prints(text, c.alpha!), `${where} gives no alpha`);
      } else if (type === 'shadow') {
        for (const layer of value as Array<Record<string, unknown>>) {
          for (const k of ['offsetY', 'blur', 'spread']) assert.ok(prints(text, px(layer[k])), `${where} gives no ${k} ${px(layer[k])}px`);
        }
      } else if (type === 'typography') {
        const v = value as { fontSize: Dim; lineHeight: number };
        assert.ok(prints(text, px(v.fontSize)), `${where} gives no font size`);
        assert.ok(prints(text, px(v.fontSize) * v.lineHeight, 0.06), `${where} gives no line height in px`);
      } else if (type === 'cubicBezier') {
        for (const p of value as number[]) assert.ok(prints(text, p, 0.0005), `${where} gives no point ${p}`);
      } else if (type === 'fontFamily') {
        assert.ok(text.includes(String(([] as unknown[]).concat(value)[0])), `${where} gives no family`);
      } else if (type === 'duration') {
        assert.ok(prints(text, ms(value)), `${where} gives no ms`);
      } else if (value && typeof value === 'object' && 'unit' in value) {
        assert.ok(prints(text, px(value)), `${where} gives no px ${px(value)}`);
      } else if (typeof value === 'number') {
        assert.ok(prints(text, value, 0.00005), `${where} gives no ${value}`);
      }
    }
    for (const path of row.paths) {
      const { own, group } = byPath.get(path)!;
      const want = own ?? group;
      if (want) assert.ok(row.description?.includes(want), `${row.name}: the description of ${path} ("${want.slice(0, 50)}") is missing`);
    }
  }
});

test('allTokenRows: a token the library adds shows up in the list, a new group of the file among the rest', async () => {
  const { allTokenRows } = await load();
  const added = structuredClone(tokens) as Json;
  (added.spacing as Record<string, unknown>)['32'] = { $value: { value: 128, unit: 'px' } };
  (added.light.color as Record<string, unknown>)['bg-new'] = { $value: { colorSpace: 'srgb', components: [1, 0, 0], hex: '#ff0000' } };
  (added.dark.color as Record<string, unknown>)['bg-new'] = { $value: { colorSpace: 'srgb', components: [0, 0, 1], hex: '#0000ff' } };
  (added as Record<string, unknown>).cornerShape = { $type: 'number', $description: 'A new group.', squircle: { $value: 2.4 } };
  const rows = allTokenRows(added);
  const row = (name: string) => rows.find((r) => r.name === name);
  assert.equal(row('spacing.32')?.group, 'spacing');
  assert.ok(prints(row('spacing.32')!.values[0].text, 128), 'the new step prints 128px');
  assert.deepEqual(row('--color-bg-new')?.paths, ['light.color.bg-new', 'dark.color.bg-new']);
  assert.equal(row('cornerShape.squircle')?.group, 'other');
  assert.equal(rows.length, allTokenRows().length + 3);
});

/** What a reader sees before each value of a row: `Light`, `Dark, more contrast`, or nothing */
function labelsOf(text: string, row: Row): string[] {
  let from = 0;
  return row.values.map(({ path, text: value }) => {
    const at = text.indexOf(value, from);
    assert.ok(at >= 0, `${row.name}: no ${value} (${path}) in "${text}"`);
    const label = text.slice(from, at);
    from = at + value.length;
    return label.replace(/[^a-z]+/gi, ' ').trim().toLowerCase();
  });
}

test('a row with several values says of each whether it is for light or dark, and for more contrast, on the page and in Markdown', async () => {
  // The list's stylesheet reads as an empty module here
  (Module as unknown as { _extensions: Record<string, (m: { exports: unknown }) => void> })._extensions['.css'] = (m) => { m.exports = {}; };
  const { allTokenRows } = await load();
  const { default: AllTokens } = await import('../../../app/docs/reference/AllTokens');
  const { referenceBlockMarkdown } = await import('../markdown');
  const html = renderToStaticMarkup(createElement(AllTokens));
  const items = new Map([...html.matchAll(/<li data-token-row="([^"]+)"[^>]*>(.*?)<\/li>/gs)].map((m) => [m[1], m[2]]));
  const lines = new Map([...referenceBlockMarkdown('all-tokens').matchAll(/^\| `([^`]+)` \| (.*?) \|/gm)].map((m) => [m[1], m[2]]));
  const several = allTokenRows().filter((row) => row.values.length > 1);
  const wrong: string[] = [];
  for (const row of several) {
    const item = items.get(row.name) ?? '';
    const text = item.replace(/^.*?<\/button>/s, '').replace(/<[^>]+>/g, ' ');
    for (const [where, shown] of [['the page', text], ['the Markdown', lines.get(row.name) ?? '']]) {
      labelsOf(shown, row).forEach((label, i) => {
        const { path } = row.values[i];
        const scheme = /(?:^|\.)(light|dark)(?:\.|$)/.exec(path)![1];
        const right = label.includes(scheme) && !label.includes(scheme === 'light' ? 'dark' : 'light') && /more contrast/.test(label) === path.startsWith('moreContrast.');
        if (!right) wrong.push(`${where}: ${row.name}: "${label}" before the value of ${path}`);
      });
    }
    // A sample painted with the live property shows the normal color, whatever its label says
    const live = [...item.matchAll(/style="([^"]*)"/g)].filter((m) => m[1].includes(`var(${row.name}`)).length;
    assert.ok(live <= 2, `${row.name}: ${live} samples of the live property for one light and one dark color`);
  }
  assert.ok(several.some((row) => row.name === '--overlay-bg'), 'the scrim has a light and a dark value');
  assert.deepEqual(wrong, []);
});

test('the text of a group names what is in it, and describes each group of the file once, under its own path', async () => {
  const { GROUP_DESCRIPTIONS, allTokenGroups, groupLeads } = await load();
  /** How a reader names a group of the file, where its key read as words is not it */
  const words: Record<string, RegExp[]> = { focusRing: [/focus ring/i], containerWidth: [/container/i, /width/i], surfacePadding: [/padding/i], overlay: [/scrim|overlay/i] };
  const other = allTokenGroups().find((g) => g.id === 'other')!;
  const unnamed = [...new Set(other.rows.map((row) => row.paths[0].split('.')[0]))].filter((key) => {
    const names = words[key] ?? [new RegExp(key.replace(/([A-Z])/g, ' $1'), 'i')];
    return !names.every((name) => name.test(GROUP_DESCRIPTIONS.other));
  });
  assert.deepEqual(unnamed, [], `"${GROUP_DESCRIPTIONS.other}" names every group of the file under it`);
  // A lead may join a pair of paths ("light.color dark.color"), but says of each path one thing, once
  for (const { id, rows } of allTokenGroups()) {
    const leads = groupLeads(rows);
    for (const { from, text } of leads) assert.equal([...new Set(from.split(' ').map((path) => nodeAt(path)?.$description))].join(' '), text, `${id}: the lead under "${from}"`);
    const paths = leads.flatMap(({ from }) => from.split(' '));
    assert.deepEqual(paths.filter((path, i) => paths.indexOf(path) !== i), [], `${id}: paths described twice`);
  }
});
