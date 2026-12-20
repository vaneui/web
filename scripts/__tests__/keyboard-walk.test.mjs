// The keyboard walk of the interaction audit (scripts/interaction-audit.mjs) in a real Chromium, on
// small pages served here, so it runs without a build of the site. Needs Playwright's Chromium
// (`npx playwright install chromium`), or CHROMIUM_PATH pointing at another Chromium binary; the
// tests are skipped, with the reason, when no Chromium starts.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { chromium } from 'playwright';
import { auditInteractions } from '../interaction-audit.mjs';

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

// Cancels Tab and Shift+Tab on the element with that id: a control that truly keeps Tab
const trap = (id) => `document.getElementById('${id}').addEventListener('keydown', (e) => { if (e.key === 'Tab') e.preventDefault(); });`;

const PAGES = {
  // what /docs/form-components/field shows (two filled date inputs side by side), and the input with
  // the most segments: datetime-local with milliseconds
  '/dates': page(`
<label>Start <input type="date" value="2026-11-20"></label>
<label>End <input type="date" value="2026-11-10"></label>
<label>Meeting <input type="datetime-local" step="0.001"></label>
<label>Alarm <input type="time" value="08:00"></label>
<label>Billing month <input type="month"></label>
<label>Sprint <input type="week" value="2026-W51"></label>`),
  '/text-trap': page('<input id="trap" type="text" aria-label="Trap">', trap('trap')),
  '/date-trap': page('<input id="trap" type="date" aria-label="Trap date" value="2026-11-20">', trap('trap')),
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
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  } catch (error) {
    unavailable = `Chromium did not start (${String(error).split('\n')[0].slice(0, 200)}); run npx playwright install chromium or set CHROMIUM_PATH`;
  }
});

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const stuck = (issues) => issues.filter((issue) => /keyboard: Tab does not get past/.test(issue));

// The five walks of the audit: forward at 1280px in light and dark, forward at 375px, and back with
// Shift+Tab at 1280 and 375px
const WALKS = ['1280px', '1280px dark', '1280px Shift+Tab', '375px', '375px Shift+Tab'];

test('Tab through date, time, datetime-local, month and week inputs is not reported as caught', { timeout: 180_000 }, async (t) => {
  if (unavailable) return t.skip(unavailable);
  const issues = await auditInteractions(browser, base, '/dates');
  assert.deepEqual(stuck(issues), []);
  // and nothing else in the audit misreads them (a check that could not run is an issue too)
  assert.deepEqual(issues, []);
});

test('a text input that cancels Tab is still reported in every walk', { timeout: 180_000 }, async (t) => {
  if (unavailable) return t.skip(unavailable);
  const issues = stuck(await auditInteractions(browser, base, '/text-trap'));
  assert.deepEqual(issues, WALKS.map((walk) => `${walk}: keyboard: Tab does not get past input "Trap"`));
});

test('a date input that cancels Tab is still reported in every walk, past its segments', { timeout: 180_000 }, async (t) => {
  if (unavailable) return t.skip(unavailable);
  const issues = stuck(await auditInteractions(browser, base, '/date-trap'));
  assert.deepEqual(issues, WALKS.map((walk) => `${walk}: keyboard: Tab does not get past input "Trap date"`));
});
