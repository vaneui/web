// The code check of the interaction audit (scripts/interaction-audit.mjs) in a real Chromium, on
// small block pages served here, so it runs without a build of the site: a page whose long code
// opens, closes and prints as a reader needs passes, and each way it can go wrong is reported. The
// page below is written without the site's markup or classes, so the check cannot lean on either: it
// shares only `.token-line`, the class the highlighter gives a line of code. Needs Chromium
// (./chromium.mjs): skipped without one, except in CI.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { auditInteractions, longCode, noScript } from '../interaction-audit.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

/** A word of its own for every line: "wordaab" */
const word = (i) => `word${[676, 26, 1].map((n) => String.fromCharCode(97 + (Math.floor(i / n) % 26))).join('')}`;

/** `count` lines of code: a long one that needs a sideways scroll in each part, and some blank ones */
const codeLines = (count) => Array.from({ length: count }, (_, i) => {
  if (i % 9 === 4 && i < count - 1) return '';
  return `const item${i + 1} = "${word(i)}${i === 6 || i === 30 ? ` ${'and a long text '.repeat(12)}end` : ''}";`;
});

const drawn = (lines) => lines.map((line) => `<div class="token-line"><span>${line || '\n'}</span></div>`).join('');

// Collapsed by the stylesheet until the script has run, open without JavaScript and on paper. The
// code is dark in both schemes, as on the site; the bar with the button follows the scheme.
const CSS = `
  body { margin: 0; font: 16px/1.5 sans-serif; background: #fff; color: #111; }
  header { position: sticky; top: 0; z-index: 2; height: 56px; background: #eee; }
  iframe { display: block; width: 100%; height: 320px; border: 0; }
  main { padding: 0 16px; }
  .tall { height: 2400px; }
  .frame { border: 1px solid #888; }
  .sideways { overflow-x: auto; }
  pre { margin: 0; padding: 16px; font: 14px/20px monospace; background: #0b0e14; color: #ddd; }
  pre:focus-visible { outline: 2px solid; outline-offset: -2px; }
  .bar { position: sticky; bottom: 0; padding: 8px; background: #fff; }
  .bar button { border: 1px solid; padding: 4px 8px; font: inherit; background: #fff; color: #333; }
  .rest { display: none; }
  .frame:not([data-open=true]) pre { mask-image: linear-gradient(to top, transparent, black 80px); }
  @media (prefers-color-scheme: dark) {
    body, .bar, .bar button { background: #111; color: #eee; }
    header { background: #222; }
  }`;
const WITHOUT_JS = `
  @media (scripting: none) {
    .rest { display: block; }
    .bar { display: none; }
    .frame:not([data-open=true]) pre { mask-image: none; }
  }`;
// `!important`: the script sets the display of the hidden lines on the element itself
const ALL_ON_PAPER = '.rest { display: block !important; content-visibility: visible !important; }';
const NO_BAR_ON_PAPER = '.bar { display: none; }';
const NO_FADE_ON_PAPER = '.frame:not([data-open=true]) pre { mask-image: none; }';
const ON_PAPER = [ALL_ON_PAPER, NO_BAR_ON_PAPER, NO_FADE_ON_PAPER];

