// The drawing where something is not as usual: paper, large text, no script, rounded letters, forced colors.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { WATCH_ARRIVAL, auditArrival, auditBlueprints, auditDownloads, auditForcedMarks, auditLargeText, auditLetters, auditLostScripts, auditPrinted, auditTarget, auditTurning, auditUnknownScripting, hasDrawing, startBrowser } from '../audit-site.mjs';
import { launchChromium, skipWithoutChromium, slowed } from './chromium.mjs';

/** A web font with every letter 0.55em wide, because browsers round the letters of web fonts only. */
const EVEN = 'd09GRgABAAAAAAJQAAoAAAAAA7gAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAABPUy8yAAAA9AAAAEcAAABgY1RgwWNtYXAAAAE8AAAAKAAAACwADACxZ2x5ZgAAAWQAAAAkAAAAJAO+BR5oZWFkAAABiAAAAC4AAAA2YTxDoWhoZWEAAAG4AAAAIAAAACQFSAGSaG10eAAAAdgAAAAPAAAAwgImADJsb2NhAAAB6AAAAA4AAADCA2ADYG1heHAAAAH4AAAAFwAAACAAYgAFbmFtZQAAAhAAAAAlAAAAOABHEIhwb3N0AAACOAAAABcAAAAg/58AM3jaY2BhUmOcwMDKwMDUxRTBwMDgDaEZ4xiMGHUYUAEjMifENTiEwYFBgaGOWeG/BQMDswLDCZgaxi9MexgYGBQYGAGr6wnRAHjaHcdBDQAgDASwLuyJiCnFK0qOhP6KshS2Nmj9fxJMkvvvAVEcBroAAQAyAAAB9AK8AAMAAAEBAQEAMgAAAcIAAAAAArwAAP1EAAB42mNgZGBgYGRg+LdddH08v81XBmbmFwzowIiBgfEL0x4GBgYOBiaQAADo4Qb4AAB42mNgZGBgVvhvwcDApMZgxGDE+IWBkQEVMAIAR4UC33jaY1JjMGIY0gAARDoAWwB42mNgYBAa2hAAiOAGwQAAeNpjYGRgYEhgYGEA0QxQEgkAAArrAGgAeNpjYGBgYTBjYGZgZOFkYGRgYmCAspmQ2CxIbDYw2wcAFSUA4AAAAHjaY2BmAIP/cxiMGBgYGBnQAAAqlAHSAA==';

/** As wide as its text in the first two; the others have room for 23 letters of 7.7px. */
const WORDS = {
  text: 'Sent to Lisbon', // 155.8px wide, 13 squares, and 160px with 14 letters of 8px
  chance: 'Sent to the whole team in Lisbon today.', // 348.3px wide, 29 squares, and 360px, 30 squares
  wraps: 'Sent to the whole team.',
  room: 'Sent to the whole team.',
  area: 'Sent to the whole team.',
  crowded: 'Sent to all of the teams',
};

/** A text whose length the page is told, as in what React reads from a document. */
const COUNTED = '@media (scripting: enabled) { corner-shape: squircle }';

