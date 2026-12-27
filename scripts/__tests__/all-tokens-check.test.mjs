// The interaction pass's checks of the stage 2 reference (scripts/interaction-audit.mjs), in a real
// Chromium on the pages of ./referenceFixture.mjs: the all-tokens list's search (filters by name,
// value and description as the reader types, says the count politely, keeps ?q= and ?group= in the
// URL across Back, opens filtered from a link), its group choice, its copy buttons (a CSS name copies
// var(--name), a token with no CSS name its tokens.json path), and the motion block's Play buttons
// (nothing moves on its own, Play moves and keeps focus, reduced motion moves nothing). A page that
// does each as a reader needs passes; each way it can go wrong is reported. Needs Chromium
// (./chromium.mjs): skipped without one, except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { allTokensSearch, motionPlay, tokenCopy } from '../interaction-audit.mjs';
import { pageHeaders, pageHtml } from './referenceFixture.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

let server;
let base;
let browser;
let unavailable = '';

before(async () => {
  server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const wrong = new Set((url.searchParams.get('wrong') ?? '').split(',').filter(Boolean));
    res.writeHead(200, pageHeaders(wrong));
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

/** Asserts that `issues` has one matching each pattern */
const reports = (issues, ...patterns) => {
  for (const pattern of patterns) assert.ok(issues.some((issue) => pattern.test(issue)), `nothing matches ${pattern}:\n${issues.join('\n') || '(no issues)'}`);
};

test('all-tokens: a search and a group choice a reader can use pass; a page without the list has nothing to check', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await allTokensSearch(browser, base, '/all-tokens'), []);
  assert.deepEqual(await allTokensSearch(browser, base, '/other'), []);
});

test('all-tokens: a search kept out of the URL, by name only, unannounced, or announced assertively is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await allTokensSearch(browser, base, '/all-tokens?wrong=search-no-url'), /typing "duration-slow" \(a name\) does not put \?q=duration-slow in the URL/, /choosing the group "\w+" does not put \?group= in the URL/);
  reports(await allTokensSearch(browser, base, '/all-tokens?wrong=search-name-only'), /typing "#[0-9a-f]{6}" \(a value\) does not show --color-chart-1/, /typing "\w+" \(a description\) does not show --disabled-opacity/);
  reports(await allTokensSearch(browser, base, '/all-tokens?wrong=search-silent'), /typing "duration-slow" \(a name\) does not say how many tokens show \(\d+\) in a live region/);
  reports(await allTokensSearch(browser, base, '/all-tokens?wrong=search-assertive'), /says the count in an assertive live region/);
});

test('all-tokens: a search that finds a row by its own text only, and not by what its group is for or a word that means it, is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // The site's list before the group descriptions and synonyms were searched: "padding" finds no
  // spacing step, "elevation" no shadow, "card" no Card corner
  const issues = await allTokensSearch(browser, base, '/all-tokens?wrong=search-row-only');
  reports(issues,
    /typing "padding" \(a word for what it does\) does not show spacing\.4/,
    /typing "gap" \(a word for what it does\) does not show spacing\.4/,
    /typing "corner" \(a word for what it does\) does not show radius\.surface\.md, radius\.control\.md/,
    /typing "button" \(a word for what it does\) does not show controlHeight\.md/,
    /typing "line height" \(a word for what it does\) does not show typography\.text\.md\.base/,
    /typing "elevation" \(a word for what it does\) does not show --shadow-raised, --shadow-overlay, --shadow-dialog/,
    /typing "card" \(a word for what it does\) does not show --shadow-raised, radius\.surface\.md/,
    /typing "padding" \(a word for what it does\) hides \d+ rows that hold it or whose group does, such as spacing\./,
  );
  // A search that shows the whole list for a word does not narrow it, and shows rows of other groups
  reports(await allTokensSearch(browser, base, '/all-tokens?wrong=search-too-wide'),
    /typing "padding" \(a word for what it does\) hides no row/,
    /typing "elevation" \(a word for what it does\) still shows \d+ rows without it/,
  );
});

test('all-tokens: a group choice that filters nothing, or a page that forgets the search on Back or from a link, is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await allTokensSearch(browser, base, '/all-tokens?wrong=group-ignored'), /choosing the group "\w+" shows rows of .*, not of one group/);
  reports(await allTokensSearch(browser, base, '/all-tokens?wrong=search-ignores-url'), /Back from another page empties the search field/, /a link with \?q=duration-slow opens with "" in the search field/);
});

test('token-copy: a path row copies its path; copying var() of a path is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await tokenCopy(browser, base, '/all-tokens'), []);
  reports(await tokenCopy(browser, base, '/all-tokens?wrong=copy-path-var'), /token-copy: 1280px: the copy button of [a-zA-Z]+\.[\w.-]+ copies "var\([\w.-]+\)", not "[\w.-]+"/);
});

test('motion-play: Play buttons that move a dot, keep focus and stand still with reduced motion pass', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await motionPlay(browser, base, '/motion'), []);
  assert.deepEqual(await motionPlay(browser, base, '/other'), []);
});

test('motion-play: motion on its own, a Play that moves nothing or drops focus, a duration that is not its value, or motion under reduced motion is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  reports(await motionPlay(browser, base, '/motion?wrong=motion-auto'), /with motion, something in the motion block moves before any button is pressed/);
  reports(await motionPlay(browser, base, '/motion?wrong=motion-still'), /pressing "Play duration-fast" moves nothing/);
  reports(await motionPlay(browser, base, '/motion?wrong=motion-blur'), /with motion, pressing "Play duration-fast" loses keyboard focus/);
  reports(await motionPlay(browser, base, '/motion?wrong=duration'), /--transition-duration-fast moves in 200ms, not its 100ms/);
  reports(await motionPlay(browser, base, '/motion?wrong=motion-reduced-moves'), /with reduced motion the button "Play duration-fast" is there and does not say the motion is off/, /with reduced motion pressing "Play duration-fast" moves something/);
});
