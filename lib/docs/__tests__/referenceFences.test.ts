// The `reference` fence of the visual token reference, outside the page: what the public `.md`
// route and llms-full.txt print in its place (renderPageMarkdown), what search indexes, that an
// unknown block name fails loudly, and that the examples build and the fence pairing ignore it.
// Readers without the page (and AI tools) must get the real values: every color is checked against
// @vaneui/ui/tokens.json, read here, never against what the module or the page prints. Run with:
//   npx tsx --test lib/docs/__tests__/referenceFences.test.ts

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { contrastRatio, oklchToRgb, parseColor } from '../../color/color';
import { docsDataDir } from '../includes.mjs';
import { extractFences } from '../extractFences';
import { renderPageMarkdown } from '../renderPageMarkdown';
import { readPageMarkdown } from '../pageMarkdown';
import { buildSearchIndex } from '../../search/buildIndex';
import { extractFences as extractBuildFences } from '../../../scripts/lib/extract-fences.mjs';
import { docsSectionsMeta, type DocPageMeta, type DocSectionMeta } from '../../../app/docs/docsMetadata';

const repoRoot = path.resolve(__dirname, '../../..');

type Scheme = 'light' | 'dark';
type TokenValue = string | { hex: string; alpha?: number };
const tokens = JSON.parse(readFileSync(require.resolve('@vaneui/ui/tokens.json'), 'utf8')) as Record<Scheme, { color: Record<string, { $value: TokenValue } | string> }>;

/**
 * A token's hex in a scheme, aliases followed wherever they point (the other scheme, the neutral
 * ramp of `palette`); null when the scheme leaves it out
 */
function hexOf(scheme: Scheme, name: string): string | null {
  let path = `${scheme}.color.${name}`;
  for (let depth = 0; depth < 10; depth++) {
    const entry = path.split('.').reduce<unknown>((node, key) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined), tokens) as { $value?: TokenValue } | undefined;
    if (!entry || typeof entry !== 'object' || !('$value' in entry)) return null;
    const value = entry.$value!;
    if (typeof value !== 'string') return value.hex.toLowerCase();
    const alias = /^\{([\w.-]+)\}$/.exec(value);
    if (!alias) return null;
    path = alias[1];
  }
  return null;
}

const APPEARANCES = ['primary', 'secondary', 'tertiary', 'accent', 'success', 'danger', 'warning', 'info'];
const ROLES = (a: string) => [
  `text-${a}`, `bg-${a}`, `bg-hover-${a}`, `bg-active-${a}`, `bg-filled-${a}`, `bg-filled-hover-${a}`,
  `bg-filled-active-${a}`, `text-filled-${a}`, `border-${a}`, `focus-${a}`,
];
const ROLE_TOKENS = ['surface', 'surface-raised', 'surface-overlay', 'ink', 'ink-secondary', 'ink-tertiary', 'ink-placeholder', 'line', 'line-strong', 'selected', 'on-selected'];
const CHART = Array.from({ length: 8 }, (_, i) => `chart-${i + 1}`);
const ALL = [...new Set(['light', 'dark'].flatMap((s) => Object.keys(tokens[s as Scheme].color)))].filter((k) => !k.startsWith('$'));
const OTHER = ALL.filter((k) => !APPEARANCES.flatMap(ROLES).includes(k) && !ROLE_TOKENS.includes(k) && !CHART.includes(k));

// A repository root with an app/docs/data tree, as the renderer and the search index expect
const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'docs-reference-')));
after(() => rmSync(root, { recursive: true, force: true }));
const fence = (name: string) => ['```reference', name, '```'];
const write = (file: string, lines: string[]) => {
  const abs = path.join(docsDataDir(root), file);
  mkdirSync(path.dirname(abs), { recursive: true });
  writeFileSync(abs, lines.join('\n'));
};
write('foundations/design-tokens.md', [
  'The tokens.',
  '',
  '## Palette', '', ...fence('color-palette'), '',
  '## Roles', '', ...fence('color-roles'), '',
  '## Appearances', '', ...fence('color-appearances'), '',
  '## Chart', '', ...fence('color-chart'), '',
  '## Other', '', ...fence('color-other'), '',
  '## Type', '', ...fence('type-specimen'), '',
  '## After', '', 'The end.', '',
]);
write('foundations/broken.md', ['## Broken', '', ...fence('color-nope'), '']);

const section: DocSectionMeta = { name: 'Foundations', slug: 'foundations', description: 'Test section.', pages: [] };
const page: DocPageMeta = { slug: 'design-tokens', name: 'Design Tokens', description: 'Tokens page.', mdPath: 'design-tokens.md' };
const broken: DocPageMeta = { slug: 'broken', name: 'Broken', description: 'Broken page.', mdPath: 'broken.md' };