/** Runs in the page. The paper's squares are 12px of the card, which is 20 of them wide and 6 high. */
function draw(broken) {
  const [figure, subject, lines, labels, caption] = ['figure', '[data-blueprint-subject]', '.lines path', '.labels', 'figcaption'].map((s) => document.querySelector(s));
  const [card, text] = ['.vane-card', '.vane-text'].map((s) => subject.querySelector(s));
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  /** How wide the text is, measured on a canvas. In forced colors `font` is empty, and the canvas keeps its own */
  const written = () => {
    const [context, style] = [document.createElement('canvas').getContext('2d'), getComputedStyle(text)];
    context.font = broken.includes('shorthand') ? style.font : `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    return context.measureText(text.textContent).width;
  };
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
    labels.innerHTML = label('Padding', padding, 'padding-left', '.vane-card', 8) + label('Text', size, 'font-size', '.vane-text', broken.includes('measured') || broken.includes('shorthand') ? 8 + written() : 8 + 7 * rem);
    labels.style.fontSize = broken.includes('labels') ? '14px' : `${0.875 * rem}px`;
    // The enlargement shown with its words, as a reader needs it ("drawn at 1.5×", not a bare "1.5×")
    const times = scale === 1 ? '' : `drawn at ${scale}×`;
    caption.innerHTML = `<span aria-hidden="true">Card md</span> <span aria-hidden="true" class="times">${times}</span><span class="sr-only">Card md, drawn at ${times ? `${scale} times its size` : 'its real size'}. Padding ${padding}px, Text ${size}px.</span>`;
    figure.toggleAttribute('data-drawn', true);
  };
  /** The work of a slow machine: no moment is free for `ms`, but it comes in short pieces, as React hydrates a page */
  const work = (ms, then) => {
    const [until, { port1, port2 }] = [performance.now() + ms, new MessageChannel()];
    port1.onmessage = () => {
      const end = performance.now() + 5;
      while (performance.now() < end);
      if (performance.now() < until) port2.postMessage(null);
      else then();
    };
    port2.postMessage(null);
  };
  // The page is painted before its script draws
  setTimeout(() => {
    const draws = () => {
      if (!broken.includes('busy')) place();
      else if (!broken.includes('never')) work(1_500, place);
    };
    if (!broken.includes('once')) new ResizeObserver(draws).observe(figure);
    draws();
  }, broken.includes('slow') ? 4_000 : 150);
}

const page = (broken) => {
  const breaks = (rule) => broken.includes(rule);
  const wrote = Object.keys(WORDS).find(breaks);
  const middle = 'left: 50%; top: 50%; transform: none; translate: -50% -50%;';
  // As long as the site waits, longer than a reader should, or as long as the script needs.
  const wait = `${breaks('four') ? 4 : breaks('ten') ? 10 : breaks('slow') ? 3.6 : 0.5}s step-end both${breaks('paused') ? ' paused' : ''}`;
  const css = `
  @font-face { font-family: Even; src: url(data:font/woff;base64,${EVEN}) format('woff'); ${breaks('whole') ? 'size-adjust: 181.8182%;' : ''} }
  :root { --lp-mark: #155dfc; }
  body { margin: 0; font: 1rem/1.5 Even; background: #fff; }
  figure { position: relative; overflow: hidden; margin: 0; height: 18rem; ${breaks('pages') ? '' : 'break-inside: avoid;'}
    background: linear-gradient(rgb(0 0 0 / .07) 1px, transparent 1px) -1px -1px / 24px 24px, linear-gradient(90deg, rgb(0 0 0 / .07) 1px, transparent 1px) -1px -1px / 24px 24px; }
  .subject { position: absolute; ${middle} width: ${breaks('width') ? '240px' : breaks('text') || breaks('chance') ? 'max-content' : wrote ? '14.25rem' : '15rem'}; }
  ${breaks('scripting')
    ? '@media (scripting: enabled) { .subject { left: 0; top: 0; translate: none; transform-origin: 0 0; } }'
    : '[data-drawn] .subject { left: 0; top: 0; translate: none; transform-origin: 0 0; }'}
  @media (scripting: enabled) {
    .subject:not([style]) { ${breaks('waits') ? 'visibility: hidden' : breaks('small') ? '' : `animation: late ${wait}`}; }
    figure:not([data-drawn]) { ${breaks('bare') ? 'background: none' : breaks('small') || breaks('early') ? '' : `animation: blank ${wait}`}; }
  }
  @keyframes late { from { visibility: hidden; } }
  @keyframes blank { from { background-image: none; } }
  .vane-card { box-sizing: border-box; padding: 1.5rem; background: #eee; ${breaks('squircle') ? 'border-radius: 12px; corner-shape: squircle;' : ''} }
  .vane-text { margin: 0; font-size: .875rem; line-height: 1.5rem; white-space: ${breaks('wraps') || breaks('area') ? 'normal' : 'nowrap'}; ${breaks('room') || breaks('crowded') ? 'width: max-content;' : ''} }
  textarea { display: block; box-sizing: border-box; width: 100%; field-sizing: content; border: 0; padding: 0; resize: none; overflow: hidden; background: none; font-family: inherit; }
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
<div class="subject" data-blueprint-subject inert><div class="vane-card" data-size="md">${breaks('area') ? `<textarea class="vane-text">${WORDS.area}</textarea>` : `<p class="vane-text">${WORDS[wrote] ?? 'Sent to the whole team'}</p>`}</div></div>
<svg class="lines" aria-hidden="true"><path d=""/></svg><div class="labels" aria-hidden="true"></div><figcaption>Card md</figcaption>
</figure><h2>Basic usage</h2></main>${breaks('counted') ? `<script>if ('${COUNTED}'.length !== ${COUNTED.length}) document.querySelector('main').textContent = 'This page could not load';</script>` : ''}<script${breaks('sheet') ? ' async' : ''} src="/${broken.join()}.js"></script></body></html>` };
};

/** A Spinner of 16px, enlarged. Its script measures the turned box in `turned` and `shifted`. */
const spinnerPage = (broken) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Spinner</title><link rel="icon" href="data:,"><style>
  figure { position: relative; margin: 0; height: 18rem; }
  [data-blueprint-subject] { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
  .vane-spinner { box-sizing: border-box; width: 16px; height: 16px; border: 2px solid; border-right-color: transparent; border-radius: 50%; animation: ${{ still: 'none', stops: 'turn .6s linear 10' }[broken] ?? 'turn .6s linear infinite'}; }
  .measured .vane-spinner { animation: none; }
  @keyframes turn { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .vane-spinner { animation: none; } }
  [data-blueprint-label] { position: absolute; left: 0; }
</style></head><body><main><figure data-blueprint="spinner"><div data-blueprint-subject><div class="vane-spinner"></div></div><b data-blueprint-label="Height"></b></figure></main><script>
  const [figure, subject, ring, label] = ['figure', '[data-blueprint-subject]', '.vane-spinner', 'b'].map((s) => document.querySelector(s));
  const boxOf = () => ring.getBoundingClientRect().height / (new DOMMatrixReadOnly(getComputedStyle(subject).transform).a || 1);
  new ResizeObserver(() => {
    const scale = figure.clientWidth < 600 ? 2 : 3;
    figure.classList.toggle('measured', ${broken === 'held'});
    const [size, room] = [${['turned', 'held'].includes(broken)} ? boxOf() : ring.offsetHeight, ${broken === 'shifted'} ? boxOf() : ring.offsetHeight];
    figure.classList.remove('measured');
    subject.style.transform = 'translate(' + (figure.clientWidth - room * scale) / 2 + 'px, 100px) scale(' + scale + ')';
    label.dataset.value = label.textContent = Math.round(size * 10) / 10;
    label.style.top = 100 + 16 * scale + 'px';
    figure.toggleAttribute('data-drawn', true);
  }).observe(figure);
</script></body></html>`;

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
let rounding;
let server;
let base;
let unavailable = '';
before(async () => {
  ({ browser, unavailable } = await launchChromium());
  ({ browser: rounding } = await launchChromium('rounded'));
  // /drawing/lines,pages is the page that breaks these two rules
  server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const [, name, ending] = /^\/(.*?)(\.\w+)?$/.exec(decodeURIComponent(pathname));
    const docs = DOWNLOADS[`/${name}`];
    const sample = page(name.replace('drawing/', '').split(',').filter(Boolean));
    const [type, body] = ending === '.css' ? ['text/css', sample.css]
      : ending === '.js' ? ['text/javascript', docs ? docs.script : `(${draw})(${JSON.stringify(name.split(','))})`]
        : ['text/html', docs ? `<!doctype html><html lang="en"><title>Docs</title><main>${docs.body}</main><script type="module" src="/${name}.js"></script></html>` : name.startsWith('spinner/') ? spinnerPage(name.slice(8)) : sample.html];
    response.writeHead(200, { 'content-type': type });
    // `sheet`: the stylesheet takes a while, as on a slow machine, and what it animates starts then
    setTimeout(() => response.end(body), ending === '.css' && name.includes('sheet') ? 2_500 : 0);
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await browser?.close();
  await rounding?.close();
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
  assert.deepEqual(enlargement, ['blueprint card: in print its caption still gives the enlargement: "Card md drawn at 1.5×"']);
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
  const [right, scripting] = await Promise.all(['', 'scripting'].map((broken) => auditUnknownScripting(browser, url(broken), { expected: 'card', ...TIMEOUTS })));
  assert.deepEqual(right, []);
  assert.ok(scripting.some((issue) => /^1280px: in a browser without the scripting media feature and corner-shape blueprint card: no line lies along what the label "Padding" measures: the nearest is \d/.test(issue)), scripting.join('\n'));
});

test('a browser without corner-shape draws a round corner, and the audit reads it as one', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // The page marks no corner, which only a squircle must have
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(url('squircle'));
  const { issues } = await auditBlueprints(page, { expected: 'card', width: 1280, ...TIMEOUTS });
  await page.close();
  assert.deepEqual(issues, ['blueprint card: its component is a squircle, and no label marks the corner']);
  assert.deepEqual(await auditUnknownScripting(browser, url('squircle'), { expected: 'card', ...TIMEOUTS }), []);
});

test('a page without the drawing it must have fails in a browser without the scripting media feature', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const said = '1280px: in a browser without the scripting media feature and corner-shape blueprint';
  assert.deepEqual(await auditUnknownScripting(browser, `${base}/docs/plain`, { expected: 'chip', ...TIMEOUTS }), [`${said} chip: the page has no drawing`]);
  // The layout pass asks for the drawing of the path, and the server draws a card there
  const { issues } = await auditTarget(browser, base, { path: '/docs/basic-components/button' }, 'light', [1280], true);
  assert.ok(issues.includes(`${said} button: the page draws card`), issues.join('\n'));
});

test('a page that counts the letters of its text still draws in a browser without the scripting media feature', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await auditUnknownScripting(browser, url('counted'), { expected: 'card', ...TIMEOUTS }), []);
});

test('when the scripts never load the component shows in the middle, at its own size', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const [right, waits, scripting, bare] = await Promise.all(['', 'waits', 'scripting', 'bare'].map((broken) => auditLostScripts(browser, url(broken))));
  assert.deepEqual(right, []);
  assert.deepEqual(bare, ["1280px: when the page's scripts do not load blueprint card: its paper has no squares"]);
  assert.deepEqual(waits, ["1280px: when the page's scripts do not load blueprint card: the component does not show in its box"]);
  assert.match(scripting.join(), /^1280px: when the page's scripts do not load blueprint card: the component is \d+px across and \d+px down from the middle of its box$/);
});

test('a component that waits as long as it may for its scripts passes on a slow machine, and one that waits longer does not', { timeout: 120_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const lost = (how, broken) => auditLostScripts(how, url(broken));
  // `four`: it shows 4s after its styles came, and with `sheet` they come 2.5s after the page
  const slow = slowed(browser, 12);
  assert.deepEqual(await Promise.all([lost(browser, 'four'), lost(browser, 'four,sheet'), lost(slow, 'four'), lost(slow, 'four,sheet')]), [[], [], [], []]);
  // never, 10s after its styles came, and never since its animation stands still
  const hidden = ['its paper has no squares', 'the component does not show in its box'].map((issue) => `1280px: when the page's scripts do not load blueprint card: ${issue}`);
  for (const how of [browser, slow]) {
    const [waits, ten, paused] = await Promise.all(['waits', 'ten', 'paused'].map((broken) => lost(how, broken)));
    assert.deepEqual(waits, [hidden[1]]);
    assert.deepEqual(ten.toSorted(), hidden);
    assert.deepEqual(paused.toSorted(), hidden);
  }
});

test('a drawing gets the time a busy page needs to draw it, and to draw it again', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // `busy`: the page works for 1.5s before it draws, also after a change of the width; `never`: it does not draw at all
  await usual('busy', [1280, 375]);
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(url('busy,never'));
  assert.deepEqual((await auditBlueprints(page, { width: 1280, ...TIMEOUTS })).issues, ['blueprint card: its lines are never drawn (no data-drawn)']);
  await page.close();
});

