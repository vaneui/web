// The type data of the visual token reference (lib/reference/typeScale.ts) against the installed
// @vaneui/ui, in a real Chromium: every component and size of TYPE_SCALE is rendered with the
// library's own stylesheet at desktop, tablet and phone widths, and its font size, line height,
// weight and letter spacing must be the ones the module gives, so the specimen and the .md route
// cannot drift from the library when it changes a size. The control and panel scales are checked
// the same way (a Button; a Title and a Text inside a Card). Needs Chromium (./chromium.mjs):
// skipped without one, except in CI.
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

/** The type module, loaded through tsx once Chromium is there (a missing module fails the test, not the file) */
async function typeScale() {
  const { tsImport } = await import('tsx/esm/api');
  const mod = await tsImport(path.join(here, '../../lib/reference/typeScale.ts'), import.meta.url);
  // A CommonJS build of the module (the site has no "type": "module") comes as the default export
  return mod.TYPE_SCALE ? mod : mod.default;
}

/** Widths of each tier: tablet is below 1024px, phone below 768px; both ends of each */
const WIDTHS = [[1280, 'desktop'], [1024, 'desktop'], [1023, 'tablet'], [768, 'tablet'], [767, 'phone'], [320, 'phone']];
/** The module may round a line height to one decimal (24.9 for 24.89px) */
const ROUNDING = 0.06;

let browser;
let unavailable = '';
before(async () => {
  ({ browser, unavailable } = await launchChromium());
});
after(async () => {
  await browser?.close();
});

/** Renders `markup` with the library's stylesheet at each width and reads the elements marked data-probe */
async function measure(markup, widths) {
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>${CSS}</style></head><body>${markup}</body></html>`);
  const out = new Map();
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const read = await page.$$eval('[data-probe]', (els) => els.map((el) => {
      const s = getComputedStyle(el);
      return {
        probe: el.dataset.probe,
        fontSize: parseFloat(s.fontSize),
        lineHeight: parseFloat(s.lineHeight),
        weight: Number(s.fontWeight),
        letterSpacing: s.letterSpacing === 'normal' ? 0 : parseFloat(s.letterSpacing),
        height: el.getBoundingClientRect().height,
      };
    }));
    for (const r of read) out.set(`${r.probe}@${width}`, r);
  }
  await page.close();
  return out;
}

const close = (got, want, eps, what) => assert.ok(Math.abs(got - want) <= eps, `${what}: the library renders ${got}, the module says ${want}`);

test('TYPE_SCALE is what the library renders, at desktop, tablet and phone', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { TYPE_SCALE } = await typeScale();
  assert.equal(TYPE_SCALE.length, 20);
  const markup = TYPE_SCALE.map((s) => renderToStaticMarkup(createElement(ui[s.component], { [s.size]: true, 'data-probe': `${s.component} ${s.size}` }, 'Sample'))).join('');
  const read = await measure(markup, WIDTHS.map(([w]) => w));
  for (const style of TYPE_SCALE) {
    const name = `${style.component} ${style.size}`;
    for (const [width, tier] of WIDTHS) {
      const r = read.get(`${name}@${width}`);
      assert.ok(r, `${name} did not render`);
      close(r.fontSize, style[tier].fontSize, 0.01, `${name} at ${width}px (${tier}) font size`);
      close(r.lineHeight, style[tier].lineHeight, ROUNDING, `${name} at ${width}px (${tier}) line height`);
      assert.equal(r.weight, style.weight, `${name} weight`);
      close(r.letterSpacing, style.letterSpacing * r.fontSize, 0.01, `${name} at ${width}px letter spacing (px)`);
    }
  }
});

test('typeSteps groups what the library renders alike on a desktop', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { TYPE_SCALE, typeSteps } = await typeScale();
  const markup = TYPE_SCALE.map((s) => renderToStaticMarkup(createElement(ui[s.component], { [s.size]: true, 'data-probe': `${s.component} ${s.size}` }, 'Sample'))).join('');
  const read = await measure(markup, [1280]);
  for (const step of typeSteps()) {
    for (const use of step.uses) {
      const name = typeof use === 'string' ? use : `${use.component} ${use.size}`;
      const r = read.get(`${name}@1280`);
      close(r.fontSize, step.desktop.fontSize, 0.01, `${name} in the ${step.desktop.fontSize}px step`);
      close(r.lineHeight, step.desktop.lineHeight, ROUNDING, `${name} in the ${step.desktop.fontSize}px step, line height`);
    }
  }
});

test('CONTROL_SCALE is the text size and height of a Button at each size', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { CONTROL_SCALE } = await typeScale();
  const markup = CONTROL_SCALE.map((c) => `<div>${renderToStaticMarkup(createElement(ui.Button, { [c.size]: true, 'data-probe': `Button ${c.size}` }, 'Save'))}</div>`).join('');
  const read = await measure(markup, [1280, 375]);
  for (const control of CONTROL_SCALE) {
    for (const width of [1280, 375]) {
      const r = read.get(`Button ${control.size}@${width}`);
      close(r.fontSize, control.fontSize, 0.01, `Button ${control.size} at ${width}px font size`);
      close(r.height, control.height, 0.5, `Button ${control.size} at ${width}px height`);
    }
  }
});

test('PANEL_SCALE is what a Title and a Text render inside a Card, at every width', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { PANEL_SCALE } = await typeScale();
  const markup = PANEL_SCALE.map((p) => renderToStaticMarkup(createElement(ui.Card, null,
    createElement(ui[p.component], { [p.size]: true, 'data-probe': `${p.component} ${p.size}` }, 'Sample')))).join('');
  const read = await measure(markup, [1280, 1000, 375]);
  for (const entry of PANEL_SCALE) {
    for (const width of [1280, 1000, 375]) {
      const r = read.get(`${entry.component} ${entry.size}@${width}`);
      close(r.fontSize, entry.fontSize, 0.01, `${entry.component} ${entry.size} in a Card at ${width}px font size`);
      close(r.lineHeight, entry.lineHeight, ROUNDING, `${entry.component} ${entry.size} in a Card at ${width}px line height`);
    }
  }
});
