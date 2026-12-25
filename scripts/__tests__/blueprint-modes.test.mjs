// The audit's checks of a blueprint drawing where something is not as usual (scripts/audit-site.mjs):
// on paper (auditPrinted), with a larger text size in the browser (auditLargeText), in a browser that
// does not know the `scripting` media feature (auditUnknownScripting), when the page's scripts never
// load (auditLostScripts), while the page comes up (auditArrival), and what a docs page downloads
// (auditDownloads). A small page served here draws a card the right way and passes them all; then it
// breaks one rule at a time. Needs Chromium (./chromium.mjs): skipped without one, except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { WATCH_ARRIVAL, auditArrival, auditBlueprints, auditDownloads, auditLargeText, auditLostScripts, auditPrinted, auditUnknownScripting } from '../audit-site.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

/**
 * Runs in the page: puts the card in the middle, larger where there is room, and marks its padding and its text.
 * The squares of the paper are 12px of the card, which is 20 of them wide and 6 high
 */
function draw(broken) {
  const [figure, subject, lines, labels, caption] = ['figure', '[data-blueprint-subject]', '.lines path', '.labels', 'figcaption'].map((s) => document.querySelector(s));
  const [card, text] = ['.vane-card', '.vane-text'].map((s) => subject.querySelector(s));
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const place = () => {
    const [width, height] = [figure.clientWidth, figure.clientHeight];
    const scale = width < 600 ? 1 : 1.5;
    const [x, y] = [(width - card.offsetWidth * scale) / 2, (height - card.offsetHeight * scale) / 2].map(Math.round);
    subject.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    const paper = () => { figure.style.backgroundPosition = `${x}px ${y}px`; figure.style.backgroundSize = `${12 * scale}px ${12 * scale}px`; };
    if (broken.includes('jump')) setTimeout(paper, 60);
    else paper();
    const padding = parseFloat(getComputedStyle(card).paddingLeft);
    const size = parseFloat(getComputedStyle(text).fontSize);
    lines.setAttribute('d', `M${x} ${y - 12}H${x + padding * scale}`);
    const label = (word, value, measure, of, left) => `<span data-blueprint-label="${word}" data-value="${value}" data-measure="${measure}" data-of="${of}" style="left: ${left}px; top: 8px">${word} <b>${value}</b></span>`;
    labels.innerHTML = label('Padding', padding, 'padding-left', '.vane-card', 8) + label('Text', size, 'font-size', '.vane-text', 8 + 7 * rem);
    labels.style.fontSize = broken.includes('labels') ? '14px' : `${0.875 * rem}px`;
    const times = scale === 1 ? '' : `${scale}×`;
    caption.innerHTML = `<span aria-hidden="true">Card md</span> <span aria-hidden="true" class="times">${times}</span><span class="sr-only">Card md, drawn at ${times ? `${scale} times its size` : 'its real size'}. Padding ${padding}px, Text ${size}px.</span>`;
    figure.toggleAttribute('data-drawn', true);
  };
  // The page is painted before its script draws
  setTimeout(() => {
    new ResizeObserver(place).observe(figure);
    place();
  }, broken.includes('slow') ? 4_000 : 150);
}

