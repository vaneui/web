import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { timelineIssues, readTimelineMarks } from '../audit-site.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

let browser;
let page;
let unavailable;

before(async () => {
  ({ browser, unavailable } = await launchChromium());
  page = await browser?.newPage({ viewport: { width: 800, height: 600 } });
});
after(() => browser?.close());

const STYLE = `
  body { margin: 0; font: 18px/28px sans-serif; }
  ol { margin: 0; padding: 0; list-style: none; }
  li { display: flex; gap: 24px; }
  .marks { display: flex; flex-direction: column; align-items: center; }
  .first { display: flex; align-items: center; height: 28px; }
  .dot { box-sizing: border-box; width: 14px; height: 14px; border: 1px solid blue; border-radius: 50%; }
  .line { flex: 1; width: 1px; min-height: 40px; background: gray; }
  .text { width: 200px; }
`;

const LONG = 'A title that is long enough to take two lines or more';
const step = (mark, { title = 'A title', line = '<div class="line"></div>' } = {}) => `<li><div class="first"><span>2021</span></div>`
  + `<div class="marks">${mark}${line}</div><div class="text"><b>${title}</b><br>What happened</div></li>`;
const LEVEL = '<div class="first"><div class="dot"></div></div>';
const HIGH = '<div class="dot" style="margin-top: 4px"></div>';

/** What the check says about a list of these steps */
async function issuesIn(...steps) {
  await page.setContent(`<!doctype html><html lang="en"><head><title>Marks</title><style>${STYLE}</style></head><body><ol>${steps.join('')}</ol></body></html>`);
  return timelineIssues(await page.evaluate(readTimelineMarks));
}

test('a dot level with the text on both sides is fine, also beside a title that wraps', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await issuesIn(step(LEVEL), step(LEVEL, { title: LONG }), step(LEVEL, { line: '' })), []);
  assert.equal((await page.evaluate(readTimelineMarks)).length, 6, 'each dot is held to the text on its left and on its right');
});

test('a dot placed by a fixed margin above the middle of the text is reported on both sides', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = await issuesIn(step(HIGH));
  assert.equal(issues.length, 2);
  assert.match(issues[0], /^the 14px mark on the line sits [23](\.\d)?px above the middle of "2021"$/);
  assert.match(issues[1], /above the middle of "A title"$/);
});

test('the last dot, which has no line under it, is read too', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.equal((await issuesIn(step(LEVEL), step(HIGH, { line: '' }))).length, 2);
});

test('a text centered as a whole beside its mark is reported when it wraps', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const centered = (title) => `<li><div class="marks"><div class="dot" style="width: 32px; height: 32px"></div><div class="line"></div></div>`
    + `<div><div class="text" style="display: flex; align-items: center; min-height: 32px">${title}</div></div></li>`;
  assert.deepEqual(await issuesIn(centered('Short')), []);
  assert.match((await issuesIn(centered(LONG)))[0], /^the 32px mark on the line sits [\d.]+px (above|below) the middle of "A title that is long/);
});

test('a list without a line through its marks is left alone', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  await issuesIn(step(HIGH, { line: '' }), step(HIGH, { line: '' }));
  assert.deepEqual(await page.evaluate(readTimelineMarks), []);
});
