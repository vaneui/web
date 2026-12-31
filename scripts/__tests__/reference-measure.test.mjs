// Each item must render its data-value, and that value must be tokens.json's. Each way to go wrong is reported.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { REFERENCE_TOKENS, auditReference, auditReferenceUnscripted, readReference, referenceIssues } from '../audit-site.mjs';
import { EXPECTED, pageHtml } from './referenceFixture.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

let server;
let base;
let browser;
let unavailable = '';

before(async () => {
  server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const wrong = new Set((url.searchParams.get('wrong') ?? '').split(',').filter(Boolean));
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(pageHtml(url.pathname, wrong));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  ({ browser, unavailable } = await launchChromium());
});

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

/** The layout check on a page at each width, as the audit runs it (with reduced motion unless told) */
async function check(path, { widths = [1280, 768, 375, 320], expected, reducedMotion = 'reduce', tokens = REFERENCE_TOKENS } = {}) {
  const pathname = new URL(path, 'http://x').pathname;
  const context = await browser.newContext({ reducedMotion });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  const issues = [];
  for (const [i, width] of widths.entries()) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(80);
    const placed = i === 0 ? (expected ?? EXPECTED[pathname] ?? []) : [];
    issues.push(...(await auditReference(page, { expected: placed, tokens })).map((issue) => `${width}px: ${issue}`));
  }
  await context.close();
  return issues;
}

/** Asserts that `issues` has one matching each pattern */
const reports = (issues, ...patterns) => {
  for (const pattern of patterns) assert.ok(issues.some((issue) => pattern.test(issue)), `nothing matches ${pattern}:\n${issues.join('\n') || '(no issues)'}`);
};

test('scales drawn with the live variables and the real components pass at every width', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await check('/scales'), []);
  assert.deepEqual(await auditReferenceUnscripted(browser, `${base}/scales`, { expected: EXPECTED['/scales'] }), []);
});

test('motion drawn with the live variables passes with and without reduced motion', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await check('/motion'), []);
  assert.deepEqual(await check('/motion', { reducedMotion: 'no-preference', widths: [1280, 320] }), []);
});

test('the all-tokens list with a row for every token that prints its value passes, with and without JavaScript', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await check('/all-tokens'), []);
  assert.deepEqual(await auditReferenceUnscripted(browser, `${base}/all-tokens`, { expected: EXPECTED['/all-tokens'] }), []);
});

test('a bar, a corner or a value that is not the token\'s is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await check('/scales?wrong=bar', { widths: [1280] }), /measure spacing\.4: renders 20px for its width, not its 16px/);
  reports(await check('/scales?wrong=value', { widths: [1280] }), /measure spacing\.4: data-value says 15px, tokens\.json has 16px \(spacing\.4\)/);
  reports(await check('/scales?wrong=radius', { widths: [1280] }), /measure radius\.surface\.md: renders 14px for its radius, not its 12px/);
  reports(await check('/scales?wrong=z', { widths: [1280] }), /measure --z-popup: data-value says 250, tokens\.json has 300 \(zIndex\.popup\)/);
});

test('a size step that renders another px than it prints for the reader\'s width, is no real component, or has no caption is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const step = await check('/scales?wrong=step');
  reports(step, /375px: step Card md \(padding-block\): renders 16px at 375px, its values say 20 for phone/, /320px: step Card md/);
  assert.ok(!step.some((issue) => /^(1280|768)px: step Card md/.test(issue)), `the desktop and tablet values are right:\n${step.join('\n')}`);
  reports(await check('/scales?wrong=fake-step', { widths: [1280] }), /step Alert xs \(padding-block\): the picture is not a Alert xs/);
  reports(await check('/scales?wrong=caption-step', { widths: [1280] }), /step Stack lg \(padding-block\): the caption does not give 24px for desktop/);
});

test('control heights without a Select, and a shadow tile that casts another shadow, are reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await check('/scales?wrong=no-select', { widths: [1280] }), /reference control-heights: does not draw controlHeight\.xs \(height of a Select xs\)/);
  reports(await check('/scales?wrong=shadow', { widths: [1280] }), /measure --shadow-raised \(dark\): casts .*, not .* \(dark\.shadow\.raised\)/);
});