// Served as a file, so the check can hold it back as it holds back the site's. `wrong` names what
// this page does wrong.
const SCRIPT = `(() => {
  // Stands in for React's hydration: the audit waits for a __reactProps$ key on a control
  for (const el of document.querySelectorAll('a, button')) el.__reactProps$test = {};
  const wrong = window.WRONG;
  const rest = document.querySelector('.rest');
  const toggle = document.querySelector('.bar button');
  const lines = () => [...document.querySelectorAll('.frame .token-line')];
  let open = false;
  const show = (next) => {
    open = next;
    if (wrong === 'display-none') rest.style.display = open ? 'block' : 'none';
    else if (wrong === 'keeps-height') Object.assign(rest.style, { display: 'block', visibility: open ? 'visible' : 'hidden' });
    else {
      rest.style.display = 'block';
      if (open) rest.removeAttribute('hidden');
      else rest.setAttribute('hidden', 'until-found');
    }
    document.querySelector('.frame').dataset.open = open;
    if (wrong !== 'keeps-label') toggle.textContent = open ? 'Show less' : wrong === 'miscounts' ? 'Show all 100 lines' : 'Show all ' + lines().length + ' lines';
    toggle.setAttribute('aria-expanded', open);
  };
  if (toggle) {
    show(false);
    toggle.addEventListener('click', () => {
      const y = toggle.getBoundingClientRect().top;
      show(!open);
      if (wrong === 'jumps' && open) document.querySelector('.frame').scrollIntoView();
      if (wrong === 'loses-focus') toggle.blur();
      // Closed, the button stays where the reader pressed it, with the code above it
      if (!open && wrong === 'under-header') scrollBy(0, toggle.getBoundingClientRect().top);
      else if (!open && wrong !== 'strands') scrollBy(0, toggle.getBoundingClientRect().top - y);
    });
    if (wrong !== 'deaf') rest.addEventListener('beforematch', () => show(true));
  }
  document.querySelector('.copy').addEventListener('click', () => {
    const taken = lines().filter((line) => wrong !== 'short-copy' || line.checkVisibility());
    navigator.clipboard.writeText(taken.map((line) => line.textContent.replace(/\\n$/, '')).join('\\n') + '\\n')
      .then(() => { document.querySelector('[role=status]').textContent = 'Code copied'; });
  });
})();`;

/**
 * A block page: the preview, the code and more page below it.
 * @param {object} [options]
 * @param {number} [options.count] the lines of code
 * @param {string} [options.wrong] what the script does wrong (SCRIPT)
 * @param {string} [options.css] rules after the page's own
 * @param {boolean} [options.withoutJs] whether the stylesheet opens the code without JavaScript
 * @param {string[]} [options.onPaper] the print rules, which open the code on paper unless given
 * @param {boolean} [options.toggle] whether the code has the button (and is collapsed)
 * @param {boolean} [options.barInside] the button's bar inside the box that scrolls sideways
 * @param {string} [options.inline] an inline script
 * @param {string} [options.after] markup after the code box
 */