const page = (broken) => {
  const breaks = (rule) => broken.includes(rule);
  const middle = 'left: 50%; top: 50%; transform: none; translate: -50% -50%;';
  const css = `
  :root { --lp-mark: #155dfc; }
  body { margin: 0; font: 1rem/1.5 sans-serif; background: #fff; }
  figure { position: relative; overflow: hidden; margin: 0; height: 18rem; ${breaks('pages') ? '' : 'break-inside: avoid;'}
    background: linear-gradient(rgb(0 0 0 / .07) 1px, transparent 1px) -1px -1px / 24px 24px, linear-gradient(90deg, rgb(0 0 0 / .07) 1px, transparent 1px) -1px -1px / 24px 24px; }
  .subject { position: absolute; ${middle} width: ${breaks('width') ? '240px' : '15rem'}; }
  ${breaks('scripting')
    ? '@media (scripting: enabled) { .subject { left: 0; top: 0; translate: none; transform-origin: 0 0; } }'
    : '[data-drawn] .subject { left: 0; top: 0; translate: none; transform-origin: 0 0; }'}
  @media (scripting: enabled) {
    .subject:not([style]) { ${breaks('waits') ? 'visibility: hidden' : breaks('small') ? '' : `animation: late ${breaks('slow') ? 3.6 : 0.5}s step-end both`}; }
    figure:not([data-drawn]) { ${breaks('bare') ? 'background: none' : breaks('small') || breaks('early') ? '' : `animation: blank ${breaks('slow') ? 3.6 : 0.5}s step-end both`}; }
  }
  @keyframes late { from { visibility: hidden; } }
  @keyframes blank { from { background-image: none; } }
  .vane-card { box-sizing: border-box; padding: 1.5rem; background: #eee; }
  .vane-text { margin: 0; font-size: .875rem; line-height: 1.5rem; white-space: nowrap; }
  .lines, .labels { position: absolute; inset: 0; width: 100%; height: 100%; stroke: #7a7a7a; }
  .labels span { position: absolute; padding: 2px 4px; white-space: nowrap; color: #595959; }
  .labels b { color: #000; }
  figcaption { position: absolute; right: 0; bottom: 0; font-size: .75rem; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  @media print {
    ${breaks('lines') ? '' : '.lines, .labels { display: none; }'}
    ${breaks('enlargement') ? '' : '.times { display: none; }'}
    ${breaks('place') ? '' : `[data-drawn] .subject { ${middle.replace('transform: none', 'transform: none !important')} }`}
  }`;
  return { css, html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Card</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/${broken.join()}.css"></head>
<body><main><h1>Card</h1><figure data-blueprint="card">
<div class="subject" data-blueprint-subject inert><div class="vane-card" data-size="md"><p class="vane-text">Sent to the whole team</p></div></div>
<svg class="lines" aria-hidden="true"><path d=""/></svg><div class="labels" aria-hidden="true"></div><figcaption>Card md</figcaption>
</figure><h2>Basic usage</h2></main><script src="/${broken.join()}.js"></script></body></html>` };
};

/** What a docs page loads: the library names its components, the drawing code its labels */
const component = (name) => `export const ${name} = () => {}; ${name}.displayName = "${name}";\n`;
const DOWNLOADS = {
  '/docs/plain': { body: '<h1>Mark</h1>', script: component('Button') },
  '/docs/drawn': { body: '<h1>Chip</h1><figure data-blueprint="chip" data-drawn><b class="vane-chip">Tag</b></figure>', script: `${component('Chip')} const attribute = "data-blueprint-label";` },
  '/docs/plain-with-code': { body: '<h1>Mark</h1>', script: `${component('Button')} const attribute = "data-blueprint-label";` },
  '/docs/plain-with-all': { body: '<h1>Mark</h1>', script: component('Avatar') + component('SegmentedControl') },
  '/docs/drawn-with-all': { body: '<h1>Chip</h1><figure data-blueprint="chip" data-drawn><b class="vane-chip">Tag</b></figure>', script: `${component('Chip')}${component('Avatar')} const attribute = "data-blueprint-label";` },
  '/docs/renamed': { body: '<h1>Chip</h1><figure data-blueprint="chip" data-drawn><b class="vane-chip">Tag</b></figure>', script: 'export {}' },
};

let browser;
let server;
let base;
let unavailable = '';
before(async () => {
  ({ browser, unavailable } = await launchChromium());
  // /drawing/lines,pages is the page that breaks these two rules
  server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const [, name, ending] = /^\/(.*?)(\.\w+)?$/.exec(decodeURIComponent(pathname));
    const docs = DOWNLOADS[`/${name}`];
    const sample = page(name.replace('drawing/', '').split(',').filter(Boolean));
    const [type, body] = ending === '.css' ? ['text/css', sample.css]
      : ending === '.js' ? ['text/javascript', docs ? docs.script : `(${draw})(${JSON.stringify(name.split(','))})`]
        : ['text/html', docs ? `<!doctype html><html lang="en"><title>Docs</title><main>${docs.body}</main><script type="module" src="/${name}.js"></script></html>` : sample.html];
    response.writeHead(200, { 'content-type': type });
    response.end(body);
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await browser?.close();
  server?.close();
});

const TIMEOUTS = { drawTimeout: 1_000, redrawTimeout: 500 };
const url = (broken) => `${base}/drawing/${broken}`;
/** Opens the page as usual and gives its readings at each width, and what `then` finds */
async function usual(broken, widths, then = async () => []) {
  const context = await browser.newContext({ viewport: { width: widths[0], height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(url(broken));
  const byWidth = new Map();
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const { readings, issues } = await auditBlueprints(page, { expected: 'card', width, ...TIMEOUTS });
    assert.deepEqual(issues, [], `the page is wrong at ${width}px, as it is usually shown`);
    byWidth.set(width, readings);
  }
  const issues = await then(page);
  await context.close();
  return { byWidth, issues };
}

test('on paper a drawing is the component alone, at its own size in the middle, on one page', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const printed = async (broken) => (await usual(broken, [1280], auditPrinted)).issues;
  const [right, lines, enlargement, place, pages] = await Promise.all(['', 'lines', 'enlargement', 'place', 'pages'].map(printed));
  assert.deepEqual(right, []);
  assert.deepEqual(lines, ['blueprint card: in print the lines still show', 'blueprint card: in print the labels still show']);
  assert.deepEqual(enlargement, ['blueprint card: in print its caption still gives the enlargement: "Card md 1.5×"']);
  assert.deepEqual(place, ['blueprint card: in print the component is 1.5 times its size']);
  assert.deepEqual(pages, ['blueprint card: in print it can break across two pages (break-inside)']);
});

test('with a larger text size the component stays whole and the labels grow with it', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const large = async (broken) => auditLargeText(browser, url(broken), (await usual(broken, [1280, 375])).byWidth, TIMEOUTS);
  const [right, labels, width] = await Promise.all(['', 'labels', 'width'].map(large));
  assert.deepEqual(right, []);
  assert.deepEqual(labels, [1280, 375].map((width) => `${width}px: with 24px text blueprint card: its labels stay at 14px`));
  assert.deepEqual(width, [1280, 375].map((width) => `${width}px: with 24px text blueprint card: the component is not whole: "Sent to the whole team" sticks out of the box around it`));
});

test('the component sits inside its lines without the scripting media feature, which may only hide it until then', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const [right, scripting] = await Promise.all(['', 'scripting'].map((broken) => auditUnknownScripting(browser, url(broken), TIMEOUTS)));
  assert.deepEqual(right, []);
  assert.ok(scripting.some((issue) => /^1280px: in a browser without the scripting media feature blueprint card: no line lies along what the label "Padding" measures: the nearest is \d/.test(issue)), scripting.join('\n'));
});

test('when the scripts never load the component shows in the middle, at its own size', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const [right, waits, scripting, bare] = await Promise.all(['', 'waits', 'scripting', 'bare'].map((broken) => auditLostScripts(browser, url(broken))));
  assert.deepEqual(right, []);
  assert.deepEqual(bare, ["1280px: when the page's scripts do not load blueprint card: its paper has no squares"]);
  assert.deepEqual(waits, ["1280px: when the page's scripts do not load blueprint card: the component does not show in its box"]);
  assert.match(scripting.join(), /^1280px: when the page's scripts do not load blueprint card: the component is \d+px across and \d+px down from the middle of its box$/);
});

test('the squares of the paper come with the component, and are the right ones from the start', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const arrival = async (broken) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.addInitScript(WATCH_ARRIVAL);
    await page.goto(url(broken));
    await page.waitForSelector('[data-drawn]');
    await page.waitForTimeout(400);
    const issues = await auditArrival(page);
    await page.close();
    return issues;
  };
  // `slow`: the component and plain squares show after all, and then the script comes
  const [right, slow, early, small, jump] = await Promise.all(['', 'slow', 'early', 'small', 'jump'].map(arrival));
  assert.deepEqual(right, []);
  assert.deepEqual(slow, []);
  const before = ['blueprint card: while the page loads its paper shows squares before the component is in its place'];
  assert.deepEqual(early, before);
  assert.deepEqual(small, before);
  assert.deepEqual(jump, ['blueprint card: while the page loads its squares change under the component when it is in its place already']);
});

test('a docs page downloads the drawing code and the components it shows, and no others', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const found = await Promise.all(Object.keys(DOWNLOADS).map((path) => auditDownloads(browser, base + path)));
  assert.deepEqual(found, [
    [],
    [],
    ['downloads: it has no drawing and downloads the drawing code'],
    ['downloads: it downloads components it does not show: Avatar, SegmentedControl'],
    ['downloads: it downloads components it does not show: Avatar'],
    ['downloads: its drawing code is not found in what it downloads (data-blueprint-label): this check no longer sees it', 'downloads: Chip is not found in what it downloads (displayName): this check no longer sees it'],
  ]);
});
