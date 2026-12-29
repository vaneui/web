// On small pages that share only the reference's hooks with the site, so the checks cannot lean on its markup.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as ui from '@vaneui/ui';
import { auditReference, auditReferenceUnscripted, readReference } from '../audit-site.mjs';
import { appearanceChoice, tokenCopy } from '../interaction-audit.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

const require = createRequire(import.meta.url);
const CSS = fs.readFileSync(require.resolve('@vaneui/ui/css'), 'utf8');
const tokens = JSON.parse(fs.readFileSync(require.resolve('@vaneui/ui/tokens.json'), 'utf8'));
/** The library once left the raised background out of light: the rows then give the page's color. */
const WITHOUT_RAISED = structuredClone(tokens);
delete WITHOUT_RAISED.light.color['bg-raised'];
let file = tokens;

/** The value at a tokens.json path, any alias followed ({dark.color.x}, {palette.neutral.950}) */
function valueAt(path, depth = 0) {
  const entry = path.split('.').reduce((node, key) => (node && typeof node === 'object' ? node[key] : undefined), file);
  if (!entry || typeof entry !== 'object' || depth > 10) return null;
  const value = entry.$value;
  const alias = typeof value === 'string' ? /^\{([\w.-]+)\}$/.exec(value) : null;
  return alias ? valueAt(alias[1], depth + 1) : value ?? null;
}
/** A token's hex in a scheme, aliases followed; null when the scheme leaves it out */
const hexOf = (scheme, name) => valueAt(`${scheme}.color.${name}`)?.hex ?? null;

const APPEARANCES = ['primary', 'secondary', 'tertiary', 'accent', 'success', 'danger', 'warning', 'info'];
const ROLES = (a) => [`text-${a}`, `bg-${a}`, `bg-hover-${a}`, `bg-active-${a}`, `bg-filled-${a}`, `bg-filled-hover-${a}`, `bg-filled-active-${a}`, `text-filled-${a}`, `border-${a}`, `focus-${a}`];
const CHART = Array.from({ length: 8 }, (_, i) => `chart-${i + 1}`);
const ROLE_NAMES = ['surface', 'surface-raised', 'surface-overlay', 'ink', 'ink-secondary', 'ink-tertiary', 'ink-placeholder', 'line', 'line-strong', 'selected', 'on-selected'];
/** The colors that are neither an appearance's, a role's nor the chart's: the raised background among them */
const OTHER = [...new Set(['light', 'dark'].flatMap((s) => Object.keys(tokens[s].color)))]
  .filter((k) => !k.startsWith('$') && !APPEARANCES.flatMap(ROLES).includes(k) && !ROLE_NAMES.includes(k) && !CHART.includes(k));

/** One chip: a text token as letters in its color, an edge token as a ring, the rest as a fill with an edge */
function chip(name, scheme, wrong) {
  let style = 'display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:6px;font:600 13px/1 sans-serif;';
  let token = name;
  if (wrong.has('chip') && name === 'chart-1' && scheme === 'light') token = 'chart-2';
  if (wrong.has('tiny') && name === 'chart-3') style += 'width:6px;height:6px;';
  const ring = /^(border|focus)-/.test(name);
  const text = /^text-/.test(name);
  if (text) style += `color:var(--color-${token});`;
  else if (ring) style += `box-shadow:inset 0 0 0 3px var(--color-${token});`;
  else if (wrong.has('invisible') && name === 'bg-primary') style += `background:var(--color-${token});`;
  // The library declares no light raised background: it falls back to the page's, as tokens.json says
  else style += `background:var(--color-${token}, var(--color-bg-primary));box-shadow:inset 0 0 0 1px rgb(128 128 128 / 0.5);`;
  const tab = wrong.has('tabstop') && name === 'bg-accent' ? ' tabindex="0"' : '';
  return `<span data-token="--color-${name}" data-scheme="${scheme}" style="${style}"${tab}>${text ? 'Aa' : ''}</span>`;
}

const panel = (scheme, wrong) => `<div data-theme="${scheme}" style="background:var(--color-bg-primary);color:var(--color-text-primary);padding:8px;min-width:0">
${APPEARANCES.map((a) => `<div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-bottom:4px"><span style="width:5rem">${a}</span>${ROLES(a).map((n) => chip(n, scheme, wrong)).join('')}</div>`).join('')}
</div>`;

const palette = (wrong) => `<section data-reference="color-palette" class="two">${panel('light', wrong)}${panel('dark', wrong)}</section>`;

/** A token row: the name, a copy button, a light and a dark chip with their hex */
function row(name, wrong) {
  const light = hexOf('light', name);
  const dark = hexOf('dark', name);
  let printedLight = light ?? (wrong.has('null') ? '' : 'same as the page');
  if (wrong.has('hex') && name === 'chart-1') printedLight = hexOf('light', 'chart-2');
  const nameBox = wrong.has('spill') && name === 'chart-1'
    ? `<span style="display:block;width:40px;white-space:nowrap">--color-${name} spills</span>`
    : `<code style="overflow-wrap:anywhere">--color-${name}</code>`;
  const side = (scheme, hex) => `<span data-theme="${scheme}" style="display:inline-flex;gap:4px;align-items:center;padding:4px;background:var(--color-bg-primary);color:var(--color-text-primary)">${hex && hex !== 'same as the page' ? chip(name, scheme, wrong) : ''}${hex}</span>`;
  return `<div data-token-row="--color-${name}" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:4px 0">
