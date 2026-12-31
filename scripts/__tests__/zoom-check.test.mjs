// A small page plays the drawing and passes, also when it is slow; then it breaks one rule at a time.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { auditBlueprints, auditForcedMarks, auditLargeText } from '../audit-site.mjs';
import { ZOOM_STOPS, zoomDrawing } from '../interaction-audit.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

/** How long the sample moves and holds: shorter than the site's, so the tests are quick */
const TIMING = { move: 300, hold: 500 };
/** The audit reads the camera about 200ms after it set off, so on a busy machine a quick move is over by then. */
const LONG_MOVE = { ...TIMING, move: 1000 };
/** The timing of the page that breaks these rules */
const timingOf = (broken) => (broken.some((rule) => ['pause travels', 'pause elsewhere'].includes(rule)) ? LONG_MOVE : TIMING);

/** Runs in the page: a camera on a card of 240 by 160, over squares of 16px. `broken` names the rules it breaks. */
function drive({ move, hold }, broken) {
  const breaks = (rule) => broken.includes(rule);
  const [figure, subject, lines, square, curve, outline, labels, status] = ['figure', '[data-blueprint-subject]', '.lines path', '.square', '.curve', '.outline', '.labels', '[role=status]'].map((s) => document.querySelector(s));
  const [play, ...buttons] = document.querySelectorAll('[data-blueprint-controls] button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The middle of the view, its enlargement, and each size: word, number, measure, start, end, and across or down.
  const [padding, corner, line, text, height] = [
    ['Padding', 24, 'padding-left', '.vane-card', '', 'h', 0, 24, 80],
    ['Corner', 12, 'radius', '.vane-card', '', 'h', 0, 12, -5],
    ['Line height', 20, 'line-height', '.vane-text', '', 'v', 48, 68, 20],
    ['Text', 14, 'font-size', '.vane-text', ''],
    ['Height', 32, 'height', '.vane-button', '', 'v', 84, 116, 20],
  ];
  const whole = [['Title', 18, 'font-size', '.vane-title', ''], ['Gap', 16, 'gap', '.vane-text', '.vane-button', 'v', 68, 84, 230]];
  // The browser's text size, in place of 16px
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  let views;
  const lay = () => {
    const small = innerWidth < 768;
    const said = breaks('drops') && rem > 16 ? [line] : [line, text];
    views = [
      [120, 80, small ? 1.25 : 1.5, breaks('whole card') ? [padding] : whole],
      [...(!small ? [breaks('cut corner') ? 52 : 0, 0] : breaks('title at corner') ? [30, 20] : [20, -10]), breaks('forced corner') && matchMedia('(forced-colors: active)').matches ? 5 : 6, [corner]],
      [12, 80, 5, [padding]],
      [80, 60, 4, said],
      breaks('views') ? [80, 60, 4, said] : small && breaks('far') ? [50, 150, 2, [height]]
        : [breaks('other button') ? 78 : breaks('other outline') ? 75 : breaks('cut button') ? 122 : 50, breaks('text above') ? 85 : 110, 4, [height]],
    ];
  };
  addEventListener('resize', lay);
  lay();
  let at = 0;
  let camera = views[0];
  let playing = !reduced || breaks('reduced plays');
  let seen = false;
  // `slow`: 4s of work before it plays, and no frame is drawn from a choice of stop until the camera is there.
  let ready = !breaks('slow');
  const block = (ms) => { const until = performance.now() + ms; while (performance.now() < until); };
  let timer = 0;
  let run = 0;

  const middle = () => Math.round(figure.offsetWidth / 2);
  const place = ([x, y, scale]) => {
    const at = [middle() - x * scale, 150 - y * scale].map((n) => `${n}px`);
    subject.style.transform = `translate(${at.join(', ')}) scale(${scale})`;
    const square = breaks('squares of one size') ? 24 : (breaks('smaller squares') && scale > 2 ? 8 : 16) * scale;
    if (!breaks('squares stay') || !figure.style.backgroundSize) Object.assign(figure.style, { backgroundPosition: at.join(' '), backgroundSize: `${square}px ${square}px` });
  };
  const draw = () => {
    const [x, y, scale, sizes] = views[at];
    const across = (n) => middle() + (n - x) * scale;
    const down = (n) => 150 + (n - y) * scale;
    // The corner of the card is round: its size is led to from both ends, and its curve is a quarter of a circle
    const corner = sizes.some(([word]) => word === 'Corner');
    lines.setAttribute('d', sizes.map(([, , , , , way, from, to, beside]) => (way === 'h' ? `M${across(from)} ${down(beside)}H${across(to)}`
      : way === 'v' ? `M${across(beside)} ${down(from)}V${down(to)}` : '')).join('') + (corner ? `M${across(0)} ${down(0)}V${down(-5)}M${across(12)} ${down(0)}V${down(-5)}` : ''));
    square.setAttribute('d', corner ? `M${across(12)} ${down(0)}H${across(0)}V${down(12)}` : '');
    curve.setAttribute('d', corner ? `M${across(0)} ${down(12)}A${12 * scale} ${12 * scale} 0 0 1 ${across(12)} ${down(0)}` : '');
    outline.setAttribute('d', `M${across(150)} ${down(84)}h${46 * scale}v${32 * scale}h${-46 * scale}Z`);
    labels.replaceChildren(...sizes.map(([word, value, measure, of, to], i) => {
      const label = document.createElement('span');
      Object.assign(label.dataset, { blueprintLabel: word, value: breaks('numbers') && word === 'Line height' ? 21 : value, measure, of, ...(to && { to }) });
      const number = document.createElement('b');
      number.textContent = label.dataset.value;
      label.append(`${word} `, number);
      // Beside the drawing's edge a label that grows with the text goes past it
      if (breaks('edge') && at === 1) label.style.right = `${4 - 2 * (rem - 16)}px`;
      else label.style.left = `${8 + i * 7.5 * rem}px`;
      return label;
    }));
    if (corner && breaks('names')) labels.insertAdjacentHTML('beforeend', '<span data-blueprint-label="Our softer curve" style="left: 200px">Our softer curve</span>');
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
    if (breaks('slow') && !jump) block(to === 3 ? 4_000 : move + 50);
  };
  const next = () => {
    clearTimeout(timer);
    if (playing && ready && (seen || breaks('off screen')) && !breaks('plays')) timer = setTimeout(() => go((at + 1) % views.length, next), hold);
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
  // Drawn again when its size changes, like the site's
  new ResizeObserver(() => {
    if (!figure.hasAttribute('data-drawn')) return;
    lay();
    camera = views[at];
    place(camera);
    draw();
  }).observe(figure);
  if (!ready) {
    const [until, { port1, port2 }] = [performance.now() + 4_000, new MessageChannel()];
    port1.onmessage = () => {
      block(5);
      if (performance.now() < until) return void port2.postMessage(null);
      ready = true;
      next();
    };
    port2.postMessage(null);
  }
  if (breaks('frames')) requestAnimationFrame(function loop() { requestAnimationFrame(loop); });
  place(camera);
  draw();
  mark();
  // What React leaves on an element it hydrated
  for (const el of [play, ...buttons]) el.__reactProps$test = {};
}

const zoomPage = (broken) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Zoom</title><link rel="icon" href="data:,"><style>
  :root { --lp-mark: #155dfc; }
  body { margin: 0; font: 16px/1.5 sans-serif; background: #fff; color: #111; }
  main { padding: 1600px 0 600px; }
  [data-blueprint] { position: relative; overflow: hidden; margin: 0; width: 600px; max-width: 100%; height: 300px;
    ${broken.includes('no squares') ? '' : 'background-image: linear-gradient(rgb(17 17 17 / .07) 1px, transparent 1px), linear-gradient(90deg, rgb(17 17 17 / .07) 1px, transparent 1px);'} }
  [data-blueprint-subject] { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
  .lines, .labels { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: #7a7a7a; }
  .labels span { position: absolute; bottom: 4px; padding: 2px 4px; background: #fff; color: #595959; font: .875rem/1.125rem sans-serif; white-space: nowrap; }
  .labels b { color: #111; }
  [data-blueprint-map] { position: absolute; left: ${broken.includes('map over') ? 100 : broken.includes('map near') ? 57 : 8}px; top: 4px; width: 60px; height: 40px; background: #ddd; ${broken.includes('map') ? 'display: none;' : ''} }
  .vane-card { box-sizing: border-box; width: 240px; height: 160px; padding: 24px; border-radius: 12px; background: #eee; }
  .vane-title { margin: 0; font: 18px/24px sans-serif; }
  .vane-text { margin: 0 0 16px; font: 14px/20px sans-serif; }
  .vane-button { display: block; box-sizing: border-box; width: 68px; height: 32px; margin: 0; padding: 1px 6px; font: 12px/20px sans-serif; }
  .other { position: absolute; left: 150px; top: 84px; width: 46px; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  [data-blueprint-controls] { margin-top: 8px; }
  [data-blueprint-controls] button { padding: 8px 12px; border: 0; background: #eee; }
  [data-blueprint-controls] .on { background: #155dfc; color: #fff; }
  button { transition: outline-color .3s; }
  button:focus-visible { outline: ${broken.includes('ring') ? 'none' : `3px solid ${broken.includes('gray ring') ? '#595959' : '#155dfc'}`}; outline-offset: 2px; }
</style></head>
<body><main><h2>Details</h2>
<figure data-blueprint="zoom">
<div data-blueprint-subject inert><div class="vane-card" data-size="md"><h3 class="vane-title">Pro plan</h3><p class="vane-text">For teams</p><button type="button" class="vane-button" data-size="sm">Upgrade</button><button type="button" class="vane-button other" data-size="sm">Later</button></div></div>
<svg class="lines" aria-hidden="true"><path d=""/><path class="square" d="" stroke-dasharray="3 3"/><path class="curve" d="" stroke="#595959" stroke-width="3"/><path class="outline" d="" stroke-width="2"/></svg>
<div data-blueprint-map aria-hidden="true"></div>
<div class="labels" aria-hidden="true"></div>
<figcaption class="sr-only">Card md. Title 18px, Gap 16px, Corner 12px, Padding 24px, Line height 20px, Text 14px, Height 32px.</figcaption>
</figure>
<div data-blueprint-controls>${['Pause', ...ZOOM_STOPS].map((name) => `<button type="button">${name}</button>`).join('')}<span role="status" class="sr-only"></span></div>
</main><script>(${drive})(${JSON.stringify(timingOf(broken))}, ${JSON.stringify(broken)})</script></body></html>`;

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

test('a zoom drawing that starts late and shows no frame on its way, as on a slow machine, passes', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await zoomDrawing(browser, base, '/zoom?slow', TIMING), []);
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
  'gray ring': /the focus ring of "Button" is not in the site's accent color/,
  'no squares': /its paper has no squares/,
  'squares stay': /on the way from stop to stop the card's corner is up to \d+px from a crossing of the squares|the squares do not grow with the card: it is 15 to 60 of them wide/,
  'squares of one size': /on the way from stop to stop the squares do not grow with the card: it is 15 to 60 of them wide/,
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
      const issues = await zoomDrawing(browser, base, `/zoom?${rule}`, timingOf([rule]));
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

const TIMEOUTS = { drawTimeout: 500, redrawTimeout: 500 };
/** Opens the page at each width and reads its drawing at each stop, as the site audit does */
async function readStops(broken, widths = [1280, 1024]) {
  const context = await browser.newContext({ viewport: { width: widths[0], height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${base}/zoom?${broken}`);
  const issues = [];
  const byWidth = new Map();
  // the audit goes from width to width on one page, which leaves the drawing at its last stop
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const { readings, issues: found } = await auditBlueprints(page, { expected: 'zoom', width, ...TIMEOUTS });
    issues.push(...found);
    byWidth.set(width, readings);
  }
  await context.close();
  return { issues: [...new Set(issues)], byWidth };
}

test('the labels of the zoom drawing are read at each stop', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const audit = async (...how) => (await readStops(...how)).issues;
  const [right, numbers, map, height, whole] = await Promise.all(['', 'numbers', 'map', 'height', 'whole card'].map((broken) => audit(broken)));
  assert.deepEqual(right, []);
  assert.deepEqual(numbers, [
    'blueprint zoom: the label "Line height" says 21, the component measures 20 (at Text)',
    'blueprint zoom: its caption does not say "Line height 21px" (at Text)',
  ]);
  assert.ok(map.includes('blueprint zoom: its small map does not show in the drawing'));
  assert.ok(height.includes('blueprint zoom: the drawing is 310px tall at Corner, 300px before'));
  assert.deepEqual(whole, ['blueprint zoom: at Whole card it shows Padding, not Title and Gap']);
  // The squares are px of the card, and as many at every stop
  const [size, smaller] = await Promise.all(['squares of one size', 'smaller squares'].map((broken) => audit(broken, [1280])));
  const grow = 'blueprint zoom: its squares do not grow with the card:';
  assert.deepEqual(size, [
    'blueprint zoom: a square is 4.8px of the component, not a multiple of 4 (at Padding)',
    'blueprint zoom: a square is 6px of the component, not a multiple of 4 (at Text)',
    'blueprint zoom: a square is 6px of the component, not a multiple of 4 (at Button)',
    `${grow} 16px of it at Whole card, 4px of it at Corner, 4.8px of it at Padding, 6px of it at Text, 6px of it at Button`,
  ]);
  assert.deepEqual(smaller, [`${grow} 16px of it at Whole card, ${['Corner', 'Padding', 'Text', 'Button'].map((stop) => `8px of it at ${stop}`).join(', ')}`]);
  // At the corner its size stands alone, and its whole curve is in view
  const [names, cut] = await Promise.all(['names', 'cut corner'].map((broken) => audit(broken, [1280])));
  assert.deepEqual(names, ['blueprint zoom: at Corner it shows Corner, Our softer curve, not the size of the corner alone']);
  assert.deepEqual(cut, ['blueprint zoom: the curve of the label "Corner" is not whole in view across (at Corner)']);
  // On a phone the camera has less room: the title is out of view there too, and it still comes closer to the buttons
  const [phone, title, far] = await Promise.all(['', 'title at corner', 'far'].map((broken) => audit(broken, [375])));
  assert.deepEqual(phone, []);
  assert.deepEqual(title, ['blueprint zoom: at Corner the text "Pro plan" is in view']);
  assert.deepEqual(far, ['blueprint zoom: at Button the card is only 1.6 times as large as at Whole card']);
});

test('in forced colors the zoom drawing has its marks where they are without them, at each stop', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const forced = async (broken) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${base}/zoom?${broken}`);
    const issues = await auditForcedMarks(page, TIMEOUTS);
    await page.close();
    return issues;
  };
  const [right, corner] = await Promise.all(['', 'forced corner'].map(forced));
  assert.deepEqual(right, []);
  assert.ok(corner.length, 'nothing was reported');
  for (const issue of corner) assert.match(issue, /^in forced colors blueprint zoom: (the component|the label "Corner"|a line) lies \d+px from where it lies without them \(at Corner\)$/);
});

test('at the whole card the small map stands clear of the card, and at the buttons no other text is in view', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const [over, near, above] = await Promise.all(['map over', 'map near', 'text above'].map(async (broken) => (await readStops(broken, [1280])).issues));
  assert.deepEqual(over, ['blueprint zoom: its small map covers the component (at Whole card)']);
  assert.deepEqual(near, ['blueprint zoom: its small map is 3px from the component, closer than 4px (at Whole card)']);
  // the whole line is in view, so no edge cuts it
  assert.deepEqual(above, ['blueprint zoom: at Button a line of the text "For teams" above the buttons is in view']);
});

test('at the buttons each button in view is whole, and so is its text', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const [other, outline, cut] = await Promise.all(['other button', 'other outline', 'cut button'].map(async (broken) => (await readStops(broken, [1280])).issues));
  // 12px of the next button at the edge, and then half of its 2px outline.
  for (const issues of [other, outline]) assert.deepEqual(issues, ['blueprint zoom: at Button only a part of the button "Later" is in view']);
  assert.deepEqual(cut, ['blueprint zoom: at Button only a part of the button "Upgrade" is in view', 'blueprint zoom: at Button its edge cuts through the text "Upgrade"']);
});

test('with a larger text the labels stay in the zoom drawing, and its stops still show each size', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const [right, edge, drops] = await Promise.all(['', 'edge', 'drops'].map(async (broken) => {
    const { issues, byWidth } = await readStops(broken, [1280, 768, 375]);
    assert.deepEqual(issues, [], `the page breaking "${broken}" is wrong at the usual text size`);
    return auditLargeText(browser, `${base}/zoom?${broken}`, byWidth, TIMEOUTS);
  }));
  const at = [[1280, 24], [375, 24], [768, 20], [1280, 32]].map(([width, text]) => `${width}px: with ${text}px text blueprint zoom:`);
  assert.deepEqual(right, []);
  assert.deepEqual(edge, at.map((where) => `${where} the label "Corner" runs out of the drawing (at Corner)`));
  assert.deepEqual(drops, at.map((where) => `${where} it no longer shows the size "Text" (font-size)`));
});
