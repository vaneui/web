// The chart palette block as the audit checks it, against the colors of the installed charts stylesheet. Needs Chromium.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import { CHART_PALETTE, CHART_PALETTE_NAMES, auditReference } from '../audit-site.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

/** One chip: a fill in the color as the stylesheet writes it, with an edge so it shows on any page */
const chip = (token, scheme, color) => `<span data-token="${token}" data-scheme="${scheme}" style="display:inline-block;width:24px;height:24px;border-radius:6px;background:${color};box-shadow:inset 0 0 0 1px rgb(128 128 128 / 0.5)"></span>`;

function row(token, wrong) {
  let { light, dark } = CHART_PALETTE[token];
  let paintLight = light;
  let paintDark = dark;
  // A hand copy that drifted from the package: the blue of an older palette
  if (wrong.has('drift') && token === '--chart-1') paintDark = '#3b82f6';
  if (wrong.has('chip') && token === '--chart-2') paintLight = CHART_PALETTE['--chart-3'].light;
  if (wrong.has('value') && token === '--chart-success') light = dark;
  const darkChip = wrong.has('no-dark') && token === '--chart-muted' ? '' : chip(token, 'dark', paintDark);
  return `<div data-token-row="${token}" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:4px 0">
<code style="overflow-wrap:anywhere">${token}</code>
<span style="display:inline-flex;gap:4px;align-items:center">${chip(token, 'light', paintLight)}${light}</span>
<span style="display:inline-flex;gap:4px;align-items:center">${darkChip}${dark}</span>
</div>`;
}

/** The same row for a --color-chart-* copy, which the chart palette must not show */
const copyRow = () => `<div data-token-row="--color-chart-1" style="display:flex;gap:8px"><code>--color-chart-1</code>${chip('--color-chart-1', 'light', 'var(--color-chart-1)')}</div>`;

const block = (wrong) => {
  const names = CHART_PALETTE_NAMES.filter((t) => !(wrong.has('missing') && t === '--chart-muted'));
  return `<section data-reference="chart-palette">${names.map((t) => row(t, wrong)).join('')}${wrong.has('copies') ? copyRow() : ''}</section>`;
};

