// A browser paints the start of a long page first: the text and the navigation beside it must come together.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { auditFirstPaint } from '../audit-site.mjs';
import { tocOrder } from '../interaction-audit.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

const TEXT = '<div class="text"><div><h1><a href="#title">Title</a></h1><p>On this page you read text.</p></div><a href="/next">Next</a></div>';
const NAV = '<div class="side"><div><p>On this page</p><div><a href="#title">Title</a></div></div></div>';
const docsPage = (row, parts) => `<!doctype html><html lang="en"><head><title>Page</title><link rel="icon" href="data:,"><link rel="stylesheet" href="style.css"></head>
<body><nav aria-label="Documentation"><a href="/docs">Docs</a></nav><main tabindex="-1"><div class="${row}">${parts}</div></main><footer><a href="/">Home</a></footer></body></html>`;
const FILES = {
  '/docs/late': docsPage('row', TEXT + NAV),
  '/docs/together': docsPage('row reverse in-order', NAV + TEXT),
  '/docs/together-out-of-order': docsPage('row reverse', NAV + TEXT),
  // Relative to the page, so it loads only when the cut page keeps its real address
  '/docs/style.css': 'body { margin: 0; } .row { display: flex; } .reverse { flex-direction: row-reverse; } .in-order { reading-flow: flex-visual; } .text { flex: 1; } .side { width: 200px; }',
};

let server;
let base;
let browser;
let unavailable = '';

before(async () => {
  server = http.createServer((req, res) => {
    const body = FILES[req.url];
    res.writeHead(body ? 200 : 404, { 'content-type': req.url.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8' });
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

test('a page cut off after its heading must show the navigation beside the text', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await auditFirstPaint(browser, `${base}/docs/late`), ['1280px: the on-page navigation arrives after the text: the text column is 1280px wide from x 0 at first paint and 1080px wide from x 0 on the whole page']);
  assert.deepEqual(await auditFirstPaint(browser, `${base}/docs/together`), []);
});

test('Tab goes through the text before the navigation, wherever the markup has it', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await tocOrder(browser, base, '/docs/late'), []);
  assert.deepEqual(await tocOrder(browser, base, '/docs/together'), []);
  assert.deepEqual(await tocOrder(browser, base, '/docs/together-out-of-order'), [
    'toc: 1280px: Tab reaches the on-page navigation before the first link of the text',
    'toc: 1280px: Tab does not reach the on-page navigation after the text',
  ]);
});
