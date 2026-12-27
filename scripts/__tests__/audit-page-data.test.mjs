// What the site audit reads from the repository before it opens a page (scripts/audit-site.mjs): the
// chart tokens of the installed @vaneui/charts stylesheet, which the chart-palette block must show
// (CHART_PALETTE, chartPaletteFrom), the `since` of a component page's frontmatter, which its head
// must show (pageSince), and the anatomy pictures a page must show (ANATOMY_PAGES, pageAnatomy,
// anatomyFences). The checks that use them run in a browser in chart-palette-check.test.mjs and
// page-head-check.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import {
  ANATOMY_PAGES, ANATOMY_PARTS, CHART_PALETTE, CHART_PALETTE_NAMES, anatomyFences, chartPaletteFrom, pageAnatomy, pageSince,
} from '../audit-site.mjs';

const require = createRequire(import.meta.url);
const CHARTS_CSS = fs.readFileSync(require.resolve('@vaneui/charts/css'), 'utf8');

/** A color as a stylesheet writes one: a hex or a color function, never a var() or an empty string */
const COLOR = /^(#[0-9a-f]{3,8}|(oklch|oklab|rgb|rgba|hsl|hsla|lab|lch|color)\([^()]+\))$/i;

test('the audit reads the thirteen chart tokens from the installed stylesheet, a light and a dark color each', () => {
  assert.ok(CHARTS_CSS.includes('--chart-1'), 'the stylesheet read here is the charts one');
  assert.deepEqual(Object.keys(CHART_PALETTE).sort(), [...CHART_PALETTE_NAMES].sort());
  for (const [token, { light, dark }] of Object.entries(CHART_PALETTE)) {
    assert.match(light, COLOR, `${token} light`);
    assert.match(dark, COLOR, `${token} dark`);
  }
  // The series colors step for dark: not every token keeps its light color there
  assert.ok(Object.values(CHART_PALETTE).some(({ light, dark }) => light !== dark), 'no token has a dark step');
});

test('the chart token reader takes a seed\'s fallback, the second side of a light-dark() pair, and the light color where there is no pair', () => {
  const sheet = '.vane-chart{--chart-1:var(--vane-chart-c1);--chart-warning:var(--vane-chart-warning);'
    + '--vane-chart-c1:var(--vane-chart-seed-accent, #111111);--vane-chart-warning:oklch(76.9% .188 70.08)}'
    + ':where([data-theme=dark]) .vane-chart{--vane-chart-c1:var(--vane-chart-seed-accent, light-dark(#111111, #eeeeee))}';
  const read = chartPaletteFrom(sheet);
  assert.deepEqual(read['--chart-1'], { light: '#111111', dark: '#eeeeee' });
  assert.deepEqual(read['--chart-warning'], { light: 'oklch(76.9% .188 70.08)', dark: 'oklch(76.9% .188 70.08)' });
  assert.equal(read['--chart-2'], undefined, 'a token the sheet does not declare is left out');
});

test('the audit reads the since of a component page from its frontmatter, and the six anatomy pages', () => {
  assert.match(pageSince('/docs/basic-components/button') ?? '', /^\d+\.\d+\.\d+$/);
  assert.equal(pageSince('/docs/foundations/shape'), null, 'a guide gives no version');
  assert.equal(pageSince('/blocks'), null);
  assert.deepEqual([...ANATOMY_PAGES.values()].sort(), Object.keys(ANATOMY_PARTS).sort());
  for (const [path, key] of ANATOMY_PAGES) assert.ok(pageAnatomy(path).includes(key), `${path} must show the ${key} anatomy`);
  assert.deepEqual(anatomyFences('Text\n\n```anatomy\ncard\n```\n\n- item\n\n  ```anatomy\n  modal\n  ```\n'), ['card', 'modal']);
});