const blockPage = ({ count = 120, wrong = '', css = '', withoutJs = true, onPaper = ON_PAPER, toggle = true, barInside = false, inline = '', after = '' } = {}) => {
  const lines = codeLines(count);
  const bar = toggle ? `<div class="bar"><button type="button" aria-expanded="false" aria-controls="rest">Show all ${wrong === 'miscounts' ? 100 : count} lines</button></div>` : '';
  const code = toggle ? `${drawn(lines.slice(0, 20))}<div class="rest" id="rest">${drawn(lines.slice(20))}</div>` : drawn(lines);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Code check</title>
<link rel="icon" href="data:,">
<style>${CSS}${toggle ? '' : '.frame:not([data-open=true]) pre { mask-image: none; }'}${withoutJs ? WITHOUT_JS : ''}
  @media print { ${onPaper.join(' ')} }${css}</style>
</head>
<body>
<header><a href="/">Home</a></header>
<main>
<iframe src="/preview" title="Block preview"></iframe>
<div class="frame">
<button type="button" class="copy">Copy</button> <span role="status"></span>
<div class="sideways"><pre tabindex="0"><code>${code}</code></pre>${barInside ? bar : ''}</div>
${barInside ? '' : bar}
</div>${after}
<div class="tall"><a href="#next">Next block</a></div>
</main>
<footer><a href="#end">Footer</a></footer>
<script>window.WRONG = ${JSON.stringify(wrong)};${inline}</script>
<script src="/code-box.js"></script>
</body>
</html>`;
};

/** The issue at each width the check opens; a RegExp stands for an issue that holds a measured number */
const everyWidth = (...issues) => ['1280px', '375px dark', '320px'].flatMap((width) => issues.map((issue) => (
  issue instanceof RegExp ? new RegExp(`^${width}: code: ${issue.source}$`) : `${width}: code: ${issue}`)));

/**
 * The wrong pages: what is wrong with each, the page, and all the issues the check must report, in order
 * @type {{ name: string, path: string, page: Parameters<typeof blockPage>[0], issues: (string | RegExp)[] }[]}
 */
const WRONG = [
  {
    name: 'long code that is not collapsed at all',
    path: '/blocks/all-open',
    page: { toggle: false },
    issues: ['1280px: code: 120 of 120 lines show, and there is no "Show all 120 lines" button'],
  },
  {
    name: 'a button that loses keyboard focus',
    path: '/blocks/loses-focus',
    page: { wrong: 'loses-focus' },
    issues: everyWidth('after Enter opens it, the button has lost focus'),
  },
  {
    name: 'a button that ends up off the screen when the code opens',
    path: '/blocks/off-screen',
    page: { css: '.bar { position: static; }' },
    issues: everyWidth(
      /after Enter opens it, the button is off the screen or covered, at y \d{4}/,
      'open, the button does not stay on the screen while the code scrolls sideways',
      'open, the button is not on the screen at line 60, so closing it takes a scroll to the end',
    ),
  },
  {
    name: 'a button under the sticky header after the code closes',
    path: '/blocks/under-header',
    page: { wrong: 'under-header' },
    issues: everyWidth(/after Space closes it at line 60, the button is off the screen or covered, at y \d\d/, 'after Space closes it at line 60, no line of the code is on the screen'),
  },
  {
    name: 'code that moves under the reader when it opens',
    path: '/blocks/jumps',
    page: { wrong: 'jumps' },
    issues: everyWidth(/after Enter opens it, the first line moves by -?\d+px/),
  },
  {
    name: 'code that leaves the reader further down the page when it closes',
    path: '/blocks/strands',
    page: { wrong: 'strands' },
    issues: everyWidth(/after Space closes it at line 60, the button is off the screen or covered, at y -\d+/, 'after Space closes it at line 60, no line of the code is on the screen'),
  },
  {
    name: 'a button that keeps its label',
    path: '/blocks/keeps-label',
    page: { wrong: 'keeps-label' },
    issues: everyWidth('after Enter opens it, the button says "Show all 120 lines", not "Show less"'),
  },
  {
    name: 'a button that counts the lines wrong',
    path: '/blocks/miscounts',
    page: { wrong: 'miscounts' },
    issues: everyWidth('at the start, the button says "Show all 100 lines", not "Show all 120 lines"'),
  },
  {
    name: 'a button that names the wrong element',
    path: '/blocks/names-nothing',
    page: { inline: 'document.querySelector(".bar button").setAttribute("aria-controls", "nowhere");' },
    issues: everyWidth("at the start, the button's aria-controls does not name the element that holds the lines after the 20th"),
  },
  {
    name: 'a button that takes a click and no key',
    path: '/blocks/click-only',
    page: { inline: 'document.querySelector(".bar button").addEventListener("keydown", (e) => e.preventDefault());' },
    issues: everyWidth('collapsed, Enter on "Show all 120 lines" does not open the code'),
  },
  {
    name: 'lines that are only cut off, so a screen reader reads all of them',
    path: '/blocks/clipped',
    page: { css: '.rest { display: block !important; content-visibility: visible !important; } .frame:not([data-open=true]) .sideways { max-height: 420px; overflow-y: hidden; }' },
    issues: [
      ...everyWidth(/at the start, 2\d lines show and a screen reader reads 120, not the first 20 of 120/),
      // cut off on paper as well
      "1280px: code: printed before the page's scripts run, paper gets 20 lines of code, not the 120 of the file once each",
    ],
  },
  {
    name: 'hidden lines that leave a hole as tall as they are',
    path: '/blocks/keeps-height',
    page: { wrong: 'keeps-height' },
    issues: everyWidth(/at the start, the hidden lines keep their height: 1\d empty lines above the button/),
  },
  {
    name: 'code that shows in full until the script runs',
    path: '/blocks/folds-late',
    page: { css: '.rest { display: block; }' },
    issues: ["1280px: code: until the page's scripts run, 120 of 120 lines show, not the first 20"],
  },
  {
    name: "collapsed lines the browser's search cannot find",
    path: '/blocks/not-findable',
    page: { wrong: 'display-none' },
    issues: everyWidth(`collapsed, line 120 is hidden from the browser's search (for "${word(119)}")`),
  },
  {
    name: 'a search that opens the code while the button still says it is closed',
    path: '/blocks/deaf',
    page: { wrong: 'deaf' },
    issues: everyWidth(
      'after the browser\'s search opens it, the button says "Show all 120 lines", not "Show less"',
      "after the browser's search opens it, the button's aria-expanded is false",
      // a press then opens what is open already
      'open after a search, Enter on "Show all 120 lines" does not close the code',
    ),
  },
  {
    name: 'a copy of only the lines that show',
    path: '/blocks/short-copy',
    page: { wrong: 'short-copy' },
    issues: everyWidth('collapsed, Copy takes 20 of the 120 lines'),
  },
  {
    name: 'collapsed code that ends without a fade',
    path: '/blocks/no-fade',
    page: { css: '.frame:not([data-open=true]) pre { mask-image: none; }' },
    issues: everyWidth('collapsed, line 20 does not fade out, so nothing shows that the code goes on'),
  },
  {
    name: 'a fade that stays over the open code',
    path: '/blocks/stays-faded',
    page: { css: '.frame[data-open=true] pre { mask-image: linear-gradient(to top, transparent, black 80px); }' },
    issues: everyWidth('open, line 120 is faded out', 'printed open, line 120 is faded out on paper'),
  },
  {
    name: 'a label that cannot be read in dark',
    path: '/blocks/dim-in-dark',
    page: { css: '@media (prefers-color-scheme: dark) { .bar button { color: #555; } }' },
    issues: [/^375px dark: code: collapsed, the button's label has a contrast of 2\.\d\d:1$/],
  },
  {
    name: 'a page that scrolls sideways on a phone when the code opens',
    path: '/blocks/too-wide',
    page: { css: '.frame[data-open=true]::after { content: ""; display: block; width: 450px; height: 1px; }' },
    issues: [
      /^375px dark: code: after Enter opens it, the page scrolls sideways by \d+px$/,
      /^320px: code: after Enter opens it, the page scrolls sideways by \d+px$/,
    ],
  },
  {
    name: 'a button inside the box that scrolls sideways',
    path: '/blocks/bar-inside',
    page: { barInside: true },
    // that box is also as tall as the code, so the button does not stick to the screen's bottom
    issues: everyWidth(
      'collapsed, the button does not stay on the screen while the code scrolls sideways',
      /after Enter opens it, the button is off the screen or covered, at y \d{4}/,
      'open, the button is not on the screen at line 60, so closing it takes a scroll to the end',
    ),
  },
  {
    name: 'an error in the console, as React logs when the markup it hydrates differs',
    path: '/blocks/noisy',
    page: { inline: 'console.error("Hydration failed");' },
    issues: everyWidth('console error: Hydration failed'),
  },
];

