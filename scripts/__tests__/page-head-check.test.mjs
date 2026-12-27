// The site audit's checks of a component page that the reader meets first, in a real Chromium on
// small pages served here, so they run before the site has the fixes (scripts/audit-site.mjs):
// - the page head says "Since <version>", the `since` of the page's frontmatter (sinceIssues),
// - on a phone a props table shows Prop, Default and Description without scrolling sideways, or
//   says that more columns follow (propsTableIssues),
// - an anatomy picture names each part of its component as text a screen reader reads, in a figure
//   with a caption or a list, at 4.5:1 and inside a 320px screen (anatomyIssues),
// - the chip of a line drawn on a fill (--color-divider-filled) shows a line, not a square of the
//   fill (auditLineChips).
// A page that does each as a reader needs passes; each way it can go wrong is reported. The pages
// share only the hooks the checks read (`data-anatomy`, `data-scroll-cue`, `data-token`,
// `data-scheme`) and the library's stylesheet. Needs Chromium (./chromium.mjs): skipped without one,
// except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import {
  ANATOMY_PARTS, anatomyIssues, auditLineChips, propsTableIssues, readAnatomy, readPageHead, readPropsTables, sinceIssues,
} from '../audit-site.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

const require = createRequire(import.meta.url);
const CSS = fs.readFileSync(require.resolve('@vaneui/ui/css'), 'utf8');

/* ---------- the page head ---------- */

const head = (wrong) => {
  let since = '<span class="meta">Since 1.2.0</span>';
  if (wrong.has('no-since')) since = '';
  if (wrong.has('sr-since')) since = '<span class="sr-only">Since 1.2.0</span>';
  if (wrong.has('other-since')) since = '<span class="meta">Since 1.1.0</span>';
  // A "Since" below the drawing is not in the head
  const late = wrong.has('late-since') ? '<p>Since 1.2.0</p>' : '';
  return `<main><div class="head"><p>Basic components</p><h1>Badge</h1><p>A short status label.</p>${wrong.has('late-since') ? '' : since}</div>
<figure data-blueprint="badge"><div style="height:120px;background:#f4f4f4"></div><figcaption>Badge sm</figcaption></figure>${late}<h2>Usage</h2><p>Text.</p></main>`;
};

/* ---------- props tables ---------- */

const ROWS = [
  ['sm', 'size', 'true', 'Small: the default size of a Badge, 12px text on a 20px line'],
  ['filled', 'variant', 'false', 'A filled background in the appearance color, with its text color on it'],
  ['pill', 'shape', 'true', 'Fully rounded ends, whatever the size'],
];
/**
 * A props table as the site draws it: four columns in a labelled region that scrolls sideways.
 * `scroll`: as today, every cell on one line, so Default and Description run past a phone's screen.
 * `wrap`: Category last and the cells allowed to wrap, so the first three fit. `stack`: each row a
 * block of its cells below 768px. `cue`: as today, with a visible line that says more columns follow.
 * `hidden-cue`: that line for screen readers only.
 */
function propsTable(layout) {
  const order = layout === 'wrap' ? [0, 2, 3, 1] : [0, 1, 2, 3];
  const heads = ['Prop', 'Category', 'Default', 'Description'];
  const nowrap = layout === 'scroll' || layout === 'cue' || layout === 'hidden-cue';
  const cell = (tag, text) => `<${tag} style="padding:8px;text-align:start;${nowrap ? 'white-space:nowrap' : ''}">${text}</${tag}>`;
  const cue = layout === 'cue' ? '<p data-scroll-cue>Scroll sideways for the default and description</p>'
    : layout === 'hidden-cue' ? '<p data-scroll-cue class="sr-only">Scroll sideways for more columns</p>' : '';
  return `<main><h1>Badge</h1><h2 id="badge-props">Badge Props</h2>${cue}
<div role="region" tabindex="0" aria-label="Badge Props" style="overflow-x:auto" class="${layout === 'stack' ? 'stack' : ''}">
<table style="border-collapse:collapse;${layout === 'wrap' ? 'width:100%;table-layout:fixed' : ''}"><thead><tr>${order.map((i) => cell('th', heads[i])).join('')}</tr></thead>
<tbody>${ROWS.map((row) => `<tr>${order.map((i) => cell('td', row[i])).join('')}</tr>`).join('')}</tbody></table></div></main>`;
}

