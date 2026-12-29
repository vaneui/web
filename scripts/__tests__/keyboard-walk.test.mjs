// In a real Chromium, on small pages served here, so it runs without a build of the site.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { auditInteractions } from '../interaction-audit.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

const page = (body, script = '') => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Keyboard walk</title><link rel="icon" href="data:,"></head>
<body>
<header><a href="#top">Home</a></header>
<main>
<button type="button">Before</button>
${body}
<button type="button">After</button>
</main>
<footer><a href="#end">Footer</a></footer>
<script>${script}</script>
</body>
</html>`;

/** A sticky header whose first Tab stop, a skip link, slides down from above the screen on focus, moved by `motion` */
const skipPage = (motion, script = '', focused = 'translate: 0 0') => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Skip link</title><link rel="icon" href="data:,"><style>
  body { margin: 0; }
  header { position: sticky; top: 0; height: 56px; background: #fff; border-bottom: 1px solid #ccc; }
  .skip { position: absolute; top: 8px; left: 8px; padding: 6px 12px; background: #fff; translate: 0 -200%; ${motion} }
  .skip:focus-visible { ${focused}; }
  @keyframes bob { to { transform: translateY(-8px); } }
  main { height: 2000px; }
</style></head>
<body>
<header><a class="skip" href="#main">Skip to content</a><a href="#top">Home</a></header>
<main id="main"><button type="button">Before</button><button type="button">After</button></main>
<footer><a href="#end">Footer</a></footer>
<script>${script}</script>
</body>
</html>`;

/** A page busy for a second from three frames after the skip link takes focus, as one hydrating and prefetching is */
const busyOnFocus = `document.querySelector('.skip').addEventListener('focus', () => {
  const frames = (n, then) => (n ? requestAnimationFrame(() => frames(n - 1, then)) : then());
  frames(3, () => setTimeout(() => { const end = performance.now() + 1000; while (performance.now() < end); }));
});`;

// Cancels Tab and Shift+Tab on the element with that id: a control that truly keeps Tab
const trap = (id) => `document.getElementById('${id}').addEventListener('keydown', (e) => { if (e.key === 'Tab') e.preventDefault(); });`;

const PAGES = {
  // Two filled date inputs, as on the Field page, and datetime-local with milliseconds, which has the most segments.
  '/dates': page(`
<label>Start <input type="date" value="2026-11-20"></label>
<label>End <input type="date" value="2026-11-10"></label>
<label>Meeting <input type="datetime-local" step="0.001"></label>
<label>Alarm <input type="time" value="08:00"></label>
<label>Billing month <input type="month"></label>
<label>Sprint <input type="week" value="2026-W51"></label>`),
  '/text-trap': page('<input id="trap" type="text" aria-label="Trap">', trap('trap')),
  '/date-trap': page('<input id="trap" type="date" aria-label="Trap date" value="2026-11-20">', trap('trap')),
  // The skip link's slide is slow, starts late, or runs on a busy page, as on the Popup page with 580ms of long tasks
  '/slow-skip': skipPage('transition: translate 2400ms linear;'),
  '/late-skip': skipPage('transition: translate 200ms ease-out 900ms;'),
  '/busy-skip': skipPage('transition: translate 200ms ease-out;', busyOnFocus),
  // One that never comes down; one that bobs forever above the screen; one that slides to a place under the header
  '/parked-skip': skipPage('', '', 'translate: 0 -200%'),
  '/bobbing-skip': skipPage('animation: bob 400ms ease-in-out infinite alternate;', '', 'translate: 0 -200%'),
  '/covered-skip': page(`<style>header { position: fixed; inset: 0 0 auto; height: 56px; z-index: 2; background: #fff; }
  main { padding-top: 64px; } .skip { position: fixed; top: -48px; left: 8px; z-index: 1; transition: transform 300ms; } .skip:focus { transform: translateY(56px); }</style>
  <a class="skip" href="#after">Skip to content</a>`),
};

let server;
let base;
let browser;
let unavailable = '';

before(async () => {
  server = http.createServer((req, res) => {
    const body = PAGES[new URL(req.url, 'http://localhost').pathname];
    res.writeHead(body ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' });
    res.end(body ?? '');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  ({ browser, unavailable } = await launchChromium());
});

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const stuck = (issues) => issues.filter((issue) => /keyboard: Tab does not get past/.test(issue));

// Forward at 1280px in light and dark and at 375px, then back with Shift+Tab at 1280 and 375px.
const WALKS = ['1280px', '1280px dark', '1280px Shift+Tab', '375px', '375px Shift+Tab'];

test('Tab through date, time, datetime-local, month and week inputs is not reported as caught', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = await auditInteractions(browser, base, '/dates');
  assert.deepEqual(stuck(issues), []);
  // and nothing else in the audit misreads them (a check that could not run is an issue too)
  assert.deepEqual(issues, []);
});

test('a text input that cancels Tab is still reported in every walk', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = stuck(await auditInteractions(browser, base, '/text-trap'));
  assert.deepEqual(issues, WALKS.map((walk) => `${walk}: keyboard: Tab does not get past input "Trap"`));
});

test('a date input that cancels Tab is still reported in every walk, past its segments', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = stuck(await auditInteractions(browser, base, '/date-trap'));
  assert.deepEqual(issues, WALKS.map((walk) => `${walk}: keyboard: Tab does not get past input "Trap date"`));
});

const underHeader = (issues) => issues.filter((issue) => /keyboard: .+ takes focus under the sticky header/.test(issue));
// Shift+Tab stops when it reaches the header, so only the walks forward reach a skip link in it
const FORWARD = ['1280px', '1280px dark', '375px'];

test('a skip link that slides into view on focus is measured where it stops, however slow the slide or busy the page', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const found = [];
  for (const path of ['/slow-skip', '/late-skip', '/busy-skip']) found.push(...underHeader(await auditInteractions(browser, base, path)).map((issue) => `${path} ${issue}`));
  assert.deepEqual(found, []);
});

test('a skip link that stays above the screen, or comes to rest under a header, is still reported in every walk', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // above the screen, or on it under the header
  for (const [path, at] of [['/parked-skip', '-\\d+\\.\\.-\\d+'], ['/bobbing-skip', '-\\d+\\.\\.-\\d+'], ['/covered-skip', '\\d+\\.\\.\\d+']]) {
    const issues = underHeader(await auditInteractions(browser, base, path));
    assert.equal(issues.length, path === '/covered-skip' ? WALKS.length : FORWARD.length, `${path}: ${issues.join('; ')}`);
    for (const issue of issues) assert.match(issue, new RegExp(`: keyboard: a "Skip to content" takes focus under the sticky header, at y ${at}$`), path);
  }
});
