// The audits wait by the time a page has nothing to do (`within`, `rest` in scripts/interaction-audit.mjs),
// not by the clock: a page on a slow machine is busy for longer before it hydrates, draws or answers a press,
// and is as right as on a fast one. One that has nothing left to do and is still not there is wrong. In a real
// Chromium, on pages written here. Needs Chromium (./chromium.mjs): skipped without one, except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import * as audit from '../interaction-audit.mjs';
import { launchChromium, skipWithoutChromium, slowed } from './chromium.mjs';

let browser;
let unavailable = '';
before(async () => { ({ browser, unavailable } = await launchChromium()); });
after(async () => { await browser?.close(); });

/** `work(ms, then)` runs in the page: no moment is free for `ms`, but it comes in short pieces, as React hydrates a page */
const WORK = `const work = (ms, then) => {
  const [until, { port1, port2 }] = [performance.now() + ms, new MessageChannel()];
  port1.onmessage = () => {
    const end = performance.now() + 5;
    while (performance.now() < end);
    if (performance.now() < until) port2.postMessage(null);
    else then();
  };
  port2.postMessage(null);
};`;

/** Opens a page with this script, gives it to `check`, and tells how long that took by the clock too */
async function on(script, check, { how = browser, body = '' } = {}) {
  const page = await how.newPage();
  try {
    await page.setContent(`<!doctype html><html lang="en"><title>Time</title><body>${body}<script>${WORK}${script}</script></body></html>`);
    const started = Date.now();
    return { came: await check(page), took: Date.now() - started };
  } finally {
    await page.close();
  }
}
const there = (page) => audit.within(page, 400, (what) => window[what], 'there');

test('a page that is still busy is waited for, however long it takes by the clock', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { came, took } = await on('work(2500, () => { window.there = true; });', there);
  assert.equal(came, true);
  assert.ok(took > 1_500, `it took ${took}ms`);
});

test('a page that has nothing to do and is not there is given up after that time', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const never = await on('', there);
  assert.equal(never.came, false);
  assert.ok(never.took >= 400 && never.took < 5_000, `it took ${never.took}ms`);
  // Busy at first, and then nothing comes of it
  assert.equal((await on('work(600, () => {});', there)).came, false);
  // One that comes on purpose, by a timer, and too late
  assert.equal((await on('setTimeout(() => { window.there = true; }, 20000);', there)).came, false);
});

test('an animation that runs on keeps no wait open', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const body = '<style>@keyframes turn { to { rotate: 1turn; } } i { display: block; width: 40px; height: 40px; background: #888; animation: turn 1s linear infinite; }</style><i></i>';
  const { came, took } = await on('', there, { body });
  assert.equal(came, false);
  assert.ok(took < 5_000, `it took ${took}ms`);
});

test('on a machine 12 times as slow a page gets the time for the same work, and a wrong one is still found', { timeout: 120_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // Work that is counted, not timed: a part of a second here, and seconds there
  const counted = (then) => `let left = 40;
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => { let n = 0; for (let i = 0; i < 2e6; i++) n = (n * 31 + i) % 65521; window.sum = n; if (--left) port2.postMessage(null); else { ${then} } };
    port2.postMessage(null);`;
  const how = slowed(browser, 12);
  assert.equal((await on(counted('window.there = true;'), there, { how })).came, true);
  assert.equal((await on(counted(''), there, { how })).came, false);
});

test('a control React has marked is pressed when the page has done the rest of its work', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // React marks a control before the effects run that answer its press
  const script = `const button = document.querySelector('button');
    button.__reactProps$test = {};
    work(1500, () => button.addEventListener('click', () => { button.textContent = 'Open'; }));`;
  const { came } = await on(script, async (page) => {
    const button = page.locator('button');
    await audit.untilHydrated(button);
    await button.click();
    return button.textContent();
  }, { body: '<button type="button">Closed</button>' });
  assert.equal(came, 'Open');
});