const md = renderPageMarkdown(root, section, page);

/** The text of one `## heading` section, up to the next `## ` heading */
function sectionOf(text: string, heading: string): string {
  const start = text.indexOf(`\n## ${heading}\n`);
  assert.notEqual(start, -1, `no "## ${heading}" section`);
  const end = text.indexOf('\n## ', start + 1);
  return text.slice(start, end === -1 ? undefined : end);
}

/** The lines of the Markdown tables in a text */
const tableRows = (text: string) => text.split('\n').filter((line) => /^\s*\|.*\|\s*$/.test(line));
/** The table rows that name a token, `--color-line` not matching `--color-line-strong` */
const rowsOf = (text: string, name: string) => tableRows(text).filter((line) => new RegExp(`--color-${name}(?![\\w-])`).test(line));

/** A token's row shows its hex in both schemes, or says the light scheme leaves it at the page */
function assertTokenRow(text: string, name: string, where: string) {
  const rows = rowsOf(text, name);
  assert.ok(rows.length > 0, `${where}: no table row for --color-${name}`);
  const row = rows.join('\n').toLowerCase();
  for (const scheme of ['light', 'dark'] as const) {
    const hex = hexOf(scheme, name);
    if (hex) assert.ok(row.includes(hex), `${where}: the row of --color-${name} does not give its ${scheme} hex ${hex}\n${rows.join('\n')}`);
    else assert.match(row, /same as the page/, `${where}: the row of --color-${name} does not say the ${scheme} scheme leaves it at the page`);
  }
}

const rgb = (hex: string) => oklchToRgb(parseColor(hex)!.oklch);
const ratioOf = (fg: string, bg: string) => contrastRatio(rgb(fg), rgb(bg));

/** The row prints this contrast: close to it, and never on the passing side of 4.5:1 or 3:1 when it is not */
function assertPrintsRatio(row: string, expected: number, what: string) {
  const printed = [...row.matchAll(/(\d+(?:\.\d+)?)\s*:\s*1\b/g)].map((m) => Number(m[1]));
  const honest = (p: number) => Math.abs(p - expected) <= 0.1 && !(p >= 4.5 && expected < 4.5) && !(p >= 3 && expected < 3);
  assert.ok(printed.some(honest), `${what}: expected ${expected.toFixed(2)}:1, the row prints ${printed.map((p) => `${p}:1`).join(', ') || 'no ratio'}\n${row}`);
}

