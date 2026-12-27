// The chart palette block of the visual token reference (`reference` fence chart-palette), as the
// layout pass of the site audit checks it (referenceIssues in scripts/audit-site.mjs), on small
// pages served here. The block lists the tokens a chart of @vaneui/charts reads (`--chart-1` to
// `--chart-8`, `--chart-success`, `--chart-danger`, `--chart-warning`, `--chart-info`,
// `--chart-muted`), each a row with a light and a dark chip that paint the color and print its value.
// The values come from the audit (CHART_PALETTE, read from the installed @vaneui/charts stylesheet;
// its reader is tested in audit-page-data.test.mjs), so the page is held to the package, not to a copy. The
// pages share only the hooks of the reference (data-reference, data-token, data-scheme,
// data-token-row). Needs Chromium (./chromium.mjs): skipped without one, except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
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

let server;
let base;
let browser;
let unavailable = '';

before(async () => {
  server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const wrong = new Set((url.searchParams.get('wrong') ?? '').split(',').filter(Boolean));
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(pageHtml(url.pathname === '/palette' ? block(wrong) : '<p>Another page.</p>'));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  ({ browser, unavailable } = await launchChromium());
});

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
  reports(await check('/palette?wrong=drift', { widths: [1280] }), /chip --chart-1 \(dark\): shows #3b82f6\b.*not its color #2b7fff/);
  reports(await check('/palette?wrong=chip', { widths: [1280] }), /chip --chart-2 \(light\): shows #[0-9a-f]{6}\b.*not its color #ff6900/);
  reports(await check('/palette?wrong=value', { widths: [1280] }), /row --chart-success: does not print its light value oklch\(59\.6% \.145 163\.225\)/);
  reports(await check('/palette?wrong=no-dark', { widths: [1280] }), /row --chart-muted: has no dark chip of its own token/);
});