test('a label of a picture that its box cuts is reported, on whichever side, and one that shows whole is not', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const context = await browser.newContext();
  const page = await context.newPage();
  const cutIn = async (picture) => {
    await page.setContent(`<!doctype html><title>Ruler</title><style>.box { width: 40px; overflow: hidden; white-space: nowrap; font: 11px/16px monospace }</style><div data-reference="breakpoints"><div aria-hidden="true">${picture}</div></div>`);
    return referenceIssues(await page.evaluate(readReference)).filter((issue) => /is cut/.test(issue));
  };
  const CUT = ['reference breakpoints: the label "Desktop" is cut'];
  for (const [how, picture] of [
    ['with an ellipsis', '<div class="box" style="text-overflow: ellipsis">Desktop</div>'],
    ['by a box around it', '<div class="box"><div style="width: 80px"><span>Desktop</span></div></div>'],
    ['at its start', '<div class="box" style="display: flex; justify-content: flex-end"><span>Desktop</span></div>'],
    ['on both sides', '<div class="box" style="display: flex; justify-content: center"><span>Desktop</span></div>'],
    ['below', '<div class="box" style="width: 80px; height: 8px">Desktop</div>'],
  ]) assert.deepEqual(await cutIn(picture), CUT, `cut ${how}`);
  for (const [how, picture] of [
    ['with room for it', '<div class="box" style="width: 60px">Desktop</div>'],
    ['past a box that does not cut', '<div class="box" style="overflow: visible">Desktop</div>'],
    ['on two lines', '<div class="box" style="white-space: normal">Desk top</div>'],
    ['for screen readers alone', '<div style="position: absolute; width: 1px; height: 1px; overflow: hidden; white-space: nowrap">Desktop</div>'],
    ['hidden', '<div class="box" style="visibility: hidden">Desktop</div>'],
  ]) assert.deepEqual(await cutIn(picture), [], how);
  await context.close();
});

test('a duration or a curve that is not the token\'s is reported, the duration only where motion runs', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await check('/motion?wrong=duration', { reducedMotion: 'no-preference', widths: [1280] }), /measure --transition-duration-fast: renders 200ms for its duration, not its 100ms/);
  assert.ok(!(await check('/motion?wrong=duration', { widths: [1280] })).some((issue) => /duration-fast: renders/.test(issue)), 'with reduced motion the demo may move nothing');
  reports(await check('/motion?wrong=timing', { reducedMotion: 'no-preference', widths: [1280] }), /measure --transition-timing-exit: moves on cubic-bezier\(0\.215, 0\.61, 0\.355, 1\), not cubic-bezier\(0\.4, 0, 1, 1\)/);
});

test('a block the page places and does not show is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await check('/scales', { expected: ['motion-tokens'], widths: [1280] }), /places motion-tokens and the page does not show it/);
});

test('an all-tokens list that leaves a token out, prints another value, or names no token is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await check('/all-tokens?wrong=all-missing', { widths: [1280] }), /reference all-tokens: no row for --z-popup/);
  reports(await check('/all-tokens?wrong=all-value', { widths: [1280] }), /row spacing\.4: does not print its value \(16 from spacing\.4\)/);
  reports(await check('/all-tokens?wrong=all-contrast-value', { widths: [1280] }), /row --color-text-secondary: does not print its light value under more contrast \(#[0-9a-f]{6} from moreContrast\.light\.color\.text-secondary\)/);
  reports(await check('/all-tokens?wrong=all-contrast-label', { widths: [1280] }), /row --color-text-secondary: does not say which values are for more contrast/);
  reports(await check('/all-tokens?wrong=all-unknown', { widths: [1280] }), /row --no-such-token: tokens\.json has no token by that name or path/);
});

test('a token the library adds fails the reference until a block shows it', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const added = structuredClone(REFERENCE_TOKENS);
  added.spacing['32'] = { $value: { value: 128, unit: 'px' } };
  added.light.color['bg-new'] = { $value: { colorSpace: 'srgb', components: [1, 0, 0], hex: '#ff0000' } };
  added.dark.color['bg-new'] = { $value: { colorSpace: 'srgb', components: [0, 0, 1], hex: '#0000ff' } };
  added.cornerShape = { $type: 'number', squircle: { $value: 2.4 } };
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${base}/all-tokens`, { waitUntil: 'load' });
  const allTokens = referenceIssues(await page.evaluate(readReference), { tokens: added });
  await page.goto(`${base}/scales`, { waitUntil: 'load' });
  const scales = referenceIssues(await page.evaluate(readReference), { tokens: added });
  await context.close();
  reports(allTokens, /reference all-tokens: no row for .*spacing\.32/, /reference all-tokens: no row for .*--color-bg-new/, /reference all-tokens: no row for .*cornerShape\.squircle/);
  reports(scales, /reference spacing-scale: does not draw spacing\.32 \(width\)/);
});
