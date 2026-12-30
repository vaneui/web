// The boxes here have sizes set by hand, so how far a part is off its row follows from the page of the test alone.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readRows, rowIssues } from '../audit-site.mjs';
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
  body { margin: 0; font: 14px/20px sans-serif; }
  ul { margin: 0; padding: 0; list-style: none; }
  p { margin: 0; }
  code { font: 14px/20px sans-serif; overflow-wrap: anywhere; }
  li, .row { display: grid; grid-template-columns: 200px 1fr 1fr; gap: 12px; align-items: start; }
  .center { align-items: center; }
  .flex { display: flex; align-items: center; gap: 8px; }
  .top { align-items: flex-start; }
  button { width: 30px; height: 30px; padding: 0; border: 0; background: none; flex: none; }
  .chip { display: block; width: 24px; height: 24px; background: teal; flex: none; }
  .card { border: 1px solid gray; padding: 8px; }
  .card .chip { width: 32px; height: 32px; }
  td, th { vertical-align: top; padding: 8px; }
  .middle td { vertical-align: middle; }
`;

const COPY = '<button type="button" aria-label="Copy var(--ink)"><svg width="14" height="14"><path d="M0 0h14v14z"/></svg></button>';
const CHIP = '<span class="chip" aria-hidden="true"></span>';
const name = (align = '', text = '--ink') => `<div class="flex ${align}"><code>${text}</code>${COPY}</div>`;
const value = (text = '#0a0a0a') => `<div class="flex" style="height: 30px">${CHIP}<span>${text}</span></div>`;
const list = (...rows) => `<ul>${rows.map((row) => `<li>${row}</li>`).join('')}</ul>`;
const table = (rows, more = '') => `<table ${more}><tbody>${rows.map((cells) => `<tr>${cells.map((cell) => (cell.startsWith('<td') ? cell : `<td>${cell}</td>`)).join('')}</tr>`).join('')}</tbody></table>`;

/** What the check says about a page with this content */
async function issuesIn(html, width = 800) {
  await page.setViewportSize({ width, height: 600 });
  await page.setContent(`<!doctype html><html lang="en"><head><title>Rows</title><style>${STYLE}</style></head><body><main>${html}</main></body></html>`);
  return rowIssues(await page.evaluate(readRows));
}

test('a token\'s name, its copy button, the sample and the value on one line are fine', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await issuesIn(list(name() + value(), name() + value('#fafafa'))), []);
  assert.equal((await page.evaluate(readRows)).length, 6, 'the button, the value and its sample are read in each row');
});

test('a copy button below the line of the name is reported, one finding for all the rows it happens in', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const rows = Array.from({ length: 328 }, () => `<div>${name('top')}</div>`);
  assert.deepEqual(await issuesIn(list(...rows)), ['"Copy var(--ink)" sits 5px below the middle of "--ink" in its row (and 327 more like it)']);
});

test('a name from the top of its row beside a taller value is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await issuesIn(list(`<code>--ink</code>${value()}`)), ['"#0a0a0a" sits 5px below the middle of "--ink" in its row']);
  assert.deepEqual(await issuesIn(list(`<code>--ink</code><p style="padding-top: 7px">36/40px</p>`)), ['"36/40px" sits 7px below the middle of "--ink" in its row']);
});

test('a pixel apart is one line in a list of tokens, two are not', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const off = (px) => list(`<code>--ink</code><p style="padding-top: ${px}px">100ms</p>`);
  assert.deepEqual(await issuesIn(off(1)), []);
  assert.deepEqual(await issuesIn(off(2)), ['"100ms" sits 2px below the middle of "--ink" in its row']);
});

test('the copy button stays on the first line of a name that wraps', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const long = '--color-background-filled-hover-secondary';
  const [issue, ...more] = await issuesIn(list(name('', long)));
  assert.deepEqual(more, []);
  assert.match(issue, /^"Copy var\(--ink\)" sits 1\dpx below the middle of "--color-background-filled-hover-secondar" in its row$/);
  assert.deepEqual(await issuesIn(list(name('top', long).replace('<button', '<button style="margin-top: -5px"'))), []);
});

test('a value under its name, as on a phone, is held to nothing but its own sample', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await issuesIn(`<style>li { grid-template-columns: 1fr }</style>${list(name() + value())}`, 320), []);
  assert.equal((await issuesIn(`<style>li { grid-template-columns: 1fr }</style>${list(name('top') + value())}`, 320)).length, 1, 'the button is still held to the name');
});

const card = (pad = '') => `<div class="card" style="${pad}"><div class="flex">${CHIP}<div><p>Light</p><p>#155dfc</p></div></div></div>`;
const note = '<p>Links, selected items</p>';