/* ---------- anatomy ---------- */

/** A picture of a Card's parts: boxes, each with its name, under a figure caption */
function anatomy(wrong) {
  const parts = ANATOMY_PARTS.card;
  const label = (name) => {
    if (wrong.has('hidden') && name === 'CardFooter') return `<span aria-hidden="true">${name}</span>`;
    if (wrong.has('faint') && name === 'CardBody') return `<span style="color:#c8c8c8">${name}</span>`;
    if (wrong.has('missing') && name === 'CardFooter') return '<span>Footer area</span>';
    return `<span>${name}</span>`;
  };
  const width = wrong.has('wide') ? 'width:480px' : 'max-width:100%';
  const box = (name) => `<div style="border:1px dashed #555;padding:8px;margin:4px 0;font:13px/20px monospace;color:#222">${label(name)}</div>`;
  const caption = wrong.has('no-caption') ? '' : '<figcaption>The parts of a Card: a header, a body and a footer.</figcaption>';
  const tag = wrong.has('no-caption') ? 'div' : 'figure';
  return `<main><h1>Card</h1><h2>Anatomy</h2><${tag} data-anatomy="${wrong.has('unknown') ? 'cards' : 'card'}" style="margin:0;${width};box-sizing:border-box;padding:8px;background:#fff;border:1px solid #ccc">
<div style="border:1px solid #888;padding:8px">${parts.map(box).join('')}</div>${caption}</${tag}></main>`;
}

/* ---------- a line on a fill ---------- */

/** The chip of --color-divider-filled in each scheme: a line across the accent fill, or, as today, the fill framed by the line color */
function lineChips(wrong) {
  const chip = (scheme) => {
    const style = wrong.has('square')
      ? 'background:var(--color-bg-filled-accent);box-shadow:inset 0 0 0 2px var(--color-divider-filled)'
      : 'background:linear-gradient(var(--color-divider-filled), var(--color-divider-filled)) center / 100% 2px no-repeat, var(--color-bg-filled-accent)';
    return `<span data-theme="${scheme}" style="display:inline-block;padding:4px;background:var(--color-bg-primary)"><span data-token="--color-divider-filled" data-scheme="${scheme}" style="display:block;width:32px;height:32px;border-radius:6px;${style}"></span></span>`;
  };
  return `<main><h1>Tokens</h1><section data-reference="color-other">${chip('light')}${chip('dark')}</section></main>`;
}

