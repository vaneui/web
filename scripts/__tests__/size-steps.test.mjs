// The size data of stage 2 of the visual token reference (lib/reference/tokens.ts) against the
// installed @vaneui/ui, in a real Chromium: the steps by size (gap and padding of each component the
// spacing-scale block draws, which tokens.json does not hold) and the control heights are rendered
// with the library's own stylesheet at desktop, tablet and phone widths, and each must be what the
// module gives, so the block and the .md route cannot drift from the library. Needs Chromium
// (./chromium.mjs): skipped without one, except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as ui from '@vaneui/ui';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const CSS = fs.readFileSync(require.resolve('@vaneui/ui/css'), 'utf8');
const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];
/** Widths of each tier: tablet is below 1024px, phone below 768px; both ends of each */
const WIDTHS = [[1280, 'desktop'], [1024, 'desktop'], [1023, 'tablet'], [768, 'tablet'], [767, 'phone'], [320, 'phone']];

/** The tokens module, loaded through tsx (a missing module fails the test, not the file) */
async function tokensModule() {
  const { tsImport } = await import('tsx/esm/api');
  const mod = await tsImport(path.join(here, '../../lib/reference/tokens.ts'), import.meta.url);
  return mod.SIZE_STEPS ? mod : mod.default;
}

let browser;
let unavailable = '';
before(async () => {
  ({ browser, unavailable } = await launchChromium());
});
after(async () => {
  await browser?.close();
});

/** Renders `markup` with the library's stylesheet at each width and reads the elements marked data-probe */
async function measure(markup) {
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>${CSS}</style></head><body style="margin:0;padding:8px">${markup}</body></html>`);
  const out = new Map();
  for (const [width, tier] of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    const read = await page.$$eval('[data-probe]', (els) => els.map((el) => {
      const s = getComputedStyle(el);
      const column = /column/.test(s.flexDirection) && /flex/.test(s.display);
      return {
        probe: el.dataset.probe,
        gap: parseFloat(column ? s.rowGap : s.columnGap) || 0,
        paddingBlock: parseFloat(s.paddingBlockStart) || 0,
        paddingInline: parseFloat(s.paddingInlineStart) || 0,
        height: el.getBoundingClientRect().height,
      };
    }));
    out.set(width, { tier, read: new Map(read.map((r) => [r.probe, r])) });
  }
  await page.close();
  return out;
}

const child = (text) => createElement('span', null, text);

test('SIZE_STEPS: each component the steps by size name renders the gap or padding the module gives, at every size and width', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { SIZE_STEPS } = await tokensModule();
  assert.ok(SIZE_STEPS?.length, 'lib/reference/tokens.ts exports SIZE_STEPS');
  const probes = [];
  for (const [i, row] of SIZE_STEPS.entries()) {
    // Modal and Popup render in a portal; their curve is a Card's and an Alert's
    for (const component of row.components.filter((c) => ui[c] && !['Modal', 'Popup'].includes(c))) {
      for (const size of SIZES) {
        const probe = `${i} ${component} ${size}`;
        const inner = component === 'Button' ? [createElement('svg', { key: 'i', width: 10, height: 10 }), 'Save'] : [child('A'), child('B')];
        probes.push({ probe, row, size, component, markup: renderToStaticMarkup(createElement(ui[component], { [size]: true, 'data-probe': probe }, ...inner)) });
      }
    }
  }
  assert.ok(probes.length >= SIZE_STEPS.length * SIZES.length, 'every row names a component that renders in place');
  const measured = await measure(probes.map((p) => `<div style="margin:4px 0">${p.markup}</div>`).join(''));
  const wrong = [];
  for (const { probe, row, size, component } of probes) {
    for (const [width, { tier, read }] of measured) {
      const r = read.get(probe);
      assert.ok(r, `${probe} rendered`);
      const want = row.values[size][tier];
      const got = /gap/.test(row.measure) ? r.gap : /inline/.test(row.measure) ? r.paddingInline : r.paddingBlock;
      if (Math.abs(got - want) > 0.5) wrong.push(`${row.what}: ${component} ${size} at ${width}px renders ${got}px, the module says ${want}px for ${tier}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('CONTROL_HEIGHTS: a Button, an Input and a Select at each size are as tall as the module and tokens.json say, at every width', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { CONTROL_HEIGHTS } = await tokensModule();
  assert.ok(CONTROL_HEIGHTS?.length === 5, 'lib/reference/tokens.ts exports CONTROL_HEIGHTS for xs to xl');
  const markup = CONTROL_HEIGHTS.map(({ size }) => [
    renderToStaticMarkup(createElement(ui.Button, { [size]: true, 'data-probe': `Button ${size}` }, 'Save')),
    renderToStaticMarkup(createElement(ui.Input, { [size]: true, 'data-probe': `Input ${size}`, 'aria-label': 'Name' })),
    renderToStaticMarkup(createElement(ui.Select, { [size]: true, 'data-probe': `Select ${size}`, 'aria-label': 'Plan' }, createElement('option', null, 'Pro'))),
  ].map((m) => `<div style="margin:4px 0">${m}</div>`).join('')).join('');
  const measured = await measure(markup);
  const wrong = [];
  for (const { size, px } of CONTROL_HEIGHTS) {
    for (const component of ['Button', 'Input', 'Select']) {
      for (const [width, { read }] of measured) {
        const got = read.get(`${component} ${size}`)?.height;
        if (Math.abs(got - px) > 0.5) wrong.push(`${component} ${size} at ${width}px is ${got}px tall, the module says ${px}px`);
      }
    }
  }
  assert.deepEqual(wrong, []);
});
