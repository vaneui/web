// The text line check of the layout audit (scripts/audit-site.mjs) in a real Chromium, on small pages
// written here, so it runs without a build of the site: two texts side by side that read as one line
// share a baseline. The count in a tab or a filter chip of the block gallery sat 1.2px above its label,
// because a row that centers its children gives two texts of another size or font one middle, not one
// line. How far apart two baselines are is measured here with an empty inline-block next to each text
// (its bottom edge is the baseline), which shares no code with the check. The two ends of one row are on
// one line at any distance: a time at the end of a sentence was 2px above it, and whether the check saw
// that depended on how wide the browser drew the sentence. What a finding says is in
// text-line-issues.test.mjs. Needs Chromium (./chromium.mjs): skipped without one, except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { lineIssues, readLines } from '../audit-site.mjs';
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
  body { margin: 0; font: 32px/1.5 sans-serif; }
  p { margin: 0; }
  .row { display: flex; align-items: center; gap: 12px; }
  .baseline { align-items: baseline; }
  .ends { justify-content: space-between; }
  .small { font-size: 14px; }
  .mono { font-family: monospace; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`;

/** What the check says about a page with this content */
async function issuesIn(html) {
  await page.setContent(`<!doctype html><html lang="en"><head><title>Lines</title><style>${STYLE}</style></head><body><main>${html}</main></body></html>`);
  return lineIssues(await page.evaluate(readLines));
}

/** How far the text of #a sits below the baseline of #b, from an empty inline-block next to each, in px */
const probed = () => page.evaluate(() => {
  const baseline = (el) => {
    const probe = document.createElement('span');
    probe.style.cssText = 'display: inline-block; width: 0; height: 0;';
    el.append(probe);
    const { bottom } = probe.getBoundingClientRect();
    probe.remove();
    return bottom;
  };
  return baseline(document.querySelector('#a')) - baseline(document.querySelector('#b'));
});
const amount = (offset) => `${Math.round(Math.abs(offset) * 10) / 10}px ${offset < 0 ? 'above' : 'below'}`;

test('a count centered on its label is reported with both texts and the distance between their lines', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = await issuesIn('<div class="row vane-chip"><span id="b">Pages</span> <span id="a" class="small mono">33</span></div>');
  const offset = await probed();
  assert.ok(Math.abs(offset) >= 1, `the page of this test must have texts on two lines, not ${offset}px apart`);
  assert.deepEqual(issues, [`"33" sits ${amount(offset)} the line of "Pages" in div.vane-chip`]);
});

test('the same texts on one baseline are fine, however the page puts them there', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await issuesIn('<div class="row baseline"><span>Pages</span><span class="small mono">33</span></div>'), []);
  assert.deepEqual(await issuesIn('<p>Pages <span class="small mono">33</span></p>'), []);
  assert.deepEqual(await issuesIn('<div class="row"><p>Pages <b class="small">33</b></p></div>'), []);
});

test('two texts of one font centered on each other share a line: centering alone is no mistake', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await issuesIn('<div class="row"><span>Pages</span><span>33</span></div>'), []);
});

test('what puts the texts on two lines does not matter: no flex row is needed', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  for (const html of [
    '<p><span id="b">Pages</span> <span id="a" class="small" style="display: inline-block; vertical-align: middle">33</span></p>',
    '<div style="display: grid; grid-template-columns: auto auto; justify-content: start; gap: 8px"><span id="b">Pages</span><span id="a" class="small">33</span></div>',
    '<p><span id="b">Pages</span> <span id="a" style="position: relative; top: 3px">33</span></p>',
  ]) {
    const issues = await issuesIn(html);
    const offset = await probed();
    assert.ok(Math.abs(offset) >= 1, html);
    assert.equal(issues.length, 1, html);
    assert.ok(issues[0].startsWith(`"33" sits ${amount(offset)} the line of "Pages" in `), issues[0]);
  }
});

test('a text written straight in the row, and one in a row of its own, are texts of the line', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const [bare] = await issuesIn('<div class="row">Pages<span class="small">33</span></div>');
  assert.match(bare, /^"33" sits [\d.]+px (above|below) the line of "Pages" in div$/);
  const [nested] = await issuesIn('<div class="row"><div class="row"><svg width="24" height="24"></svg><span>Logo</span></div><span class="small">v1.17.0</span></div>');
  assert.match(nested, /^"v1\.17\.0" sits [\d.]+px (above|below) the line of "Logo" in div$/);
});

test('a text React writes in pieces is named whole', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  await issuesIn('<div class="row"><span>$62.2k</span><span class="small" id="pieces"></span></div>');
  await page.evaluate(() => document.querySelector('#pieces').append('of ', '$58.5k', ' planned'));
  const [issue] = lineIssues(await page.evaluate(readLines));
  assert.match(issue, /^"of \$58\.5k planned" sits /);
});

test('an icon or an avatar stays centered on the text next to it', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await issuesIn('<div class="row"><svg width="20" height="20"><text y="12" font-size="9">AB</text></svg><span>Pages</span></div>'), []);
  assert.deepEqual(await issuesIn('<div class="row"><span class="small" style="background: silver; border-radius: 50%">AB</span><span>Ana Diaz</span></div>'), []);
  // a check mark or a dot written as text is an icon too
  assert.deepEqual(await issuesIn('<div class="row"><span class="small">✓</span><span>Done</span><span class="small">·</span></div>'), []);
});

test('a text in a painted box is not on the line, a box that paints nothing changes nothing', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const row = (style) => `<div class="row"><span>Pages</span><span class="small" style="${style}">33</span></div>`;
  for (const painted of ['background: gold', 'border: 1px solid gray', 'box-shadow: 0 0 0 1px gray', 'background: linear-gradient(red, blue)']) {
    assert.deepEqual(await issuesIn(row(painted)), [], painted);
  }
  for (const unpainted of ['background: transparent', 'background: rgb(0 0 0 / 0)', 'border: 1px solid transparent', 'box-shadow: 0 0 #0000, inset 0 0 0 0 gray', 'border-bottom: 1px solid gray']) {
    assert.equal((await issuesIn(row(unpainted))).length, 1, unpainted);
  }
});

/** A name, what is painted between, and a time, a gap of 8px between each two: the texts are far more than 16px apart */
const NAME_BOX_TIME = (between, { row = '', time = '' } = {}) => `<div class="row" style="gap: 8px; ${row}"><span id="b">Fieldnote</span>${between}<span id="a" class="small" style="${time}">9:41 AM</span></div>`;
const BADGE = '<span style="background: gold; font-size: 12px; padding: 0 10px">App</span>';
const KBD = '<kbd style="border: 1px solid gray; font-size: 12px; padding: 0 10px">Ctrl</kbd>';

test('two texts with painted boxes between them are side by side: a name, a badge and a time are one line', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  for (const [what, html] of Object.entries({
    'a badge': NAME_BOX_TIME(BADGE),
    'two boxes in a row': NAME_BOX_TIME(BADGE + KBD),
    'a badge in a row of its own': NAME_BOX_TIME(`<div class="row">${BADGE}</div>`),
    'a badge in the row of the name': `<div class="row" style="gap: 8px"><div class="row" style="gap: 8px"><span id="b">Fieldnote</span>${BADGE}</div><span id="a" class="small">9:41 AM</span></div>`,
    'a wide badge, measured from edge to edge and not from its text': NAME_BOX_TIME(BADGE.replace('0 10px', '0 40px')),
    'a row that wrapped after the time': NAME_BOX_TIME(BADGE, { row: 'flex-wrap: wrap; width: 300px' }).replace(/<\/div>$/, '<span class="small">Edited by Ana Diaz</span></div>'),
  })) {
    const issues = await issuesIn(html);
    const offset = await probed();
    assert.ok(Math.abs(offset) >= 1, `${what}: the page of this test must have texts on two lines, not ${offset}px apart`);
    assert.deepEqual(issues, [`"9:41 AM" sits ${amount(offset)} the line of "Fieldnote" in div`], what);
  }
});

/** The same three on one line that is no flex row */
const CELLS = 'display: grid; grid-auto-flow: column; justify-content: start';

test('texts around a painted box in cells of a grid are no line when one gap on the way is wide, and fine on one baseline', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.equal((await issuesIn(NAME_BOX_TIME(BADGE, { row: CELLS }))).length, 1, 'gaps of 8px');
  const lines = {
    'a gap of 32px after the badge': NAME_BOX_TIME(BADGE, { row: CELLS, time: 'margin-left: 24px' }),
    'a gap of 32px before the badge': NAME_BOX_TIME(BADGE.replace('padding', 'margin-left: 24px; padding'), { row: CELLS }),
    'a gap of 32px between two boxes': NAME_BOX_TIME(BADGE + KBD.replace('padding', 'margin-left: 24px; padding'), { row: CELLS }),
    'one baseline': NAME_BOX_TIME(BADGE, { row: `${CELLS}; align-items: baseline` }),
    'one baseline in a row': NAME_BOX_TIME(BADGE, { row: 'align-items: baseline' }),
    'a badge moved off the line, which bridges nothing': NAME_BOX_TIME(BADGE.replace('padding', 'position: relative; top: 60px; padding'), { row: CELLS }),
  };
  for (const [what, html] of Object.entries(lines)) assert.deepEqual(await issuesIn(html), [], what);
});

const DOT = '<svg width="8" height="8"><circle cx="4" cy="4" r="4"></circle></svg>';
const COUNT = '<span id="a" class="small">33</span>';
/** Rows with a text at each end, #b the larger and #a the smaller */
const ENDS = {
  'a label and its value': `<div class="row ends"><span id="b">Pages</span>${COUNT}</div>`,
  'the smaller text first': '<div class="row ends"><span id="a" class="small">Total</span><span id="b">$42</span></div>',
  'a text that fills the row, and one at its end': `<div class="row"><span id="b" style="flex: 1">Pages</span>${COUNT}</div>`,
  'a text pushed to the end': '<div class="row"><span id="b">Pages</span><span id="a" class="small" style="margin-left: auto">33</span></div>',
  'a number at the right of a column of its own': '<div class="row"><span id="b" style="flex: 1">Pages</span><span id="a" class="small" style="width: 120px; text-align: right">33</span></div>',
  'texts at the left of columns of their own': '<div class="row"><span id="b" style="flex: 1">Pages</span><span id="a" class="small" style="flex: 1">33</span></div>',
  'a number in the middle of a column of its own': '<div class="row"><span id="b" style="flex: 1">Pages</span><span id="a" class="small" style="width: 120px; text-align: center">33</span></div>',
  'a time in a row with an unread dot': `<div class="row ends"><span id="b">Pages</span><div class="row">${COUNT}${DOT}</div></div>`,
  'texts in rows of their own, each after an icon': `<div class="row ends"><div class="row">${DOT}<span id="b">Pages</span></div><div class="row">${DOT}${COUNT}</div></div>`,
  'a badge after the first': `<div class="row ends"><div class="row"><span id="b">Pages</span>${BADGE}</div>${COUNT}</div>`,
  'the label of a checkbox': `<div class="row ends"><label class="row"><input type="checkbox"><span id="b">Pages</span></label>${COUNT}</div>`,
  'a link with no box of its own': `<div class="row ends"><a id="b" href="#pages">Pages</a>${COUNT}</div>`,
  'an inline row': `<div class="row ends" style="display: inline-flex; width: 600px"><span id="b">Pages</span>${COUNT}</div>`,
  'a row that runs from right to left': `<div class="row ends" style="flex-direction: row-reverse">${COUNT}<span id="b">Pages</span></div>`,
  'a row that wrapped after its end': `<div class="row ends" style="flex-wrap: wrap"><span id="b">Pages</span>${COUNT}<p style="width: 100%; text-align: center">Every page</p></div>`,
};

test('the two ends of a row are on one line at any distance', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const [said, expected] = [{}, {}];
  for (const [what, html] of Object.entries(ENDS)) {
    said[what] = await issuesIn(html);
    const offset = await probed();
    assert.ok(Math.abs(offset) >= 1, `${what}: the page of this test must have texts on two lines, not ${offset}px apart`);
    const [small, large] = await page.evaluate(() => ['#a', '#b'].map((id) => document.querySelector(id).textContent));
    expected[what] = [`"${small}" sits ${amount(offset)} the line of "${large}" in div`];
  }
  assert.deepEqual(said, expected);
});

const SENTENCE = 'Kenji Sato shared Board pack, December with Maya Okafor and 2 others';

test('how wide the browser draws a sentence decides nothing: the time after it is on its line at every gap', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  for (const between of ['', BADGE]) {
    const [said, expected] = [{}, {}];
    for (const gap of [8, 16, 17, 18.6, 24, 60, 200]) {
      said[gap] = await issuesIn(`<div style="width: max-content; font-size: 16px"><div class="row" style="gap: 8px"><span id="b">${SENTENCE}</span>${between}<span id="a" style="font-size: 10px; margin-left: ${gap - 8}px">7:30</span></div></div>`);
      const offset = await probed();
      assert.ok(Math.abs(offset) >= 1, `the page of this test must have texts on two lines, not ${offset}px apart`);
      expected[gap] = [`"7:30" sits ${amount(offset)} the line of "${SENTENCE.slice(0, 40)}" in div`];
    }
    assert.deepEqual(said, expected, between ? 'with a badge after the sentence' : 'nothing after the sentence');
  }
});

test('the two ends of a row on one baseline are fine, and so are two of one font', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await issuesIn(`<div class="row ends baseline"><span>Pages</span>${COUNT}</div>`), []);
  assert.deepEqual(await issuesIn(`<div class="row ends baseline"><span>Pages</span><div class="row baseline">${COUNT}${DOT}</div></div>`), []);
  assert.deepEqual(await issuesIn('<div class="row ends"><span>Pages</span><span>33</span></div>'), []);
});

test('what stands at the two ends of a row and is not read as one line is left alone', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const cell = 'flex: 1; text-align: center';
  const plain = 'border: 0; background: none; padding: 6px 12px'; // a button or a link of a menu, whose box shows under the pointer
  const under = (size, words) => `<div class="small" style="display: flex; flex-direction: column; align-items: center"><svg width="${size}" height="${size}"></svg><span>${words}</span></div>`;
  const lines = {
    'a sentence that wraps onto two lines': `<div class="row ends" style="width: 600px"><p>${SENTENCE.slice(0, 50)}</p>${COUNT}</div>`,
    'a name over a role, and a time': '<div class="row ends"><div class="small"><p>Kenji Sato</p><p>Finance</p></div><span>7:30</span></div>',
    'a heading over a note and a figure, both from the top of the row': '<div class="row ends" style="align-items: flex-start"><div><p>Growth plan</p><p class="small">Billed monthly</p></div><span class="small">$149</span></div>',
    'a side of two lines at the other end': '<div class="row ends"><span>Pages</span><p class="small">Every page<br>of the site</p></div>',
    'a text of two lines between them': `<div class="row ends"><span>Pages</span><p class="small">Every page<br>of the site</p>${COUNT}</div>`,
    'a row that wrapped between them': '<div class="row ends" style="flex-wrap: wrap; width: 400px"><span style="width: 300px">Pages</span><span class="small" style="width: 300px; text-align: right">33</span></div>',
    'cells of a grid': `<div style="display: grid; grid-template-columns: 1fr 1fr; align-items: center"><span>Pages</span>${COUNT}</div>`,
    'cells of a table': `<table style="width: 100%"><tbody><tr><td style="vertical-align: middle">Pages</td><td style="vertical-align: middle">${COUNT}</td></tr></tbody></table>`,
    'cells of equal width that each center their text': `<div class="row"><div style="${cell}">Bright</div><div class="small" style="${cell}">Pinecrest</div></div>`,
    'a badge': '<div class="row ends"><span>Pages</span><span class="small" style="background: gold; padding: 4px 10px">New</span></div>',
    'an outlined button': '<div class="row ends"><span>Pages</span><button class="small" style="background: none; border: 1px solid gray; padding: 6px 12px">Add</button></div>',
    'a button that shows its box under the pointer': `<div class="row ends"><span>Pages</span><button class="small" style="${plain}">Add</button></div>`,
    'one choice of a few, a label with a padding': `<div class="row ends"><span>Pages</span><label class="small" style="${plain}"><input type="radio" style="position: absolute; opacity: 0">Month</label></div>`,
    'the logo and the menu of a header bar': `<header class="row ends"><a href="#home">Fieldnote</a><nav class="row"><a href="#docs" class="small" style="${plain}">Docs</a><button class="small" style="${plain}">Sign in</button></nav></header>`,
    'checkboxes of two sizes, each with its label': '<div class="row" style="gap: 40px"><label class="row small"><input type="checkbox">Small</label><label class="row"><input type="checkbox">Large</label></div>',
    'a search field between them': `<div class="row ends"><span>Pages</span><input type="search" aria-label="Search">${COUNT}</div>`,
    'the words under two pictures': `<div class="row ends">${under(40, 'Outline')}${under(46, 'Filled')}</div>`,
    'a count in the corner of the row, which is no part of it': '<div class="row" style="position: relative"><span>Pages</span><span class="small" style="position: absolute; top: 0; right: 0">33</span></div>',
  };
  const quiet = Object.fromEntries(Object.keys(lines).map((what) => [what, []]));
  const said = {};
  for (const [what, html] of Object.entries(lines)) said[what] = await issuesIn(html);
  assert.deepEqual(said, quiet);
});

test('a text nobody sees is not compared', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  for (const hidden of ['display: none', 'visibility: hidden', 'opacity: 0', 'color: transparent', 'width: 0; overflow: hidden']) {
    assert.deepEqual(await issuesIn(`<div class="row"><span>Pages</span><span class="small" style="${hidden}">33</span></div>`), [], hidden);
  }
  assert.deepEqual(await issuesIn('<div class="row"><span class="small sr-only">Kind:</span><span>Pages</span></div>'), []);
});

test('texts that are not read as one line may stand where they like', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const lines = {
    'two lines next to one': '<div class="row"><span>Pages</span><p class="small">Every page<br>of the site</p></div>',
    'a text that wrapped next to one that did not': '<div class="row"><span>Pages</span><p class="small" style="width: 80px">Every page of the site</p></div>',
    'a name and a role under each other': '<div class="row"><div class="small"><p>Ana Diaz</p><p>Design</p></div><span>Lisbon</span></div>',
    'a row that wrapped': '<div class="row" style="flex-wrap: wrap; width: 120px"><span>Pages</span><span class="small">Sections</span></div>',
    'names centered in cells of a grid': '<div style="display: grid; grid-template-columns: 116px 116px; align-items: center; text-align: center"><span>Bright</span><span class="small">Pinecrest</span></div>',
    'a footnote mark': '<p>Pages<sup>1</sup> and H<sub>2</sub>O</p>',
  };
  for (const [what, html] of Object.entries(lines)) assert.deepEqual(await issuesIn(html), [], what);
});

test('a label in a column of its own reads as one line with its value', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const label = '<span class="small" style="width: 64px">HEX</span><span>#2563eb</span>';
  for (const html of [`<div class="row">${label}</div>`, `<div class="row" style="${CELLS}">${label}</div>`]) {
    const [issue] = await issuesIn(html);
    assert.match(issue, /^"HEX" sits [\d.]+px (above|below) the line of "#2563eb" in div$/);
  }
});

test('a block drawn at half its size is off by as much as at its own size', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const row = '<div class="row"><span>Pages</span><span class="small">33</span></div>';
  const whole = await issuesIn(row);
  assert.equal(whole.length, 1);
  assert.deepEqual(await issuesIn(`<div style="transform: scale(0.5)">${row}</div>`), whole);
});

test('reading the lines leaves the page as it was', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  await issuesIn('<div class="row vane-row"><span>Pages</span><span class="small">33</span></div>');
  const changes = await page.evaluate(`(async () => {
    const main = document.querySelector('main');
    const [before, changes] = [document.documentElement.outerHTML, []];
    new MutationObserver((records) => changes.push(...records.map((r) => r.type))).observe(main, { subtree: true, childList: true, attributes: true, characterData: true });
    const pairs = (${readLines})();
    await new Promise(requestAnimationFrame);
    if (pairs.length !== 1) changes.push(pairs.length + ' pairs');
    if (document.documentElement.outerHTML !== before) changes.push('the markup is another');
    return changes;
  })()`);
  assert.deepEqual(changes, []);
});