test('a card of two lines is on the line of the name by its first line, by its sample or as a whole', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  for (const [what, html] of Object.entries({
    'its first line': `<div style="padding-top: 9px"><code>--ink</code>${note}${note}</div>${card()}${card()}`,
    'its sample': `<div style="padding-top: 19px"><code>--ink</code>${note}${note}</div>${card()}${card()}`,
    'as a whole': `<div style="align-self: center"><code>--ink</code>${note}</div>${card()}${card()}`,
  })) assert.deepEqual(await issuesIn(list(html)), [], what);
  assert.deepEqual(await issuesIn(list(`<div><code>--ink</code>${note}${note}${note}</div>${card()}${card()}`)), ['"Light" sits 9px below the middle of "--ink" in its row (and 1 more like it)']);
});

test('a value and its note centered as a whole beside the name are no line with it', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const [issue] = await issuesIn(list(`<code style="align-self: center">--ink</code><div><p>#0a0a0a</p>${note}</div>`));
  assert.equal(issue, '"#0a0a0a" sits 10px above the middle of "--ink" in its row');
});

test('the samples of a row that ARIA calls a row are held to its name', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const row = (top) => `<div role="table"><div role="row" class="row"><span role="rowheader" style="padding-top: ${top}px">primary</span><span role="cell">${CHIP}</span><span role="cell">${CHIP}</span></div></div>`;
  assert.deepEqual(await issuesIn(row(2)), []);
  assert.deepEqual(await issuesIn(row(4)), ['the sample sits 2px above the middle of "primary" in its row (and 1 more like it)']);
});

test('a word lower than its table row is reported, and so is one in the next row of the same table', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const low = '<b style="display: inline-block; padding-top: 3px">className</b>';
  assert.deepEqual(await issuesIn(table([['4', 'extraClasses'], ['5', low], ['6', low]])), ['"className" sits 3px below the middle of "5" in its row (and 1 more like it)']);
});

test('what a table does on purpose is left alone', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const person = `<div class="flex"><svg width="32" height="32"><circle cx="16" cy="16" r="16"/></svg><div><p>Ana Diaz</p><p style="font-size: 12px">ana@example.com</p></div></div>`;
  for (const [what, html] of Object.entries({
    'one line in each cell': table([['size', '<code>sm</code>', 'The height of a control'], ['gap', '<code>true</code>', 'Room between the items']]),
    'a description of several lines, from the top': table([['size', 'sm', 'The height<br>of a control<br>and its text']]),
    'a name over an email, and cells centered on both': table([[person, 'Owner', '12 min ago']], 'class="middle"'),
    'a figure on the baseline of its label': table([['<td style="vertical-align: baseline">Revenue</td>', '<td style="vertical-align: baseline"><span style="font-size: 32px; line-height: 40px">$42</span></td>']]),
    'a cell given another size': table([['Metric', '<td style="font-size: 20px; line-height: 28px; padding: 16px">xl cell</td>']]),
    'a checkbox, a field and a menu button': table([['<input type="checkbox" style="margin-top: 6px">', 'Ana Diaz', '<select><option>Member</option></select>', COPY.replace('Copy var(--ink)', 'More')]]),
  })) assert.deepEqual(await issuesIn(html), [], what);
});

test('lists that are no tokens, and prose with code in it, are not read', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  await issuesIn(`${list(`<p>Ana Diaz</p>${value('9:41')}`)}<ol><li style="display: list-item"><code>npm install</code> puts it in the project</li></ol>`);
  assert.deepEqual(await page.evaluate(readRows), []);
});

test('a part nobody sees, and a drawing taller than two lines, are not compared', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const curve = '<svg width="60" height="60"><path d="M0 60L60 0" stroke="blue"/></svg>';
  assert.deepEqual(await issuesIn(list(`${name('top').replace('<button', '<button style="visibility: hidden"')}`)), []);
  assert.deepEqual(await issuesIn(list(`<div class="flex top">${curve}<div><code>--ease</code><p>An ease-out</p></div></div>`)), []);
});