${nameBox}<button type="button" class="copy" aria-label="Copy var(--color-${name})">Copy</button>${side('light', printedLight)}${side('dark', dark)}<span>Series ${name}</span>
</div>`;
}

const table = (block, names, wrong) => {
  const rows = names.map((n) => row(n, wrong)).join('');
  return `<section data-reference="${block}">${wrong.has('sideways') ? `<div style="overflow-x:auto"><div style="min-width:640px">${rows}</div></div>` : rows}</section>`;
};

/** The appearances block: a radio per appearance above one table; without JavaScript every table shows */
const appearances = (wrong) => `<section data-reference="color-appearances">
<fieldset>${APPEARANCES.map((a) => `<label><input type="radio" name="appearance" value="${a}"${a === 'primary' ? ' checked' : ''}> ${a}</label>`).join(' ')}</fieldset>
${APPEARANCES.map((a) => `<div class="appearance-table" data-appearance-table="${a}">${ROLES(a).map((n) => row(n, wrong)).join('')}</div>`).join('')}
</section>`;

const LONG = 'The quick brown fox jumps over the lazy dog';
/** `cut` gives the big step a sentence that is cut at 1280px; `phone-cut` leaves under 8 characters on a phone. */
function specimen(component, size, caption, wrong, text) {
  const fake = wrong.has('fake') && component === 'SectionTitle';
  const sample = fake
    ? `<div style="font:600 30px/36px sans-serif">${text}</div>`
    : renderToStaticMarkup(createElement(ui[component], { [size]: true, truncate: true, wFull: true }, text));
  const squeeze = wrong.has('phone-cut') && component === 'PageTitle' ? ' class="squeeze"' : '';
  return `<div data-specimen="${component} ${size}" class="specimen"><div data-specimen-sample${squeeze} style="min-width:0">${sample}</div><p data-specimen-caption>${caption}</p></div>`;
}

/** A step of the installed library's type scale at desktop, tablet and phone: size/line height, weight, spacing */
function scaleOf(key, size) {
  const tiers = ['base', 'tablet', 'mobile'].map((tier) => tokens.typography[key][size][tier].$value);
  const pairs = tiers.map(({ fontSize, lineHeight }) => [fontSize.value, +(fontSize.value * lineHeight).toFixed(1)]);
  const { fontSize, letterSpacing, fontWeight } = tiers[0];
  const weight = valueAt(/^\{([\w.-]+)\}$/.exec(fontWeight)?.[1] ?? '') ?? fontWeight;
  return { pairs, weight, em: +(letterSpacing.value / fontSize.value).toFixed(3) };
}

/** The caption the site writes for a specimen, from tokens.json; `pairs` replaces the size and line height pairs */
function captionOf(names, key, size, pairs) {
  const scale = scaleOf(key, size);
  const shown = (pairs ?? scale.pairs).map((pair) => pair.join('/')).join(' · ');
  return `${names} · ${shown} · weight ${scale.weight}${scale.em ? ` · ${scale.em}em` : ''}`;
}

/** A caption whose desktop pair is not what SectionTitle lg renders */
const wrongDesktop = () => {
  const [[size, line], ...rest] = scaleOf('section-title', 'lg').pairs;
  return [[size + 2, line + 4], ...rest];
};

const specimens = (wrong) => `<section data-reference="type-specimen">
${specimen('PageTitle', 'lg', captionOf('PageTitle lg', 'page-title', 'lg'), wrong, wrong.has('cut') ? LONG + ' twice over' : 'Ship it today')}
${specimen('SectionTitle', 'lg', captionOf('SectionTitle lg', 'section-title', 'lg', wrong.has('caption') ? wrongDesktop() : undefined), wrong, 'Release notes')}
${specimen('Text', 'md', captionOf('Text md', 'text', 'md'), wrong, LONG)}
</section>`;

/** The page's script: hydration marks, copy buttons, the appearance choice in the URL */
const script = (wrong) => `<script>
document.documentElement.dataset.js = '';
for (const el of document.querySelectorAll('button, input')) el.__reactProps$test = {};
const status = document.querySelector('#status');
for (const button of document.querySelectorAll('[data-token-row] button')) {
  button.addEventListener('click', async () => {
    const token = button.closest('[data-token-row]').dataset.tokenRow;
    await navigator.clipboard.writeText(${wrong.has('copy-text') ? 'token' : "'var(' + token + ')'"});
    ${wrong.has('copy-silent') ? '' : "status.textContent = ''; setTimeout(() => { status.textContent = 'Copied'; }, 50);"}
    ${wrong.has('copy-blur') ? 'button.blur();' : ''}
  });
}
const show = (a) => {
  for (const t of document.querySelectorAll('[data-appearance-table]')) t.classList.toggle('on', t.dataset.appearanceTable === a);
  const radio = document.querySelector('input[name=appearance][value="' + a + '"]');
  if (radio) radio.checked = true;
};
const fromUrl = new URLSearchParams(location.search).get('appearance');
show(${wrong.has('choice-ignores-url') ? "'primary'" : "fromUrl || 'primary'"});
for (const radio of document.querySelectorAll('input[name=appearance]')) {
  radio.addEventListener('change', () => {
    show(radio.value);
    ${wrong.has('choice-no-url') ? '' : "history.replaceState(null, '', '?appearance=' + radio.value);"}
  });
}
${wrong.has('two') ? "document.querySelector('[data-appearance-table=accent]').classList.add('on');" : ''}
</script>`;

const pageHtml = (wrong, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Reference check</title>
<link rel="icon" href="data:,">
<style>${CSS}</style>
<style>
  body { margin: 0; padding: 16px; font: 14px/20px sans-serif; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .specimen { display: grid; grid-template-columns: minmax(0, 1fr) 14rem; gap: 12px; align-items: baseline; }
  [data-js] .appearance-table:not(.on) { display: none; }
  @media (max-width: 767px) {
    .two, .specimen { grid-template-columns: minmax(0, 1fr); }
    .squeeze { max-width: 96px; }
  }
</style>
</head>
<body>
<main>${body}<p role="status" id="status"></p></main>
${script(wrong)}
</body>
</html>`;