test('in forced colors a drawing has its marks where they are without them', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const forced = async (broken) => (await usual(broken, [1280], async (page) => {
    const issues = await auditForcedMarks(page, TIMEOUTS);
    assert.equal(await page.evaluate(() => matchMedia('(forced-colors: active)').matches), false);
    return issues;
  })).issues;
  const [right, measured, shorthand, once] = await Promise.all(['', 'measured', 'shorthand', 'once'].map(forced));
  assert.deepEqual(right, []);
  assert.deepEqual(measured, []);
  assert.equal(shorthand.length, 1, shorthand.join('\n'));
  assert.match(shorthand[0], /^in forced colors blueprint card: the label "Text" lies [4-9]\dpx from where it lies without them$/);
  assert.deepEqual(once, ['in forced colors blueprint card: it is not drawn again when it is narrower: this check no longer sees it']);
});

test('a Spinner in a drawing turns, and the drawing is the one of a reader with reduced motion', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const turning = (broken) => auditTurning(browser, `${base}/spinner/${broken}`, TIMEOUTS);
  const [right, held, still, stops, turned, shifted] = await Promise.all(['', 'held', 'still', 'stops', 'turned', 'shifted'].map(turning));
  assert.deepEqual(right, []);
  // It stops the ring while it measures, which is as good as measuring without the box
  assert.deepEqual(held, []);
  assert.deepEqual(still, ['1280px: where motion is allowed blueprint spinner: its Spinner stands still (animation: none)']);
  assert.deepEqual(stops, ['1280px: where motion is allowed blueprint spinner: its Spinner stops turning (animation: 0.6s linear 10 turn)']);
  // At 1280px the angle is any, so only the second drawing is wrong every time
  const again = '375px: drawn again while its Spinner is at 45 degrees blueprint spinner:';
  assert.deepEqual(turned.filter((issue) => !issue.startsWith('1280px')), [`${again} the label "Height" says 22.6, and 16 with reduced motion`]);
  assert.deepEqual(shifted.filter((issue) => !issue.startsWith('1280px')), [`${again} the component lies 7px from where it lies with reduced motion`]);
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

/** Chromium rounds the letters of a web font on Linux only, which is where CI runs */
const skipWithoutRounding = (t) => {
  if (skipWithoutChromium(t, unavailable)) return true;
  if (process.platform === 'linux') return false;
  t.skip('Chromium rounds letters on Linux only');
  return true;
};

/** What the audit says of a page with its letters rounded. With exact ones it finds nothing, also with larger text */
const rounded = async (broken, widths = [1280, 375]) => {
  const { byWidth } = await usual(broken, [...widths, 1024]);
  assert.deepEqual(await auditLargeText(browser, url(broken), byWidth, TIMEOUTS), [], `${broken}: wrong with 24px text and exact letters`);
  return auditLetters(rounding, url(broken), { expected: 'card', widths, ...TIMEOUTS });
};

test('a component as wide as its text is found with letters rounded to whole pixels', { timeout: 60_000 }, async (t) => {
  if (skipWithoutRounding(t)) return;
  const [right, text, chance] = await Promise.all([rounded(''), rounded('text'), rounded('chance', [1280])]);
  assert.deepEqual(right, []);
  const said = 'with letters rounded to whole pixels, blueprint card: the right edge of the component is';
  assert.deepEqual(text, [
    `1280px: ${said} 5.5px from a line of the squares: it is 160px wide, a square 12px`,
    `375px: ${said} 3.5px from a line of the squares: it is 160px wide, a square 12px`,
  ]);
  // On a line with both kinds, and beside it with a third: a machine may round to other widths than this one
  assert.deepEqual(chance, [`1280px: ${said} on a line of the squares by chance: it is as wide as its letters, 360px, and 348.31px with letters at their exact widths`]);
});

test('words without room for wider letters are found with letters rounded to whole pixels, also with larger text', { timeout: 60_000 }, async (t) => {
  if (skipWithoutRounding(t)) return;
  const [wraps, area, room] = await Promise.all(['wraps', 'area', 'room'].map((broken) => rounded(broken)));
  const everywhere = (issue) => ['1280px: ', '375px: ', '1024px: ', '1280px: with 24px text ', '375px: with 24px text '].map((where) => where.replace(': ', ': with letters rounded to whole pixels, ') + `blueprint card: the words "Sent to the whole team." ${issue(/24px text/.test(where) ? 1.5 : 1)}`);
  const lines = everywhere(() => 'take 2 lines, and 1 with letters at their exact widths: they have no room to spare');
  assert.deepEqual(wraps, lines);
  assert.deepEqual(area, lines);
  assert.deepEqual(room, everywhere((times) => `run ${4 * times}px into the padding of the card around them: more than 1.5px`));
});

test('words that run into a padding are found with any kind of letters', async (t) => {
  if (skipWithoutRounding(t)) return;
  const found = await Promise.all([browser, rounding].map(async (kind) => {
    const page = await kind.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(url('crowded'));
    const { issues } = await auditBlueprints(page, { expected: 'card', width: 1280, ...TIMEOUTS });
    await page.close();
    return issues;
  }));
  assert.deepEqual(found, [4.81, 12].map((into) => [`blueprint card: the words "Sent to all of the teams" run ${into}px into the padding of the card around them: more than 1.5px`]));
});

test('the pass with rounded letters is for the pages with a drawing', async (t) => {
  if (skipWithoutRounding(t)) return;
  const html = (path) => fetch(base + path).then((response) => response.text());
  assert.equal(hasDrawing('/docs/new', await html('/drawing/')), true);
  assert.equal(hasDrawing('/docs/plain', await html('/docs/plain')), false);
  assert.equal(hasDrawing('/blocks/figure', '<p>A page may say data-blueprint, or <code>data-blueprint-label=""</code>, and draw nothing.</p>'), false);
  // One that lost its drawing is opened too, and says so
  assert.equal(hasDrawing('/docs/basic-components/chip', await html('/docs/plain')), true);
  assert.deepEqual(await auditLetters(rounding, `${base}/docs/plain`, { expected: 'chip', ...TIMEOUTS }), ['1280px: with letters rounded to whole pixels, blueprint chip: the page has no drawing']);
  assert.deepEqual(await auditLetters(rounding, `${base}/docs/plain`, TIMEOUTS), []);
});

test('the audit starts no browser that draws another kind of letters than it asked for', { timeout: 60_000 }, async (t) => {
  if (skipWithoutRounding(t)) return;
  const widths = [];
  for (const kind of ['exact', 'rounded']) {
    const started = await startBrowser(kind, url(''));
    const page = await started.newPage();
    await page.goto(url(''));
    await page.evaluate(() => document.fonts.ready);
    widths.push(await page.evaluate(() => {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('h1'));
      return Math.round(range.getBoundingClientRect().width * 10) / 10;
    }));
    await started.close();
  }
  assert.deepEqual(widths, [70.4, 72]); // "Card" at 32px: four letters of 17.6 or of 18px
  // In the font of this page each letter is as wide as its size, so a whole number of px with either kind
  const wrong = startBrowser('exact', url('whole'));
  wrong.then((started) => started.close(), () => {});
  await assert.rejects(wrong, /this Chromium draws rounded letters where the audit asked for exact ones/);
});