const pageHtml = (body) => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page head check</title><link rel="icon" href="data:,">
<style>${CSS}</style>
<style>
  body { margin: 0; padding: 16px; font: 14px/20px sans-serif; background: #fff; color: #111; }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
  .meta { display: inline-block; color: #555; }
  @media (max-width: 767px) {
    .stack table, .stack tbody, .stack tr, .stack td { display: block; width: auto; }
    .stack thead { display: none; }
  }
</style>
</head>
<body>${body}</body>
</html>`;

let server;
let base;
let browser;
let unavailable = '';

before(async () => {
  server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const wrong = new Set((url.searchParams.get('wrong') ?? '').split(',').filter(Boolean));
    const pages = {
      '/head': () => head(wrong),
      '/props': () => propsTable(url.searchParams.get('layout') ?? 'scroll'),
      '/anatomy': () => anatomy(wrong),
      '/chips': () => lineChips(wrong),
    };
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(pageHtml((pages[url.pathname] ?? (() => '<main><h1>Other</h1></main>'))()));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  ({ browser, unavailable } = await launchChromium());
});

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

/** Opens a fixture page at a width, runs `read` on it and returns what it gives */
async function at(path, width, read) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  try {
    return await read(page);
  } finally {
    await context.close();
  }
}

const reports = (issues, ...patterns) => {
  for (const pattern of patterns) assert.ok(issues.some((issue) => pattern.test(issue)), `nothing matches ${pattern}:\n${issues.join('\n') || '(no issues)'}`);
};

/* ---------- tests ---------- */

test('since: a head that shows "Since" and the frontmatter version passes; missing, unseen, wrong or late is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = async (wrong, width = 1280) => sinceIssues(await at(`/head?wrong=${wrong}`, width, (page) => page.evaluate(readPageHead)), '1.2.0');
  assert.deepEqual(await issues(''), []);
  assert.deepEqual(await issues('', 320), []);
  reports(await issues('no-since'), /the page head does not say "Since 1\.2\.0", the version of @vaneui\/ui its frontmatter gives/);
  reports(await issues('sr-since'), /the page head says "Since 1\.2\.0" only to screen readers/);
  reports(await issues('other-since'), /the page head says "Since 1\.1\.0", its frontmatter gives 1\.2\.0/);
  reports(await issues('late-since'), /the page head does not say "Since 1\.2\.0"/);
  // A page whose frontmatter gives no version has nothing to show
  assert.deepEqual(sinceIssues({ title: true, shown: '', unseen: '' }, null), []);
});

test('props tables on a phone: the three columns a reader needs in view, or a cue, pass; today\'s one-line table is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  for (const width of [375, 320]) {
    const issues = async (layout) => propsTableIssues(await at(`/props?layout=${layout}`, width, (page) => page.evaluate(readPropsTables)));
    reports(await issues('scroll'), new RegExp(`the props table "Badge Props" shows (Default, Description|Description) past the screen's edge, and nothing says more columns follow`));
    reports(await issues('hidden-cue'), /nothing says more columns follow/);
    assert.deepEqual(await issues('wrap'), [], `${width}px: Category last, cells that wrap`);
    assert.deepEqual(await issues('stack'), [], `${width}px: rows stacked below 768px`);
    assert.deepEqual(await issues('cue'), [], `${width}px: a visible cue`);
  }
  // At a desktop width the one-line table fits
  assert.deepEqual(propsTableIssues(await at('/props?layout=scroll', 1280, (page) => page.evaluate(readPropsTables))), []);
});

test('anatomy: a picture that names each part, read and seen, inside 320px, passes; each way it can fail is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = async (wrong, width = 320, expected = ['card']) => anatomyIssues(await at(`/anatomy?wrong=${wrong}`, width, (page) => page.evaluate(readAnatomy, ANATOMY_PARTS)), expected);
  assert.deepEqual(await issues(''), []);
  assert.deepEqual(await issues('', 1280), []);
  reports(await issues('missing'), /anatomy card: does not name CardFooter/);
  reports(await issues('hidden'), /anatomy card: names CardFooter only where a screen reader does not read it/);
  reports(await issues('faint'), /anatomy card: the label CardBody has a contrast of 1\.\d+:1, under 4\.5:1/);
  reports(await issues('wide'), /anatomy card: runs past the screen's edge by \d+px/);
  reports(await issues('no-caption'), /anatomy card: is neither a figure with a caption nor a list of its parts/);
  reports(await issues('unknown'), /anatomy cards: no such anatomy/, /anatomy card: the page does not show it/);
  reports(anatomyIssues([], ['card']), /anatomy card: the page does not show it/);
  reports(anatomyIssues([], ['cards']), /"cards", which is no anatomy/);
});

test('a line on a fill: a chip that draws the line across the fill passes, the fill framed by the line is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await at('/chips', 1280, (page) => auditLineChips(page)), []);
  const square = await at('/chips?wrong=square', 1280, (page) => auditLineChips(page));
  reports(square,
    /chip --color-divider-filled \(light\): draws its color only along the chip's edge, so it reads as a square of the fill, not a line on a fill/,
    /chip --color-divider-filled \(dark\): draws its color only along the chip's edge/,
  );
});