const BLOCKS = (wrong) => [palette(wrong), table('color-chart', CHART, wrong), table('color-other', OTHER, wrong), specimens(wrong)].join('\n');
const EXPECTED = ['color-palette', 'color-chart', 'color-other', 'type-specimen'];

let server;
let base;
let browser;
let unavailable = '';

before(async () => {
  server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const wrong = new Set((url.searchParams.get('wrong') ?? '').split(',').filter(Boolean));
    file = url.searchParams.get('tokens') === 'without-raised' ? WITHOUT_RAISED : tokens;
    let body = '<p>Another page.</p>';
    if (url.pathname === '/reference') body = BLOCKS(wrong);
    if (url.pathname === '/appearances') body = appearances(wrong);
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(pageHtml(wrong, body));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  ({ browser, unavailable } = await launchChromium());
});

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

/** The layout check on a page at each width, as the audit runs it */
async function check(path, { widths = [1280, 768, 375, 320], expected = EXPECTED, tokens: given = /tokens=without-raised/.test(path) ? WITHOUT_RAISED : tokens } = {}) {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  const issues = [];
  for (const [i, width] of widths.entries()) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(50);
    issues.push(...(await auditReference(page, { expected: i === 0 ? expected : [], tokens: given })).map((issue) => `${width}px: ${issue}`));
  }
  await context.close();
  return issues;
}

/** Asserts that `issues` has one matching each pattern */
const reports = (issues, ...patterns) => {
  for (const pattern of patterns) assert.ok(issues.some((issue) => pattern.test(issue)), `nothing matches ${pattern}:\n${issues.join('\n') || '(no issues)'}`);
};

test('a reference shown as a reader needs it passes at every width', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await check('/reference'), []);
});

test('a page without reference blocks passes, and one whose Markdown places a block it does not show fails', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await check('/other', { expected: [] }), []);
  reports(await check('/other', { expected: ['color-roles'], widths: [1280] }), /places color-roles and the page does not show it/);
  reports(await check('/reference', { expected: ['color-nope'], widths: [1280] }), /"color-nope", which is no block/);
});

test('a row that prints another hex than tokens.json, or says nothing for a scheme that leaves the token out, is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await check('/reference?wrong=hex', { widths: [1280] }), new RegExp(`row --color-chart-1: does not print its light hex ${hexOf('light', 'chart-1')}`));
  // The library names the raised background now; the file without it stands for any token a scheme leaves out.
  assert.deepEqual(await check('/reference?tokens=without-raised', { widths: [1280] }), []);
  reports(await check('/reference?wrong=null&tokens=without-raised', { widths: [1280] }), /row --color-bg-raised: has no light color and does not say it is the page's/);
});