const WRONG_WITHOUT_JS = [
  {
    name: 'lines hidden for good',
    path: '/blocks/closed-without-js',
    page: { withoutJs: false, css: '@media (scripting: none) { .bar { display: none; } .frame:not([data-open=true]) pre { mask-image: none; } }' },
    issues: ['no-js: 20 of the 120 lines of code show without JavaScript'],
  },
  {
    name: 'a button that does nothing',
    path: '/blocks/button-without-js',
    page: { css: '@media (scripting: none) { .bar { display: block; } }' },
    issues: ['no-js: "Show all 120 lines" shows without JavaScript, where it does nothing'],
  },
  {
    name: 'a fade over the end of the code',
    path: '/blocks/fade-without-js',
    page: { css: '@media (scripting: none) { .frame:not([data-open=true]) pre { mask-image: linear-gradient(to top, transparent, black 80px); } }' },
    issues: ['no-js: line 120 of the code is faded out without JavaScript'],
  },
];

/** The issue in each state the check prints from; until the page's scripts run, at 1280px only */
const COLLAPSED = 'printed collapsed';
const OPEN = 'printed open';
const EARLY = "1280px: code: printed before the page's scripts run";

/** What goes wrong on paper while the page works on the screen, as in WRONG */
const WRONG_ON_PAPER = [
  {
    name: 'code that prints as it is on the screen, collapsed or with a button over it',
    path: '/blocks/prints-the-screen',
    page: { onPaper: [] },
    issues: [
      ...everyWidth(
        `${COLLAPSED}, paper gets 20 lines of code, not the 120 of the file once each`,
        `${COLLAPSED}, "Show all 120 lines" is on paper, where nobody can press it`,
        `${COLLAPSED}, line 20 is faded out on paper`,
        `${OPEN}, "Show less" is on paper, where nobody can press it`,
      ),
      `${EARLY}, paper gets 20 lines of code, not the 120 of the file once each`,
      `${EARLY}, "Show all 120 lines" is on paper, where nobody can press it`,
      `${EARLY}, line 20 is faded out on paper`,
    ],
  },
  {
    name: 'a button that is left out only while the code is collapsed',
    path: '/blocks/prints-show-less',
    page: { onPaper: [ALL_ON_PAPER, NO_FADE_ON_PAPER, '.frame:not([data-open=true]) .bar { display: none; }'] },
    issues: everyWidth(`${OPEN}, "Show less" is on paper, where nobody can press it`),
  },
  {
    name: 'an empty bar over the code where the button was',
    path: '/blocks/prints-empty-bar',
    page: { onPaper: [ALL_ON_PAPER, NO_FADE_ON_PAPER, '.bar button { visibility: hidden; }'] },
    issues: [
      ...everyWidth(new RegExp(`${COLLAPSED}, the empty bar of the button is on paper, \\d\\dpx tall`)),
      new RegExp(`^${EARLY}, the empty bar of the button is on paper, \\d\\dpx tall$`),
    ],
  },
  {
    name: 'a fade in the middle of the printed file',
    path: '/blocks/prints-the-fade',
    page: { onPaper: [ALL_ON_PAPER, NO_BAR_ON_PAPER, NO_FADE_ON_PAPER, '.frame:not([data-open=true]) .token-line:nth-child(20) { mask-image: linear-gradient(to top, transparent, black); }'] },
    issues: [...everyWidth(`${COLLAPSED}, line 20 is faded out on paper`), `${EARLY}, line 20 is faded out on paper`],
  },
  {
    name: 'hidden lines that get their room on paper and stay blank',
    path: '/blocks/prints-blank',
    // hidden="until-found" is content-visibility: hidden, which `display` does not undo
    page: { onPaper: ['.rest { display: block; }', NO_BAR_ON_PAPER, NO_FADE_ON_PAPER], css: '@media print { .rest[hidden] { min-height: 2000px; } }' },
    issues: everyWidth(`${COLLAPSED}, paper gets 20 lines of code, not the 120 of the file once each`),
  },
  {
    name: 'hidden lines that print only once the script has run',
    path: '/blocks/prints-late',
    page: { onPaper: ['.rest { content-visibility: visible !important; }', NO_BAR_ON_PAPER, NO_FADE_ON_PAPER] },
    issues: [`${EARLY}, paper gets 20 lines of code, not the 120 of the file once each`],
  },
  {
    name: 'code cut off at the height of a screen',
    path: '/blocks/prints-one-screen',
    page: { css: '@media print { .sideways { max-height: 616px; overflow-y: hidden; } }' },
    issues: [
      ...everyWidth(`${COLLAPSED}, paper gets 30 lines of code, not the 120 of the file once each`),
      `${EARLY}, paper gets 30 lines of code, not the 120 of the file once each`,
    ],
  },
  {
    name: 'a copy of the file for paper next to the code itself',
    path: '/blocks/prints-twice',
    page: { css: '.copy-for-paper { display: none; } @media print { .copy-for-paper { display: block; } }', after: `<div class="copy-for-paper">${drawn(codeLines(120))}</div>` },
    issues: [
      ...everyWidth(`${COLLAPSED}, paper gets 240 lines of code, not the 120 of the file once each`),
      `${EARLY}, paper gets 240 lines of code, not the 120 of the file once each`,
    ],
  },
  {
    name: 'code that opens to be printed and stays open',
    path: '/blocks/stays-open',
    page: { inline: 'addEventListener("beforeprint", () => { const b = document.querySelector(".bar button"); if (b.getAttribute("aria-expanded") === "false") b.click(); });' },
    issues: everyWidth(
      'after printing it collapsed, 120 lines show and a screen reader reads 120, not the first 20 of 120',
      'after printing it collapsed, the button says "Show less", not "Show all 120 lines"',
      "after printing it collapsed, the button's aria-expanded is true",
    ),
  },
  {
    name: 'short code cut off on paper',
    path: '/blocks/prints-short-code',
    page: { count: 30, toggle: false, css: '@media print { .sideways { max-height: 216px; overflow-y: hidden; } }' },
    issues: ['1280px: code: printed, paper gets 10 lines of code, not the 30 of the file once each'],
  },
];