test('the .md route prints no reference fence: each block becomes its data as Markdown tables', () => {
  assert.doesNotMatch(md, /```reference/);
  for (const heading of ['Palette', 'Roles', 'Appearances', 'Chart', 'Other', 'Type']) {
    assert.ok(tableRows(sectionOf(md, heading)).length > 2, `the ${heading} block prints no table`);
  }
  assert.match(sectionOf(md, 'After'), /The end\./, 'the text after the blocks is kept');
});

test('color-palette: every appearance with the light and dark hex of each of its ten roles', () => {
  const block = sectionOf(md, 'Palette');
  for (const appearance of APPEARANCES) {
    const rows = tableRows(block).filter((line) => new RegExp(`\\b${appearance}\\b`, 'i').test(line)).join('\n').toLowerCase();
    assert.ok(rows, `no row for ${appearance}`);
    for (const name of ROLES(appearance)) {
      for (const scheme of ['light', 'dark'] as const) {
        assert.ok(rows.includes(hexOf(scheme, name)!), `${appearance}: --color-${name} in ${scheme} (${hexOf(scheme, name)}) is not printed`);
      }
    }
  }
});

test('color-roles: each role token with its hex in both schemes and what uses it', () => {
  const block = sectionOf(md, 'Roles');
  for (const name of ROLE_TOKENS) {
    assertTokenRow(block, name, 'roles');
    // The row says more than the token and two colors: what the token is for
    const words = rowsOf(block, name)[0].replace(/`[^`]*`|#[0-9a-f]{6,8}|\d+(\.\d+)?:1|\|/gi, ' ').trim();
    assert.match(words, /[a-z]{3,}/i, `the row of --color-${name} does not say what uses it`);
  }
});

test('color-chart: chart-1 to chart-8 with their hex in both schemes', () => {
  for (const name of CHART) assertTokenRow(sectionOf(md, 'Chart'), name, 'chart');
});

test('color-other: every other color token, and the raised background is the page in light', () => {
  const block = sectionOf(md, 'Other');
  assert.ok(OTHER.includes('bg-raised'));
  // tokens.json names the light raised background as the page's own color
  assert.equal(hexOf('light', 'bg-raised'), hexOf('light', 'bg-primary'));
  for (const name of OTHER) assertTokenRow(block, name, 'other');
});

test('color-appearances: the tables of all eight appearances, without a page script to pick one', () => {
  const block = sectionOf(md, 'Appearances');
  for (const appearance of APPEARANCES) {
    for (const name of ROLES(appearance)) assertTokenRow(block, name, `appearance ${appearance}`);
  }
});

test('color-appearances: a text token prints its contrast on the page and on its own tint, text on filled on its fill', () => {
  const block = sectionOf(md, 'Appearances');
  for (const appearance of APPEARANCES) {
    const text = rowsOf(block, `text-${appearance}`).join('\n');
    const onFill = rowsOf(block, `text-filled-${appearance}`).join('\n');
    for (const scheme of ['light', 'dark'] as const) {
      const ink = hexOf(scheme, `text-${appearance}`)!;
      assertPrintsRatio(text, ratioOf(ink, hexOf(scheme, 'bg-primary')!), `--color-text-${appearance} on the ${scheme} page`);
      assertPrintsRatio(text, ratioOf(ink, hexOf(scheme, `bg-${appearance}`)!), `--color-text-${appearance} on its ${scheme} tint`);
      assertPrintsRatio(onFill, ratioOf(hexOf(scheme, `text-filled-${appearance}`)!, hexOf(scheme, `bg-filled-${appearance}`)!), `--color-text-filled-${appearance} on its ${scheme} fill`);
    }
  }
});

test('type-specimen: every component and size with its font size and line height at desktop, tablet and phone', async () => {
  // Loaded here, so the color tests above run, and fail on what they print, before the type data exists
  const { TYPE_SCALE } = await import('../../reference/typeScale');
  const rows = tableRows(sectionOf(md, 'Type'));
  for (const style of TYPE_SCALE) {
    const use = `${style.component} ${style.size}`;
    // "Title lg" must not be found inside "SectionTitle lg"
    const row = rows.find((line) => new RegExp(`(?<![\\w])${use}\\b`).test(line));
    assert.ok(row, `no row names ${use}`);
    // The numbers of this use: a row that lists several uses gives each one's own where they differ
    const numbers = [...row.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
    for (const width of ['desktop', 'tablet', 'phone'] as const) {
      for (const key of ['fontSize', 'lineHeight'] as const) {
        const value = style[width][key];
        assert.ok(numbers.some((n) => Math.abs(n - value) <= 0.5), `${use}: the ${width} ${key} ${value}px is not in its row\n${row}`);
      }
    }
  }
});

test('an unknown block name fails loudly, naming the name, instead of printing an empty table', () => {
  assert.throws(() => renderPageMarkdown(root, section, broken), /color-nope/);
});

test('real pages: every reference fence in the docs names a block, and none reaches the .md route as a fence', () => {
  for (const s of docsSectionsMeta) {
    for (const p of s.pages) {
      const source = readPageMarkdown(repoRoot, s, p) ?? '';
      const rendered = renderPageMarkdown(repoRoot, s, p);
      if (/^\s*```reference\b/m.test(source)) assert.doesNotMatch(rendered, /```reference/, `${s.slug}/${p.slug}`);
    }
  }
});

test('the examples build and the fence pairing leave a reference fence alone', () => {
  const body = ['```tsx demo', '<Button>Before</Button>', '```', '', ...fence('color-palette'), '', '```tsx demo', '<Button>After</Button>', '```', ''].join('\n');
  const fromPage = extractFences(body).fences.map((f) => [f.id, f.kind, f.body]);
  const fromBuild = extractBuildFences(body).fences.map((f) => [f.id, f.kind, f.body]);
  assert.deepEqual(fromPage, [['0', 'demo', '<Button>Before</Button>'], ['1', 'demo', '<Button>After</Button>']]);
  assert.deepEqual(fromBuild, fromPage);
});

test('search indexes the values a block shows, under the heading it sits in', () => {
  const index = buildSearchIndex(root);
  // An entry keeps a block's text in `reference`, apart from the prose of its section in `text`; search reads both
  const entry = (id: string) => {
    const found = index.entries.find((e) => e.url === `/docs/foundations/design-tokens#${id}`);
    return found && `${found.text} ${found.reference ?? ''}`;
  };
  const chart = entry('chart');
  assert.ok(chart, 'no search entry for the Chart heading');
  for (const name of CHART) {
    for (const scheme of ['light', 'dark'] as const) {
      assert.ok(chart.toLowerCase().includes(hexOf(scheme, name)!), `search does not find --color-${name} in ${scheme} (${hexOf(scheme, name)})`);
    }
    assert.match(chart, new RegExp(`--color-${name}(?![\\w-])`), `search does not find the name --color-${name}`);
  }
  assert.match(entry('type') ?? '', /\bSectionTitle lg\b/, 'search does not find the type specimen\'s uses');
});
