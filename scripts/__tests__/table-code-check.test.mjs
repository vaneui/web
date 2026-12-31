// Handmade tables in a fixed-width letter, so what breaks and what shows follows from the page of the test alone.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readTableCode, tableCodeIssues } from '../audit-site.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

let browser;
let page;
let unavailable;

before(async () => {
  ({ browser, unavailable } = await launchChromium());
  page = await browser?.newPage({ viewport: { width: 375, height: 600 } });
});
after(() => browser?.close());

const STYLE = `
  body { margin: 0; font: 14px/20px monospace; }
  .view { width: 300px; margin: 0 30px; overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; }
  td, th { padding: 8px 12px; text-align: start; vertical-align: top; }
  code { font: inherit; padding: 0 4px; }
  .whole { white-space: nowrap; }
`;
const code = (text, more = '') => `<code ${more}>${text}</code>`;
const table = (heads, ...rows) => `<div class="vaneui-md"><div class="view"><table><thead><tr>${heads.map((head) => `<th>${head}</th>`).join('')}</tr></thead>`
  + `<tbody>${rows.map((cells) => `<tr>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;

async function read(html, width = 375) {
  await page.setViewportSize({ width, height: 600 });
  await page.setContent(`<!doctype html><html lang="en"><head><title>Tables</title><style>${STYLE}</style></head><body><main>${html}</main></body></html>`);
  return page.evaluate(readTableCode);
}
const issuesIn = async (html, width) => tableCodeIssues(await read(html, width), { width });

const WORDS = 'The color of the page behind every card and every field';
const HOVER = '--color-bg-hover-primary';

test('a name that breaks at its hyphens is reported with its lines, once for a table', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = await issuesIn(table(['Token', 'Used by'], [code(HOVER), WORDS], [code('--color-bg-filled-hover-primary'), WORDS], [code('--ink'), WORDS]));
  assert.equal(issues.length, 1, issues.join('\n'));
  assert.match(issues[0], /^the table "Token, Used by" breaks the code word "--color-bg-(filled-)?hover-primary" over [2-6] lines \(and 1 more in this table\)$/);
});

test('a name in any column, in a heading or inside a link is read, and a name torn between letters', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const narrow = (html) => `<div style="width: 90px">${html}</div>`;
  for (const cell of [`${narrow(`See ${code(HOVER)} for it`)}`, narrow(`<a href="#a">${code(HOVER)}</a>`), narrow(code('useOverlayRegistration', 'style="overflow-wrap: anywhere"'))]) {
    assert.match((await issuesIn(table(['Name', 'Note'], ['Card', cell]))).join(), /^the table "Name, Note" breaks the code word "[^"]+" over [2-6] lines$/, cell);
  }
  assert.match((await issuesIn(table([narrow(code(HOVER)), 'Note'], ['Card', WORDS]))).join(), /breaks the code word "--color-bg-hover-primary"/);
});

test('whole names are fine, also where the table scrolls sideways, and so is code that wraps at its spaces', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await issuesIn(table(['Prop', 'Used by'], [code('--ink', 'class="whole"'), WORDS], [code('--paper', 'class="whole"'), `${WORDS} ${code('flex items-center gap-2 px-3 py-2')}`])), []);
  assert.deepEqual(await issuesIn(table(['Used by', 'Token'], [WORDS, code(`${HOVER}-of-a-filled-card-in-dark`, 'class="whole"')])), []);
  const [{ words }] = await read(table(['Token', 'Used by'], [code('--ink', 'class="whole"'), `${WORDS} ${code('flex items-center gap-2 px-3 py-2')}`]));
  assert.deepEqual(words, [{ text: '--ink', lines: 1 }], 'code with a space is no word');
});

test('code with spaces that cannot wrap is reported, and left alone in a table the site generates', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const html = table(['Prop', 'Classes'], [code('row', 'class="whole"'), code('flex items-center gap-2 px-3 py-2', 'class="whole"')]);
  assert.deepEqual(await issuesIn(html), ['the table "Prop, Classes" keeps the code "flex items-center gap-2 px-3 py-2" from wrapping at its spaces']);
  assert.deepEqual(await issuesIn(html.replace('class="vaneui-md"', '')), []);
});

test('whole names that push the words out of sight are reported where the words show with the names broken', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const heads = ['Token', 'Used by'];
  const long = code('--color-bg-filled-hover-primary', 'class="whole"');
  const [issue, ...others] = await issuesIn(table(heads, [long, WORDS]));
  assert.deepEqual(others, []);
  assert.match(issue, /^the table "Token, Used by" opens with \d+px of the words of "Used by" in sight, for the names in its first column take the room \(\d{2,3}px when they wrap\)$/);
  const [reading] = await read(table(heads, [long, WORDS]));
  assert.ok(reading.sight < 32 && reading.whenWrapped >= 32, JSON.stringify(reading));
  assert.equal(await page.locator('td code').first().getAttribute('style'), null, 'the page is left as it was');
  // On the narrowest phone the words may start past the edge
  assert.deepEqual(await issuesIn(table(heads, [long, WORDS]), 320), []);
});

test('words are not missed where they never fit, where they come first, or where the names leave them room', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const whole = (text) => code(text, 'class="whole"');
  assert.deepEqual(await issuesIn(table(['Token', 'Value', 'Used by'], [whole('--ink'), whole('oklch(62.3% 0.214 259.815)'.replace(/ /g, ',').repeat(2)), WORDS])), [], 'the second column fills the view');
  assert.deepEqual(await issuesIn(table(['Used by', 'Token'], [WORDS, whole('--color-bg-filled-hover-primary')])), []);
  assert.deepEqual(await issuesIn(table(['Token', 'Used by'], [whole('--color-bg'), WORDS])), []);
});

test('a table scrolled sideways is read from its start and left where it was', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const html = table(['Token', 'Used by'], [code('--color-bg-filled', 'class="whole"'), `<div style="width: 400px">${WORDS}</div>`]);
  const [atStart] = await read(html);
  await page.evaluate(() => { document.querySelector('.view').scrollLeft = 120; });
  const [scrolled] = await page.evaluate(readTableCode);
  assert.deepEqual(scrolled, atStart);
  assert.equal(await page.evaluate(() => document.querySelector('.view').scrollLeft), 120);
});