const PAGES = {
  '/preview': '<!doctype html><html lang="en"><title>Preview</title><div data-block-root>A block</div></html>',
  '/blocks/right': blockPage(),
  '/blocks/just-long': blockPage({ count: 41 }),
  '/blocks/wrong-twice': blockPage({ wrong: 'miscounts', withoutJs: false, css: '@media (scripting: none) { .bar { display: none; } .frame:not([data-open=true]) pre { mask-image: none; } }' }),
  '/blocks/short': blockPage({ count: 40, toggle: false }),
  ...Object.fromEntries([...WRONG, ...WRONG_ON_PAPER, ...WRONG_WITHOUT_JS].map(({ path, page }) => [path, blockPage(page)])),
};

let server;
let base;
let browser;
let unavailable = '';

before(async () => {
  server = http.createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    const script = pathname === '/code-box.js';
    const body = script ? SCRIPT : PAGES[pathname];
    res.writeHead(body ? 200 : 404, { 'content-type': `text/${script ? 'javascript' : 'html'}; charset=utf-8` });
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

/** Each issue is the expected one, in order */
function assertIssues(issues, expected) {
  assert.equal(issues.length, expected.length, `reported:\n${issues.join('\n')}\nexpected:\n${expected.join('\n')}`);
  issues.forEach((issue, i) => (expected[i] instanceof RegExp ? assert.match(issue, expected[i]) : assert.equal(issue, expected[i])));
}

test('long code that opens, closes and prints as a reader needs passes every check of the audit', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await auditInteractions(browser, base, '/blocks/right'), []);
});