test('a chip painted with another color, too small, or a fill the color of what is behind it, is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await check('/reference?wrong=chip', { widths: [1280] }), new RegExp(`chip --color-chart-1 \\(light\\): shows .*not its color ${hexOf('light', 'chart-1')}`));
  reports(await check('/reference?wrong=tiny', { widths: [1280] }), /chip --color-chart-3 \(light\): 6 by 6px, too small/);
  reports(await check('/reference?wrong=invisible', { widths: [1280] }), /chip --color-bg-primary \(light\): its fill is the color behind it and it has no edge/);
});

test('a block that scrolls sideways or lets text spill out of a box on a phone is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await check('/reference?wrong=sideways', { widths: [320] }), /320px: reference color-chart: scrolls sideways/);
  reports(await check('/reference?wrong=spill', { widths: [1280] }), /reference color-chart: text spills out of its box/);
});

test('the palette is a picture: a tab stop in it is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await check('/reference?wrong=tabstop', { widths: [1280] }), /reference color-palette: a tab stop in the palette/);
});

test('a specimen whose caption is not what it renders, or whose sample is not the component it names, is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const caption = await check('/reference?wrong=caption');
  const [renders, says] = [scaleOf('section-title', 'lg').pairs[0], wrongDesktop()[0]].map((pair) => pair.join('\\/'));
  reports(caption, new RegExp(`1280px: specimen SectionTitle lg: renders ${renders} at 1280px, the caption says ${says} for desktop`));
  assert.ok(!caption.some((issue) => /^(768|375|320)px: specimen SectionTitle lg: renders/.test(issue)), `the tablet and phone pairs are right:\n${caption.join('\n')}`);
  reports(await check('/reference?wrong=fake', { widths: [1280] }), /specimen SectionTitle lg: the sample is not a SectionTitle lg/);
});

test('a specimen sample shows whole at 1280 and 768px, and keeps at least 8 characters where a phone cuts it', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // The good page cuts the long body sample on a phone, and that is fine
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 320, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${base}/reference`, { waitUntil: 'load' });
  const text = (await page.evaluate(readReference)).specimens.find((s) => s.name === 'Text md');
  await context.close();
  assert.ok(text.cut && text.kept >= 8, `the phone cuts the body sample and keeps ${text.kept} characters`);
  const cut = await check('/reference?wrong=cut', { widths: [1280, 768] });
  reports(cut, /1280px: specimen PageTitle lg: the sample is cut at 1280px: it shows "The quick/);
  const phone = await check('/reference?wrong=phone-cut');
  reports(phone, /375px: specimen PageTitle lg: the sample keeps [0-7] characters at 375px, fewer than 8/, /320px: specimen PageTitle lg: the sample keeps [0-7] characters/);
  assert.ok(!phone.some((issue) => /^(1280|768)px: specimen PageTitle lg: the sample/.test(issue)), `the squeeze is for phones only:\n${phone.join('\n')}`);
});

test('without JavaScript every appearance\'s table shows; with it, one appearance at a time', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await auditReferenceUnscripted(browser, `${base}/appearances`, { expected: ['color-appearances'] }), []);
  assert.deepEqual(await check('/appearances', { expected: ['color-appearances'] }), []);
  reports(await check('/appearances?wrong=two', { expected: [], widths: [1280] }), /reference color-appearances: shows 20 rows, not the ten of one appearance/);
});

test('token-copy: a copy button that copies var(--color-...), says Copied and keeps focus passes', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await tokenCopy(browser, base, '/reference'), []);
  assert.deepEqual(await tokenCopy(browser, base, '/other'), []);
});

test('token-copy: copying the bare name, saying nothing or dropping focus is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await tokenCopy(browser, base, '/reference?wrong=copy-text'), /token-copy: 1280px: the copy button of --color-[a-z0-9-]+ copies "--color-[a-z0-9-]+", not "var\(--color-/);
  reports(await tokenCopy(browser, base, '/reference?wrong=copy-silent'), /token-copy: 1280px: .* does not say "Copied" in a status line/);
  reports(await tokenCopy(browser, base, '/reference?wrong=copy-blur'), /token-copy: 375px: .* loses keyboard focus/);
});

test('appearance-choice: a choice in the URL that survives Back and opens from a link passes', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await appearanceChoice(browser, base, '/appearances'), []);
  assert.deepEqual(await appearanceChoice(browser, base, '/reference'), []);
});

test('appearance-choice: a choice kept out of the URL, or a link that does not open on its appearance, is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await appearanceChoice(browser, base, '/appearances?wrong=choice-no-url'), /choosing accent does not put \?appearance=accent in the URL/);
  reports(await appearanceChoice(browser, base, '/appearances?wrong=choice-ignores-url'), /a link with \?appearance=info opens on primary/);
});
