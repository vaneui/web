// The checks of the landing's zoom drawing in a real Chromium, on a small page served here:
// zoomDrawing (scripts/interaction-audit.mjs) plays with it, and auditBlueprints
// (scripts/audit-site.mjs) reads its labels at each stop. The page draws a card, moves its camera
// from stop to stop and passes; then it breaks one rule at a time, and each is reported. Needs
// Chromium (./chromium.mjs): skipped without one, except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { auditBlueprints } from '../audit-site.mjs';
import { ZOOM_STOPS, zoomDrawing } from '../interaction-audit.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

/** How long the sample moves and holds: shorter than the site's, so the tests are quick */
const TIMING = { move: 300, hold: 500 };

/**
 * Runs in the sample page: a camera on a card of 240 by 160, as a component would drive it. `broken`
 * names the rules it breaks.
 */
function drive({ move, hold }, broken) {
  const breaks = (rule) => broken.includes(rule);
  const [figure, subject, lines, labels, status] = ['figure', '[data-blueprint-subject]', '.lines path', '.labels', '[role=status]'].map((s) => document.querySelector(s));
  const [play, ...buttons] = document.querySelectorAll('[data-blueprint-controls] button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The middle of the view on the card, its enlargement, and the sizes shown there: the word, the number,
  // what it measures, and where that starts and ends in the card, across (h) or down (v), beside or under it
  const [padding, corner, line, height] = [
    ['Padding', 24, 'padding-left', '.vane-card', '', 'h', 0, 24, 80],
    ['Corner', 12, 'radius', '.vane-card', '', 'circle', 0, 24, 0],
    ['Line height', 20, 'line-height', '.vane-text', '', 'v', 48, 68, 20],
    ['Height', 32, 'height', '.vane-button', '', 'v', 84, 116, 20],
  ];
  const whole = [['Title', 18, 'font-size', '.vane-title', ''], ['Gap', 16, 'gap', '.vane-text', '.vane-button', 'v', 68, 84, 230]];
  const small = innerWidth < 768;
  const views = [
    [120, 80, small ? 1.2 : 1.5, breaks('whole card') ? [padding] : whole],
    [...(!small ? [0, 0] : breaks('cut text') ? [30, 20] : [20, -10]), 6, [corner]],
    [12, 80, 5, [padding]],
    [80, 60, 4, [line]],
    breaks('views') ? [80, 60, 4, [line]] : [50, 100, small && breaks('far') ? 2 : 4, [height]],
  ];
  let at = 0;
  let camera = views[0];
  let playing = !reduced || breaks('reduced plays');
  let seen = false;
  let timer = 0;
  let run = 0;

  const place = ([x, y, scale]) => { subject.style.transform = `translate(${figure.offsetWidth / 2 - x * scale}px, ${150 - y * scale}px) scale(${scale})`; };
  const draw = () => {
    const [x, y, scale, sizes] = views[at];
    const across = (n) => figure.offsetWidth / 2 + (n - x) * scale;
    const down = (n) => 150 + (n - y) * scale;
    lines.setAttribute('d', sizes.map(([, , , , , way, from, to, beside]) => (way === 'h' ? `M${across(from)} ${down(beside)}H${across(to)}`
      : way === 'v' ? `M${across(beside)} ${down(from)}V${down(to)}`
        : way ? `M${across(from)} ${down((from + to) / 2)}a${12 * scale} ${12 * scale} 0 1 0 ${24 * scale} 0a${12 * scale} ${12 * scale} 0 1 0 ${-24 * scale} 0` : '')).join(''));
    labels.replaceChildren(...sizes.map(([word, value, measure, of, to], i) => {
      const label = document.createElement('span');
      Object.assign(label.dataset, { blueprintLabel: word, value: breaks('numbers') && at === 3 ? 21 : value, measure, of, ...(to && { to }) });
      label.textContent = `${word} ${label.dataset.value}`;
      label.style.left = `${8 + i * 120}px`;
      return label;
    }));
    figure.toggleAttribute('data-drawn', true);
    if (breaks('height')) figure.style.height = `${300 + at * 10}px`;
  };
  const mark = () => {
    buttons.forEach((el, i) => {
      el.classList.toggle('on', i === at && !breaks('look'));
      if (!breaks('current')) el.setAttribute('aria-current', String(i === at));
    });
    play.textContent = playing ? 'Pause' : 'Play';
    if (!breaks('said')) status.textContent = playing ? 'Playing' : 'Paused';
  };
  const go = (to, then) => {
    clearTimeout(timer);
    const mine = ++run;
    const from = camera;
    const started = performance.now();
    at = to;
    mark();
    figure.toggleAttribute('data-drawn', false);
    const jump = (reduced && !breaks('reduced travels')) || breaks('jumps');
    const step = (now) => {
      if (mine !== run) return;
      const part = jump ? 1 : Math.min(1, (now - started) / move);
      camera = from.map((n, i) => (i < 3 ? n + (views[to][i] - n) * part : n));
      place(camera);
      if (part < 1) return void requestAnimationFrame(step);
      draw();
      then?.();
    };
    if (jump) step(started);
    else requestAnimationFrame(step);
  };
  const next = () => {
    clearTimeout(timer);
    if (playing && (seen || breaks('off screen')) && !breaks('plays')) timer = setTimeout(() => go((at + 1) % views.length, next), hold);
  };

  play.addEventListener('click', () => {
    playing = !playing;
    mark();
    // In the middle of a move Pause goes to its end at once
    if (!playing && !figure.hasAttribute('data-drawn') && !breaks('pause travels')) {
      run++;
      camera = breaks('pause elsewhere') ? [views[at][0] + 9, ...views[at].slice(1)] : views[at];
      place(camera);
      draw();
    }
    if (playing || !breaks('pause')) next();
  });
  buttons.forEach((el, i) => el.addEventListener('click', () => {
    if (!breaks('stop')) playing = false;
    go(i, next);
    if (breaks('focus')) el.blur();
  }));
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; next(); }).observe(figure);
  if (breaks('frames')) requestAnimationFrame(function loop() { requestAnimationFrame(loop); });
  place(camera);
  draw();
  mark();
  // What React leaves on an element it hydrated
  for (const el of [play, ...buttons]) el.__reactProps$test = {};
}