test('the audit runs both checks, with and without JavaScript', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await auditInteractions(browser, base, '/blocks/wrong-twice'), [
    ...everyWidth('at the start, the button says "Show all 100 lines", not "Show all 120 lines"'),
    'no-js: 20 of the 120 lines of code show without JavaScript',
  ]);
});

test('41 lines, one more than stays open, pass; 40 lines have no toggle and are only printed', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await longCode(browser, base, '/blocks/just-long'), []);
  assert.deepEqual(await longCode(browser, base, '/blocks/short'), []);
  assert.deepEqual(await noScript(browser, base, '/blocks/short'), []);
});

describe('a page is reported for', { concurrency: 4 }, () => {
  for (const { name, path, issues } of WRONG) {
    test(name, { timeout: 120_000 }, async (t) => {
      if (skipWithoutChromium(t, unavailable)) return;
      assertIssues(await longCode(browser, base, path), issues);
    });
  }
});

describe('on paper a page is reported for', { concurrency: 4 }, () => {
  for (const { name, path, issues } of WRONG_ON_PAPER) {
    test(name, { timeout: 120_000 }, async (t) => {
      if (skipWithoutChromium(t, unavailable)) return;
      assertIssues(await longCode(browser, base, path), issues);
    });
  }
});

describe('without JavaScript a page is reported for', { concurrency: 3 }, () => {
  for (const { name, path, issues } of WRONG_WITHOUT_JS) {
    test(name, { timeout: 60_000 }, async (t) => {
      if (skipWithoutChromium(t, unavailable)) return;
      assertIssues(await noScript(browser, base, path), issues);
    });
  }
});
