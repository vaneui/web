// The audit's check of the blueprint drawings (auditBlueprints and unscriptedIssues in
// scripts/audit-site.mjs) in a real Chromium, on a small page with one drawing: the drawing passes,
// and each way to get it wrong is reported, as itself. Needs Chromium (./chromium.mjs): skipped
// without one, except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { auditBlueprints, readBlueprints, unscriptedIssues } from '../audit-site.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

const label = (word, value, at, measures, shows = `${word} <b>${value}</b>`) => `<span data-blueprint-label="${word}" data-value="${value}" ${measures} style="${at}">${shows}</span>`;

// A Button sm as @vaneui/ui draws it (32px tall, 12px padding, a squircle of 8px drawn at 2.4 times
// that), enlarged four times at 140, 86 in a drawing of 600 by 300
const HEIGHT = label('Height', 32, 'left: 40px; top: 138px', 'data-measure="height" data-of=".vane-button"');
const PADDING = label('Padding', 12, 'left: 440px; top: 240px', 'data-measure="padding-right" data-of=".vane-button"');
const GAP = label('Gap', 6, 'left: 240px; top: 40px', 'data-measure="gap" data-of=".vane-button svg" data-to=".vane-text-run"');
const CORNER = label('Corner', 8, 'left: 100px; top: 40px', 'data-measure="radius" data-of=".vane-button"');
const LINE = label('Line height', 20, 'left: 490px; top: 138px', 'data-measure="line-height" data-of=".vane-text-run"', 'Line <b>20</b>');
const TEXT = label('Text', 14, 'left: 320px; top: 240px', 'data-measure="font-size" data-of=".vane-text-run"');
const CAPTION = '<figcaption class="sr-only">Button sm. Height 32px, Padding 12px, Gap 6px, Corner 8px, Line height 20px, Text 14px.</figcaption>';

const COMPONENT = '<div data-blueprint-subject inert style="transform: translate(140px, 86px) scale(4)"><button type="button" class="vane-button" data-size="sm"><svg width="16" height="16"><path d="M2 8h12"/></svg><span class="vane-text-run">Save</span></button></div>';
const LINES = '<svg class="lines" aria-hidden="true"><path d="M130 86V214"/></svg>';

const FIGURE = `<figure data-blueprint="button" data-drawn>
${COMPONENT}
${LINES}
<div class="labels" aria-hidden="true">${HEIGHT}${PADDING}${GAP}${CORNER}${LINE}${TEXT}</div>
${CAPTION}
</figure>`;