const zoomPage = (broken) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Zoom</title><link rel="icon" href="data:,"><style>
  body { margin: 0; font: 16px/1.5 sans-serif; background: #fff; color: #111; }
  main { padding: 1600px 0 600px; }
  [data-blueprint] { position: relative; overflow: hidden; margin: 0; width: 600px; max-width: 100%; height: 300px; }
  [data-blueprint-subject] { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
  .lines, .labels { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: #155dfc; }
  .labels span { position: absolute; top: 260px; padding: 2px 4px; background: #fff; color: #155dfc; font: 14px/18px sans-serif; }
  [data-blueprint-map] { position: absolute; left: 8px; top: 8px; width: 60px; height: 40px; background: #ddd; ${broken.includes('map') ? 'display: none;' : ''} }
  .vane-card { box-sizing: border-box; width: 240px; height: 160px; padding: 24px; border-radius: 12px; background: #eee; }
  .vane-title { margin: 0; font: 18px/24px sans-serif; }
  .vane-text { margin: 0 0 16px; font: 14px/20px sans-serif; }
  .vane-button { display: block; box-sizing: border-box; height: 32px; margin: 0; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  [data-blueprint-controls] { margin-top: 8px; }
  [data-blueprint-controls] button { padding: 8px 12px; border: 0; background: #eee; }
  [data-blueprint-controls] .on { background: #155dfc; color: #fff; }
  button:focus-visible { outline: ${broken.includes('ring') ? 'none' : '3px solid #111'}; outline-offset: 2px; }
</style></head>
<body><main><h2>Details</h2>
<figure data-blueprint="zoom">
<div data-blueprint-subject inert><div class="vane-card" data-size="md"><h3 class="vane-title">Pro plan</h3><p class="vane-text">For teams</p><button type="button" class="vane-button" data-size="sm">Upgrade</button></div></div>
<svg class="lines" aria-hidden="true"><path d=""/></svg>
<div data-blueprint-map aria-hidden="true"></div>
<div class="labels" aria-hidden="true"></div>
<figcaption class="sr-only">Card md. Title 18px, Gap 16px, Corner 12px, Padding 24px, Line height 20px, Height 32px.</figcaption>
</figure>
<div data-blueprint-controls>${['Pause', ...ZOOM_STOPS].map((name) => `<button type="button">${name}</button>`).join('')}<span role="status" class="sr-only"></span></div>
</main><script>(${drive})(${JSON.stringify(TIMING)}, ${JSON.stringify(broken)})</script></body></html>`;

let browser;
let server;
let base;
let unavailable = '';
before(async () => {
  ({ browser, unavailable } = await launchChromium());
  // /zoom?ring,look is the page that breaks these two rules, / a page without a drawing
  server = http.createServer((request, response) => {
    const { pathname, search } = new URL(request.url, 'http://localhost');
    response.writeHead(200, { 'content-type': 'text/html' });
    response.end(pathname === '/zoom' ? zoomPage(decodeURIComponent(search.slice(1)).split(',')) : '<!doctype html><html lang="en"><title>None</title><main><h1>None</h1></main></html>');
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await browser?.close();
  server?.close();
});

test('a zoom drawing that plays on the screen, rests off it and goes where its buttons say passes', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await zoomDrawing(browser, base, '/zoom', TIMING), []);
});

// Each rule of zoomDrawing, broken on its own, and what the audit says then
const BROKEN = {
  plays: /it does not play by itself on the screen|Play does not start it again/,
  'off screen': /off the screen it moves on|it comes on the screen at ".+", not at the first stop/,
  frames: /its frame loop runs on/,
  pause: /after Pause it moves on/,
  'pause travels': /after Pause in the middle of a move the camera (is still on its way|moves on)/,
  'pause elsewhere': /after Pause in the middle of a move the camera is not at the stop ".+"/,
  said: /Pause tells a screen reader nothing/,
  stop: /pressing ".+" does not stop the loop|after a stop was chosen it moves on/,
  current: /marks no stop as current|at "no marked stop"|does not (play by itself on the screen|go to its stop)|Play does not start it again/,
  look: /the current stop looks like the others/,
  jumps: /".+" is reached in one jump/,
  views: /its 5 stops show only 4 different views/,
  focus: /".+" does not keep focus when it is pressed|shows no focus indicator/,
  ring: /"Button" shows no focus indicator/,
  'reduced plays': /with reduced motion (its button says Pause before it plays|it moves on)/,
  'reduced travels': /with reduced motion "Corner" moves the camera instead of jumping/,
};

test('each way the zoom drawing misbehaves is reported, and nothing else', { timeout: 240_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const rules = Object.entries(BROKEN);
  // Several at a time: each one watches a page in real time, which takes seconds and little work
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let next = rules.shift(); next; next = rules.shift()) {
      const [rule, expected] = next;
      const issues = await zoomDrawing(browser, base, `/zoom?${rule}`, TIMING);
      await t.test(rule, () => {
        assert.ok(issues.length > 0, 'nothing was reported');
        for (const issue of issues) assert.match(issue, expected);
      });
    }
  }));
});

test('the landing must have the drawing, another page need not', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await zoomDrawing(browser, base, '/', TIMING), ['zoom: the landing has no zoom drawing']);
  assert.deepEqual(await zoomDrawing(browser, base, '/docs', TIMING), []);
});

test('the labels of the zoom drawing are read at each stop', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const audit = async (broken, widths = [1280, 1024]) => {
    const context = await browser.newContext({ viewport: { width: widths[0], height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`${base}/zoom?${broken}`);
    const issues = [];
    // the audit goes from width to width on one page, which leaves the drawing at its last stop
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      issues.push(...(await auditBlueprints(page, { expected: 'zoom', width, drawTimeout: 500, redrawTimeout: 500 })).issues);
    }
    await context.close();
    return [...new Set(issues)];
  };
  const [right, numbers, map, height, whole] = await Promise.all(['', 'numbers', 'map', 'height', 'whole card'].map((broken) => audit(broken)));
  assert.deepEqual(right, []);
  assert.deepEqual(numbers, [
    'blueprint zoom: the label "Line height" says 21, the component measures 20 (at Text)',
    'blueprint zoom: its caption does not say "Line height 21px" (at Text)',
  ]);
  assert.ok(map.includes('blueprint zoom: its small map does not show in the drawing'));
  assert.ok(height.includes('blueprint zoom: the drawing is 310px tall at Corner, 300px before'));
  assert.deepEqual(whole, ['blueprint zoom: at Whole card it shows Padding, not Title and Gap']);
  // On a phone the camera has less room: it leaves out a text its edge would cut, and still comes closer
  const [phone, cut, far] = await Promise.all(['', 'cut text', 'far'].map((broken) => audit(broken, [375])));
  assert.deepEqual(phone, []);
  assert.deepEqual(cut, ['blueprint zoom: at Corner its edge cuts through the text "Pro plan"']);
  assert.deepEqual(far, ['blueprint zoom: at Button the card is only 1.67 times as large as at Whole card']);
});