const pageHtml = (body) => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Chart palette check</title><link rel="icon" href="data:,">
<style>body { margin: 0; padding: 16px; font: 14px/20px sans-serif; background: #fff; color: #111; }</style>
</head>
<body><main>${body}</main></body>
</html>`;

/** The installed charts stylesheet, which the truth page loads so the browser says what a chart paints */
const CHARTS_CSS = fs.readFileSync(createRequire(import.meta.url).resolve('@vaneui/charts/css'), 'utf8');

/** A chart root in each scheme, with one probe per token painted in it, as a chart on the site paints it */
const truthHtml = () => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Chart colors</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/charts.css"></head>
<body>${['light', 'dark'].map((scheme) => `<div data-theme="${scheme}" style="color-scheme:${scheme}"><div class="vane-chart">${CHART_PALETTE_NAMES.map((t) => `<span data-probe="${t}" data-scheme="${scheme}" style="color:var(${t})">x</span>`).join('')}</div></div>`).join('')}</body>
</html>`;

let server;
let base;
let browser;
let unavailable = '';
/** The color each token paints in each scheme, as the browser draws it: `--chart-2 light` to a hex */
const painted = new Map();

before(async () => {
  server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const wrong = new Set((url.searchParams.get('wrong') ?? '').split(',').filter(Boolean));
    if (url.pathname === '/charts.css') {
      res.writeHead(200, { 'content-type': 'text/css; charset=utf-8' });
      res.end(CHARTS_CSS);
      return;
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    if (url.pathname === '/truth') res.end(truthHtml());
    else res.end(pageHtml(url.pathname === '/palette' ? block(wrong) : '<p>Another page.</p>'));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  ({ browser, unavailable } = await launchChromium());
  if (unavailable) return;
  const page = await browser.newPage();
  await page.goto(`${base}/truth`, { waitUntil: 'load' });
  const probes = await page.evaluate(() => [...document.querySelectorAll('[data-probe]')].map((el) => ({
    key: `${el.getAttribute('data-probe')} ${el.getAttribute('data-scheme')}`,
    color: getComputedStyle(el).color,
  })));
  for (const { key, color } of probes) painted.set(key, await hexIn(page, color));
  await page.close();
});

/** The sRGB hex a canvas paints for a CSS color, so a hex and an oklch() of one color compare equal */
async function hexIn(page, color) {
  return page.evaluate((c) => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#000';
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return a === 255 ? `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}` : `transparent ${a}`;
  }, color);
}

/** The hex a token paints in a scheme; fails when the truth page did not paint it */
const paintedHex = (token, scheme) => {
  const hex = painted.get(`${token} ${scheme}`);
  assert.match(hex ?? '', /^#[0-9a-f]{6}$/, `the installed charts stylesheet paints no color for ${token} (${scheme})`);
  return hex;
};

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

async function check(path, { widths = [1280, 375], expected = ['chart-palette'] } = {}) {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  const issues = [];
  for (const [i, width] of widths.entries()) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(50);
    issues.push(...(await auditReference(page, { expected: i === 0 ? expected : [] })).map((issue) => `${width}px: ${issue}`));
  }
  await context.close();
  return issues;
}

const reports = (issues, ...patterns) => {
  for (const pattern of patterns) assert.ok(issues.some((issue) => pattern.test(issue)), `nothing matches ${pattern}:\n${issues.join('\n') || '(no issues)'}`);
};

test('the audit expects each token in the color a chart paints in light and dark, at the end of its var() chain', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const page = await browser.newPage();
  const wrong = [];
  for (const token of CHART_PALETTE_NAMES) {
    for (const scheme of ['light', 'dark']) {
      const want = paintedHex(token, scheme);
      const value = CHART_PALETTE[token]?.[scheme];
      const got = value ? await hexIn(page, value) : 'nothing';
      if (got !== want) wrong.push(`${token} (${scheme}): the audit expects ${value ?? 'nothing'} (${got}), a chart paints ${want}`);
    }
  }
  await page.close();
  assert.deepEqual(wrong, []);
});

test('a chart palette that shows every token a chart reads, in its light and dark color, passes', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await check('/palette'), []);
});

test('a page whose Markdown places chart-palette and does not show it fails', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await check('/other', { widths: [1280] }), /places chart-palette and the page does not show it/);
});

test('each way the chart palette can go wrong is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await check('/palette?wrong=missing', { widths: [1280] }), /reference chart-palette: no row for --chart-muted/);
  reports(await check('/palette?wrong=copies', { widths: [1280] }), /reference chart-palette: shows --color-chart-1, the copies of @vaneui\/ui/);
  reports(await check('/palette?wrong=drift', { widths: [1280] }), new RegExp(`chip --chart-1 \\(dark\\): shows #3b82f6\\b.*not its color ${paintedHex('--chart-1', 'dark')}\\b`));
  reports(await check('/palette?wrong=chip', { widths: [1280] }), new RegExp(`chip --chart-2 \\(light\\): shows #[0-9a-f]{6}\\b.*not its color ${paintedHex('--chart-2', 'light')}\\b`));
  const value = await check('/palette?wrong=value', { widths: [1280] });
  reports(value, /row --chart-success: does not print its light value \S/);
  // The value the row should print is the light color of --chart-success, written as the stylesheet writes it
  const named = value.map((issue) => /row --chart-success: does not print its light value (.+?)(?: \(#[0-9a-f]{6}\))?$/.exec(issue)?.[1]).find(Boolean);
  const page = await browser.newPage();
  assert.equal(await hexIn(page, named), paintedHex('--chart-success', 'light'), `${named} is not the light color of --chart-success`);
  await page.close();
  reports(await check('/palette?wrong=no-dark', { widths: [1280] }), /row --chart-muted: has no dark chip of its own token/);
});