const pageOf = (figure, { title = 'Button', css = '' } = {}) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Drawing</title><link rel="icon" href="data:,"><style>
  body { margin: 0; font: 16px/1.5 sans-serif; background: #fff; }
  [data-blueprint] { position: relative; overflow: hidden; margin: 0; width: 600px; height: 300px; background: #fff; }
  [data-blueprint-subject] { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
  .lines, .labels { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: #155dfc; }
  .labels span { position: absolute; white-space: nowrap; padding: 2px 4px; background: #fff; color: #155dfc; font: 14px/18px sans-serif; }
  .bare span:first-child { background: none; }
  .vane-button { box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border: 0; margin: 0; font: 14px/20px sans-serif;
    --squircle-scale: 2.4; border-radius: 19.2px; corner-shape: squircle; background: #eee; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  ${css}
</style></head>
<body><main><h1>${title}</h1>${figure}<h2>Basic usage</h2><p>Text</p></main></body></html>`;

let browser;
let unavailable = '';
before(async () => { ({ browser, unavailable } = await launchChromium()); });
after(async () => { await browser?.close(); });

/** The issues of one page, with little time to redraw since these pages never do */
async function audit(html, options = {}) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.setContent(html);
    return (await auditBlueprints(page, { width: 1280, drawTimeout: 300, redrawTimeout: 300, ...options })).issues;
  } finally {
    await page.close();
  }
}

/** The drawing with each `[from, to]` applied; what it replaces must be there */
function change(swaps, options) {
  return pageOf(swaps.reduce((figure, [from, to]) => {
    assert.ok(figure.includes(from), `the sample has no ${from}`);
    return figure.replace(from, to);
  }, FIGURE), options);
}
const moved = (html, left, top) => html.replace(/left: \d+px; top: \d+px/, `left: ${left}px; top: ${top}px`);

test('a drawing with true sizes and readable labels passes', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await audit(pageOf(FIGURE), { expected: 'button' }), []);
  // a label without a number names something, and a visible caption sits beside the labels
  const named = '<span data-blueprint-label="Our softer curve" style="left: 200px; top: 8px">Our softer curve</span>';
  assert.deepEqual(await audit(change([[GAP, named]])), []);
  assert.deepEqual(await audit(change([['class="sr-only"', 'style="position: absolute; left: 0; bottom: 0; font-size: 12px; width: 280px"']])), []);
});

// Each way to get a drawing wrong: what changes in it, the one thing the audit says, and what else has
// to change with it (the caption of a wrong number agrees with the label)
const WRONG = {
  'a number that is not the size': [HEIGHT, HEIGHT.replaceAll('32', '33'), /the label "Height" says 33, the component measures 32$/, ['Height 32px', 'Height 33px']],
  'the radius a squircle is drawn at': [CORNER, CORNER.replaceAll('8<', '19.2<').replace('data-value="8"', 'data-value="19.2"'), /the label "Corner" says 19\.2, the component measures 8$/, ['Corner 8px', 'Corner 19.2px']],
  'a number the label does not show': [GAP, GAP.replace('<b>6</b>', '<b>7</b>'), /the label "Gap" shows "Gap 7", not its number 6/],
  'a number with a unit': [GAP, GAP.replace('<b>6</b>', '<b>6px</b>'), /the label "Gap" shows "Gap 6px": the word, or a shorter form of it, and the number without a unit/],
  'a word that names another measure': [PADDING, PADDING.replace('padding-right', 'height').replace('"12"', '"32"').replace('<b>12', '<b>32'), /the label "Padding" measures height/, ['Padding 12px', 'Padding 32px']],
  'a part that is not in the component': [TEXT, TEXT.replace('data-of=".vane-text-run"', 'data-of=".vane-title"'), /the label "Text": its data-of "\.vane-title" is nothing in the component/],
  'a prop name for a word': ['data-blueprint-label="Gap"', 'data-blueprint-label="gapSm"', /the label "gapSm" is not plain words/, ['Gap 6px', 'gapSm 6px']],
  'a label past the edge of the drawing': [LINE, moved(LINE, 570, 138), /the label "Line height" runs out of the drawing/],
  'two labels on one another': [CORNER, moved(CORNER, 215, 45), /the labels "Gap 6" and "Corner 8" cover each other/],
  'text under 12px': [TEXT, TEXT.replace('style="', 'style="font-size: 11px; '), /the label "Text" is 11px text, under 12px/],
  'text under 12px as painted': [TEXT, TEXT.replace('style="', 'style="transform: scale(.75); '), /the label "Text" is 10\.5\d*px text, under 12px/],
  'a faint label': [TEXT, TEXT.replace('style="', 'style="color: oklch(75% .1 262); '), /the label "Text" has a contrast of 2\.\d+:1/],
  'a label that is faint on the component under it': [HEIGHT, moved(HEIGHT, 200, 100), /the label "Height" has a contrast of 1:1/, ['data-size="sm"', 'data-size="sm" style="background: #155dfc"'], ['class="labels"', 'class="labels bare"']],
  'a label that is still fading in': [TEXT, TEXT.replace('style="', 'style="opacity: .5; '), /the label "Text" is see-through \(opacity 0\.5\)/],
  'a seventh label': [TEXT, `${TEXT}<span data-blueprint-label="Icon" style="left: 8px; top: 8px">Icon</span>`, /7 labels, more than 6/],
  'no label with a size': [`${HEIGHT}${PADDING}${GAP}${CORNER}${LINE}${TEXT}`, '<span data-blueprint-label="Button" style="left: 8px; top: 8px">Button</span>', /no label shows a size/],
  'labels read out next to the caption': ['class="labels" aria-hidden="true"', 'class="labels"', /is read out next to the caption/],
  'no lines': [LINES, '', /it has no lines/],
  'a component read as a live control': ['data-blueprint-subject inert', 'data-blueprint-subject', /is not a picture: a screen reader reads it|takes focus: button "Save"/],
  'a hidden component that still takes focus': ['data-blueprint-subject inert', 'data-blueprint-subject aria-hidden="true"', /the component in it takes focus: button "Save"/],
  'a component cut off by the drawing': ['translate(140px, 86px)', 'translate(420px, 86px)', /the component runs out of the drawing|what the label ".+" measures is out of the drawing/],
  'a component that is not enlarged': ['scale(4)', 'scale(1)', /the component is not enlarged \(1 times its size\)/],
  'no component': [COMPONENT, '<div data-blueprint-subject inert><img alt="" src="data:,"></div>', /it shows no VaneUI component/],
  'no caption': [CAPTION, '', /it has no <figcaption>/],
  'a caption nobody can read': ['<figcaption class="sr-only"', '<figcaption hidden', /its caption is hidden from screen readers/],
  'a caption without the component': ['Button sm.', 'A drawing, sm.', /its caption does not name the component, Button/],
  'a caption without the size': ['Button sm.', 'Button.', /its caption does not name the size \(sm\)/],
  'a caption with another number': ['Corner 8px', 'Corner 19px', /its caption does not say "Corner 8px"/],
  'a drawing whose lines never come': [' data-drawn', '', /its lines are never drawn/],
  'a drawing in a plain box': [FIGURE, FIGURE.replace('<figure', '<div').replace('</figure>', '</div>'), /it is a <div>, not a <figure>/],
  'a drawing under the content': [FIGURE, `<h2>Before</h2>${FIGURE}`, /it is not between the page title and the content/],
};

test('each way to get a drawing wrong is reported, and nothing else', { timeout: 180_000, concurrency: 6 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  await Promise.all(Object.entries(WRONG).map(([name, [from, to, expected, ...also]]) => t.test(name, async () => {
    const issues = await audit(change([[from, to], ...also]));
    assert.ok(issues.length > 0, 'nothing was reported');
    for (const issue of issues) assert.match(issue, expected);
  })));
});

test('a page that should have a drawing and has none is reported, and any other page without one is not', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await audit(pageOf('')), []);
  assert.deepEqual(await audit(pageOf(''), { expected: 'button' }), ['blueprint button: the page has no drawing']);
  assert.deepEqual(await audit(pageOf(FIGURE), { expected: 'badge' }), ['blueprint badge: the page draws button']);
});

test('lines that come late, and a label still fading in, are waited for', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const late = change([[' data-drawn', '']], { css: '.labels { animation: show .4s both; } @keyframes show { from { opacity: 0; } }' })
    .replace('</main>', "</main><script>setTimeout(() => document.querySelector('figure').setAttribute('data-drawn', ''), 600)</script>");
  assert.deepEqual(await audit(late, { drawTimeout: 10_000, redrawTimeout: 5_000 }), []);
});

/* ---------- the size ladder ---------- */

const STEPS = { xs: 24, sm: 32, md: 36, lg: 40, xl: 48 };
/** Five Buttons on one base line, five times their size, and a ruler from 0 to 48 at the side */
function ladder({ steps = STEPS, align = 'flex-end', ruler = [0, 24, 48], shift = 0 } = {}) {
  const names = Object.keys(steps);
  const tick = (n) => `<span data-blueprint-tick data-value="${n}" style="left: 10px; top: ${20 + (48 - n) * 5 + (n ? shift : 0)}px; transform: translateY(-50%)">${n}</span>`;
  return pageOf(`<figure data-blueprint="sizes" data-drawn style="height: 310px">
<div data-blueprint-subject inert style="transform: translate(70px, 20px) scale(5); display: flex; gap: 4px; height: 48px; align-items: ${align}">${names.map((name) => `<button type="button" class="vane-button" data-size="${name}" style="height: ${STEPS[name]}px; width: 16px; padding: 0">Go</button>`).join('')}</div>
${LINES}
<div class="labels" aria-hidden="true">${ruler.map(tick).join('')}${names.map((name, i) => label(name, steps[name], `left: ${80 + i * 100}px; top: 275px`, `data-measure="height" data-of=".vane-button[data-size=${name}]"`)).join('')}</div>
<figcaption class="sr-only">Button sizes. ${names.map((name) => `${name} ${steps[name]}px`).join(', ')}.</figcaption>
</figure>`, { title: 'Spacing and Layout' });
}

test('the size ladder: five sizes on one base line, with a ruler that starts there', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await audit(ladder(), { expected: 'sizes' }), []);
  assert.deepEqual(await audit(ladder({ steps: { ...STEPS, md: 34 } })), ['blueprint sizes: the label "md" says 34, the component measures 36']);
  assert.deepEqual(await audit(ladder({ steps: { xs: 24, sm: 32, md: 36, lg: 40 } })), ['blueprint sizes: it shows the sizes xs, sm, md, lg, not xs, sm, md, lg, xl']);
  assert.deepEqual(await audit(ladder({ ruler: [0, 24] })), ['blueprint sizes: the ruler has no 48']);
  assert.deepEqual(await audit(ladder({ shift: 10 })), ["blueprint sizes: the ruler's 24 is 10px off", "blueprint sizes: the ruler's 48 is 10px off"]);
  assert.ok((await audit(ladder({ align: 'flex-start' }))).includes('blueprint sizes: the sizes do not stand on one base line'));
});

/* ---------- without JavaScript ---------- */

test('without JavaScript the component shows in its box, which has the height it keeps', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const read = async (html) => { await page.setContent(html); return (await page.evaluate(readBlueprints))[0]; };
  // What the server sends: the component at its own size in the middle, no lines and no labels
  const server = (css = '', attributes = '') => pageOf(`<figure data-blueprint="button"${attributes}>${COMPONENT.replace(/style="[^"]*"/, 'style="inset: 0; display: grid; place-content: center"')}${CAPTION}</figure>`, { css });
  const drawn = await read(pageOf(FIGURE));
  assert.deepEqual(unscriptedIssues(await read(server()), drawn), []);
  assert.deepEqual(unscriptedIssues(await read(server('[data-blueprint] { height: 120px; }')), drawn), ['blueprint button: without JavaScript the drawing is 120px tall and with it 300px, so the page jumps']);
  assert.deepEqual(unscriptedIssues(await read(server('[data-blueprint-subject] { visibility: hidden; }')), drawn), ['blueprint button: without JavaScript the component does not show in its box']);
  assert.deepEqual(unscriptedIssues(await read(server('[data-blueprint-subject] { translate: 700px 0; }')), drawn), ['blueprint button: without JavaScript the component does not show in its box']);
  assert.deepEqual(unscriptedIssues(await read(server('', ' data-drawn')), drawn), ['blueprint button: without JavaScript it says it is drawn']);
  await page.close();
});
