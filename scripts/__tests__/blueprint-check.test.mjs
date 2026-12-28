// The audit's check of the blueprint drawings (auditBlueprints and unscriptedIssues in
// scripts/audit-site.mjs) in a real Chromium, on a small page with one drawing: the drawing passes,
// and each way to get it wrong is reported, as itself. The same drawing on paper, with larger text, or
// without its scripts is in blueprint-modes.test.mjs. Needs Chromium (./chromium.mjs): skipped without
// one, except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGE_SAYS, auditBlueprints, auditForcedColors, readDrawings, unscriptedIssues } from '../audit-site.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

const label = (word, value, at, measures, shows = `${word} <b>${value}</b>`) => `<span data-blueprint-label="${word}" data-value="${value}" ${measures} style="${at}">${shows}</span>`;

// A Button sm as @vaneui/ui draws it (32px tall, 12px padding, a squircle of 8px drawn at 2.4 times
// that) and 80px wide, enlarged four times at 140, 86 in a drawing of 600 by 300: up to 460, 214. The paper's
// squares are 4px of the Button, 16px on the screen, and cross at its corner: it is 20 of them wide and 8 high
const HEIGHT = label('Height', 32, 'left: 40px; top: 138px', 'data-measure="height" data-of=".vane-button"');
const PADDING = label('Padding', 12, 'left: 440px; top: 240px', 'data-measure="padding-right" data-of=".vane-button"');
const GAP = label('Gap', 6, 'left: 240px; top: 40px', 'data-measure="gap" data-of=".vane-button svg" data-to=".vane-text-run"');
const CORNER = label('Corner', 8, 'left: 100px; top: 40px', 'data-measure="radius" data-of=".vane-button"');
const LINE = label('Line height', 20, 'left: 490px; top: 138px', 'data-measure="line-height" data-of=".vane-text-run"', 'Line <b>20</b>');
const TEXT = label('Text', 14, 'left: 320px; top: 240px', 'data-measure="font-size" data-of=".vane-text-run"');
const ICON = label('Icon', 16, 'left: 200px; top: 240px', 'data-measure="width" data-of=".vane-button svg"');
const CAPTION = '<figcaption class="sr-only">Button sm, drawn at 4 times its size. Height 32px, Padding 12px, Gap 6px, Corner 8px, Line height 20px, Text 14px.</figcaption>';

const COMPONENT = '<div data-blueprint-subject inert style="transform: translate(140px, 86px) scale(4)"><button type="button" class="vane-button" data-size="sm"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M3 12h18"/></svg><span class="vane-text-run">Save</span></button></div>';
// The plain round corner, 32px in radius at this enlargement: a dashed circle, in it a cross and one radius, and from there a line to its label
const CIRCLE = '<circle cx="172" cy="118" r="32" stroke-dasharray="5 4"/>';
const IN_CIRCLE = '<path d="M167 118h10M172 113v10M172 118L149.4 95.4"/>';
// These lie on the Button, in the gray of the words
const IN_WORDS = `<g stroke="#595959">${CIRCLE}${IN_CIRCLE}</g>`;
const LEADER = '<path d="M149.4 95.4L138 62"/>';
// In the order of the labels: the height, the padding, the gap, the plain round corner and a line of the text
const LINES = `<svg class="lines" aria-hidden="true"><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 3H6"/></pattern></defs>
<path d="M130 86V214M126 86H134M126 214h8"/><path d="M412 226H460"/><line x1="252" y1="74" x2="276" y2="74"/>${IN_WORDS}${LEADER}<path d="M462 110v80"/></svg>`;

const FIGURE = `<figure data-blueprint="button" data-drawn>
${COMPONENT}
${LINES}
<div class="labels" aria-hidden="true">${HEIGHT}${PADDING}${GAP}${CORNER}${LINE}${TEXT}</div>
${CAPTION}
</figure>`;

const pageOf = (figure, { title = 'Button', css = '' } = {}) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Drawing</title><link rel="icon" href="data:,"><style>
  :root { --lp-mark: #155dfc; }
  body { margin: 0; font: 16px/1.5 sans-serif; background: #fff; }
  [data-blueprint] { --at: 140px 86px; --square: 16px; --grid: rgb(0 0 0 / .07); position: relative; overflow: hidden; margin: 0; width: 600px; height: 300px;
    background: linear-gradient(var(--grid) 1px, transparent 1px) var(--at) / var(--square) var(--square), linear-gradient(90deg, var(--grid) 1px, transparent 1px) var(--at) / var(--square) var(--square), #fff; }
  [data-blueprint-subject] { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
  .lines, .labels { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: #7a7a7a; }
  pattern path { stroke-opacity: .4; }
  .labels span { position: absolute; white-space: nowrap; padding: 2px 4px; background: #fff; color: #595959; font: 14px/18px sans-serif; }
  .labels b, .labels [data-blueprint-tick] { color: #000; }
  .bare span:first-child { background: none; }
  .vane-button { box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; height: 32px; white-space: nowrap; padding: 0 12px; border: 0; margin: 0; font: 14px/20px sans-serif;
    --squircle-scale: 2.4; border-radius: 19.2px; corner-shape: squircle; background: #eee; }
  .vane-text-run { width: 34px; }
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
    if (options.forced) return await auditForcedColors(page, options.forced);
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
/** A caption for the eye in the lower right corner, from 280 down, and over it a label 22px tall that ends at `bottom` */
const CORNER_CAPTION = ['class="sr-only"', 'style="position: absolute; right: 0; bottom: 0; width: 290px; height: 20px; overflow: hidden"'];
const textDownTo = (bottom) => [TEXT, moved(TEXT, 320, bottom - 22)];

test('a drawing with true sizes and readable labels passes', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await audit(pageOf(FIGURE), { expected: 'button' }), []);
  // a label without a number names something, and a visible caption sits beside the labels
  const named = '<span data-blueprint-label="Our softer curve" style="left: 200px; top: 8px">Our softer curve</span>';
  assert.deepEqual(await audit(change([[GAP, named]])), []);
  assert.deepEqual(await audit(change([['class="sr-only"', 'style="position: absolute; left: 0; bottom: 0; font-size: 12px; width: 280px"']])), []);
  assert.deepEqual(await audit(change([textDownTo(276), CORNER_CAPTION])), []);
  // a size in fractions of a pixel is fine where the drawing is small, and an icon in its own square
  assert.deepEqual(await audit(change([[HEIGHT, HEIGHT.replaceAll('32', '31.7')], ['Height 32px', 'Height 31.7px']], { css: '.vane-button { height: 31.7px; }' }), { width: 1024 }), []);
  assert.deepEqual(await audit(change([[TEXT, ICON], ['Text 14px', 'Icon 16px'], ['<path d="M462', '<path d="M188 226h64"/><path d="M462']])), []);
});

/** Hatching over a part of the drawing, under its lines */
const hatched = (d) => ['<path d="M130 86V214', `<path style="fill: url(#hatch); fill-rule: evenodd" stroke="none" d="${d}"/><path d="M130 86V214`];
const sized = (word, value, measure) => label(word, value, 'left: 260px; top: 40px', `data-measure="${measure}" data-of=".vane-button"`);

/** The Button with a corner of 2px, so with a circle of 8px in radius, drawn as `lines`; or of another size */
const cornered = (lines, corner = 2) => [
  [`${IN_WORDS}${LEADER}`, lines],
  [CORNER, CORNER.replace('"8"', `"${corner}"`).replace('>8<', `>${corner}<`)], ['Corner 8px', `Corner ${corner}px`],
  ['<div class="labels"', `<style>.vane-button { border-radius: ${2.4 * corner}px; }</style><div class="labels"`],
];
const SMALL_LEADER = '<path d="M142.3 88.3L138 62"/>';
const small = (inside, dashes = '') => cornered(`<circle cx="148" cy="94" r="8"${dashes}/>${inside}`);
/** A label with its word in another color; an outline around the Button, a little softer than its plain round corner, as a squircle is */
const painted = (html, color) => html.replace('style="', `style="color: ${color}; `);
const outlined = (color) => ['<path d="M130 86V214', `<rect x="140" y="86" width="320" height="128" rx="38" stroke="${color}" stroke-width="2"/><path d="M130 86V214`];
/** The Button with another surface under the lines of its corner: this one is as light and dark as a photo of dry grass */
const on = (background) => ['data-size="sm"', `data-size="sm" style="background: ${background}"`];
const GRASS = 'repeating-linear-gradient(40deg, #8d7a55 0 2px, #a8925f 2px 4px, #6f5f40 4px 5px)';
/** The lines of the corner once more under them, wider and in the color of the paper; here with other changes in it */
const halo = (how = 'stroke: #fff; stroke-width: 3.5') => [CIRCLE, `<g class="halo" style="${how}">${CIRCLE}${IN_CIRCLE}</g>${CIRCLE}`];
/** The marked corner on a photo that fills the Button */
const GRASS_PHOTO = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="32"><linearGradient id="g" gradientUnits="userSpaceOnUse" x2="3" y2="4" spreadMethod="repeat"><stop stop-color="#6f5f40"/><stop offset="1" stop-color="#a8925f"/></linearGradient><rect width="80" height="32" fill="url(#g)"/></svg>');
const PHOTO = [
  ['<svg viewBox', `<img class="vane-img" alt="" style="position: absolute; z-index: -1; inset: 0; border-radius: inherit; corner-shape: inherit" src="data:image/svg+xml,${GRASS_PHOTO}"><svg viewBox`],
  ['data-size="sm"', 'data-size="sm" style="position: relative; isolation: isolate"'],
  [CORNER, CORNER.replace('.vane-button', '.vane-img')],
];
/** A surface with a stroke of a letter or an icon that the circle crosses, 4px wide on the screen; one with a border. Both are as gray as the lines */
const LETTER = 'linear-gradient(90deg, #0000 10px, #696969 10px 11px, #0000 11px), #fff';
const BORDER = '#fff; box-shadow: inset 0 0 0 1px #7a7a7a';
const COVERS = /the circle of the label "Corner" covers \d+px of the component or the drawing beside its lines$/;
/** An entry of WRONG from a list of changes */
const wrong = (expected, [first, ...also]) => [...first, expected, ...also];

// Each way to get a drawing wrong: what changes in it, the one thing the audit says, and what else has
// to change with it (the caption of a wrong number agrees with the label)
/**
 * A caption the eye reads, in the corner of the paper: the component and its enlargement as `shown`
 * (hidden from screen readers, as the site's are), and the words a screen reader hears
 */
const SHOWN_CAPTION = (shown, heard = 'Button sm, drawn at 4 times its size. Height 32px, Padding 12px, Gap 6px, Corner 8px, Line height 20px, Text 14px.') => '<figcaption style="position: absolute; left: 0; bottom: 0; font-size: 12px; width: 280px">'
  + `<span aria-hidden="true">Button sm</span> <span aria-hidden="true">${shown}</span><span class="sr-only">${heard}</span></figcaption>`;

const WRONG = {
  'a number that is not the size': [HEIGHT, HEIGHT.replaceAll('32', '33'), /the label "Height" says 33, the component measures 32$/, ['Height 32px', 'Height 33px']],
  'the radius a squircle is drawn at': [CORNER, CORNER.replaceAll('8<', '19.2<').replace('data-value="8"', 'data-value="19.2"'), /the label "Corner" says 19\.2, the component measures 8$/, ['Corner 8px', 'Corner 19.2px']],
  'a number that is only near the size': [HEIGHT, HEIGHT, /the label "Height" says 32, the component measures 31\.89$/, ['<div class="labels"', '<style>.vane-button { height: 31.9px; }</style><div class="labels"']],
  'a number that is no whole or half one': [HEIGHT, HEIGHT.replaceAll('32', '32.2'), /the label "Height" says 32\.2, not a whole or a half number/, ['Height 32px', 'Height 32.2px'], ['<div class="labels"', '<style>.vane-button { height: 32.2px; }</style><div class="labels"']],
  'an icon as tall as the box around its drawing': [TEXT, ICON.replace('"width"', '"height"').replaceAll('16', '20'), /the label "Icon" says 20, the icon is drawn 16 by 16/, ['Text 14px', 'Icon 20px'], ['height="16"', 'height="20"'], ['<path d="M462', '<path d="M196 110v80"/><path d="M462']],
  'a word no measure is known for': [GAP, GAP.replaceAll('Gap', 'Space'), /the label "Space": no measure is known for the word/, ['Gap 6px', 'Space 6px']],
  'a width written on the example': [GAP, sized('Width', 92, 'width'), /the label "Width" is a size the example sets/, [PADDING, ''], ['Gap 6px', 'Width 92px'], ['data-size="sm"', 'data-size="sm" style="width: 92px"'], ['M130', 'M140 74h368M130']],
  'a width that follows the room around it': [GAP, sized('Width', 80, 'width'), /the label "Width" is a size the example sets/, ['Gap 6px', 'Width 80px'], ['data-size="sm"', 'data-size="sm" style="flex: 1"'], ['scale(4)', 'scale(4); display: flex; width: 80px'], ['M130', 'M140 74h320M130']],
  'a component beside its lines': ['class="lines"', 'class="lines" style="left: 5px; top: -4px"', /no line lies along what the label "(Height|Padding|Gap|Corner|Line height)" measures: the nearest is [45](\.\d+)?px off/],
  'a size without its line': ['<path d="M412 226H460"/>', '', /no line lies along what the label "Padding" measures/],
  'a corner circle on the hatching': [...hatched('M140 86h48v128h-48z'), /the circle of the label "Corner" lies on the hatching, and another corner is free of it/],
  'a small corner circle with dashes': wrong(/the circle of the label "Corner" is 8px in radius and dashed: under 10px it is one plain line$/, small(SMALL_LEADER, ' stroke-dasharray="5 4"')),
  'a small corner circle with a cross': wrong(/the circle of the label "Corner" is 8px in radius and has a cross or a radius drawn in it: under 10px it is empty$/, small(`<path d="M145.3 94h5.4M148 91.3v5.4"/>${SMALL_LEADER}`)),
  'a small corner circle with a radius that runs on to the label': wrong(/the circle of the label "Corner" is 8px in radius and has a cross or a radius drawn in it: under 10px it is empty$/, small('<path d="M148 94L142.3 88.3L138 62"/>')),
  'a large corner circle without dashes': [' stroke-dasharray="5 4"', '', /the circle of the label "Corner" is 32px in radius and not dashed with a cross in it: it looks like a line of the component$/],
  'a large corner circle with nothing in it': [IN_CIRCLE, '', /the circle of the label "Corner" is 32px in radius and not dashed with a cross in it: it looks like a line of the component$/],
  'a corner circle with no line to its label': [LEADER, '', /no line leads from the label "Corner" to its circle$/],
  'a number the label does not show': [GAP, GAP.replace('<b>6</b>', '<b>7</b>'), /the label "Gap" shows "Gap 7", not its number 6/],
  'a number with a unit': [GAP, GAP.replace('<b>6</b>', '<b>6px</b>'), /the label "Gap" shows "Gap 6px": the word, or a shorter form of it, and the number without a unit/],
  'a word that names another measure': [PADDING, PADDING.replace('padding-right', 'height').replace('"12"', '"32"').replace('<b>12', '<b>32'), /the label "Padding" measures height/, ['Padding 12px', 'Padding 32px']],
  'a part that is not in the component': [TEXT, TEXT.replace('data-of=".vane-text-run"', 'data-of=".vane-title"'), /the label "Text": its data-of "\.vane-title" is nothing in the component/],
  'a prop name for a word': ['data-blueprint-label="Gap"', 'data-blueprint-label="gapSm"', /the label "gapSm"( is not plain words|: no measure is known for the word)/, ['Gap 6px', 'gapSm 6px']],
  'a label past the edge of the drawing': [LINE, moved(LINE, 570, 138), /the label "Line height" runs out of the drawing/],
  'two labels on one another': [CORNER, moved(CORNER, 215, 45), /the labels "Gap 6" and "Corner 8" cover each other/, ['L138 62', 'L230 67']],
  'text under 12px': [TEXT, TEXT.replace('style="', 'style="font-size: 11px; '), /the label "Text" is 11px text, under 12px/],
  'text under 12px as painted': [TEXT, TEXT.replace('style="', 'style="transform: scale(.75); '), /the label "Text" is 10\.5\d*px text, under 12px/],
  'a faint label': [TEXT, TEXT.replace('style="', 'style="color: #a0a0a0; '), /the label "Text" has a contrast of 2\.\d+:1/],
  'a label that is faint on the component under it': [HEIGHT, moved(HEIGHT, 300, 138), /the label "Height" has a contrast of 1:1/, ['class="vane-text-run"', 'class="vane-text-run" style="background: #595959"'], ['class="labels"', 'class="labels bare"']],
  'a label that is still fading in': [TEXT, TEXT.replace('style="', 'style="opacity: .5; '), /the label "Text" is see-through \(opacity 0\.5\)/],
  'a seventh label': [TEXT, `${TEXT}<span data-blueprint-label="Icon" style="left: 8px; top: 8px">Icon</span>`, /7 labels, more than 6/],
  'no label with a size': [`${HEIGHT}${PADDING}${GAP}${CORNER}${LINE}${TEXT}`, '<span data-blueprint-label="Button" style="left: 8px; top: 8px">Button</span>', /no label shows a size/],
  'labels read out next to the caption': ['class="labels" aria-hidden="true"', 'class="labels"', /is read out next to the caption/],
  'no lines': [LINES, '', /it has no lines/],
  'a component read as a live control': ['data-blueprint-subject inert', 'data-blueprint-subject', /is not a picture: a screen reader reads it|takes focus: button "Save"/],
  'a hidden component that still takes focus': ['data-blueprint-subject inert', 'data-blueprint-subject aria-hidden="true"', /the component in it takes focus: button "Save"/],
  'a component cut off by the drawing': ['translate(140px, 86px)', 'translate(428px, 86px)', /the component runs out of the drawing|what the label ".+" measures is out of the drawing|no line lies along/],
  'a component that is not enlarged': ['scale(4)', 'scale(1)', /the component is not enlarged \(1 times its size\)|its caption (says "4 times"|does not say)|no line lies along/],
  'no component': [COMPONENT, '<div data-blueprint-subject inert><img alt="" src="data:,"></div>', /it shows no VaneUI component/],
  'no caption': [CAPTION, '', /it has no <figcaption>/],
  'a caption nobody can read': ['<figcaption class="sr-only"', '<figcaption hidden', /its caption is hidden from screen readers/],
  'a caption without the component': ['Button sm', 'A drawing, sm', /its caption does not name the component, Button/],
  'a caption without the size': ['Button sm', 'Button', /its caption does not name the size \(sm\)/],
  'a caption with another number': ['Corner 8px', 'Corner 19px', /its caption does not say "Corner 8px"/],
  'a size twice in the caption': ['Gap 6px', 'Gap 6px, Padding 12px', /its caption says "Padding 12px" twice/],
  'a caption with another enlargement': ['drawn at 4 times', 'drawn at 3.8 times', /its caption says "3\.8 times", the component is drawn at 4 times its size/],
  'a caption that calls an enlargement real': ['drawn at 4 times its size', 'at its real size', /its caption says "real size", the component is drawn at 4 times its size/],
  'a text its box cuts off': ['>Save<', ' style="overflow: hidden">Save changes<', /the component is not whole: "Save changes" is cut off by its box|"Save changes" sticks out of the box around it/],
  'a text that runs out of its box': ['>Save<', '>Save all of them<', /the component is not whole: "Save all of them" sticks out of the box around it/],
  'a field too small for its text': ['>Save</span>', '><input class="vane-input" style="box-sizing: border-box; width: 32px" placeholder="Find a project"></span>', /the component is not whole: "Find a project" is cut off by its field/, [LINE, ''], [TEXT, '']],
  'a label at the caption': [...textDownTo(277), /the label "Text" is 3px from the caption, closer than 4px/, CORNER_CAPTION],
  'a label on the caption': [...textDownTo(282), /the label "Text" covers the caption/, CORNER_CAPTION],
  'a caption on the component': ['class="sr-only"', 'style="position: absolute; left: 150px; top: 100px; font-size: 12px; width: 280px"', /its caption covers the component/],
  'a drawing whose lines never come': [' data-drawn', '', /its lines are never drawn/],
  'a drawing in a plain box': [FIGURE, FIGURE.replace('<figure', '<div').replace('</figure>', '</div>'), /it is a <div>, not a <figure>/],
  'blue lines': ['class="lines"', 'class="lines" style="stroke: #155dfc"', /it has colors that are no gray: 21 93 252 in its lines$/],
  'blue hatching': ['<path d="M0 3H6"/>', '<path d="M0 3H6" stroke="#155dfc" stroke-opacity=".4"/>', /it has colors that are no gray: 21 93 252 in its lines$/],
  'a blue word': [TEXT, painted(TEXT, '#155dfc'), /it has colors that are no gray: 21 93 252 in its labels$/],
  'a blue caption': ['class="sr-only"', 'style="position: absolute; left: 0; bottom: 0; font-size: 12px; width: 280px; color: #155dfc"', /it has colors that are no gray: 21 93 252 in its caption$/],
  'a tinted paper edge': ['<figure', '<figure style="border: 1px solid #a9c4fe"', /it has colors that are no gray: 169 196 254 in its paper$/],
  'a number that is not the ink of the page': [TEXT, TEXT.replace('<b>', '<b style="color: #222">'), /its numbers are not the ink of the page, 0 0 0: 34 34 34 at "Text"$/],
  'a number the words beside it cannot be fainter than': [TEXT, TEXT.replace('<b>14</b>', '14'), /it has numbers in no element of their own: "Text"$/],
  'a word as strong as its number': [TEXT, painted(TEXT, '#000'), /its numbers do not stand out from its words and lines: 21:1 at "Text", its word 21:1$/],
  'a line as strong as its number': ['<path d="M130 86V214', '<path stroke="#333" d="M130 86V214', /its numbers do not stand out from its words and lines: 21:1 at "Height", its line 12\.63:1$/],
  'a faint dimension line': ['<path d="M130 86V214', '<path stroke-opacity=".5" d="M130 86V214', /its lines have a contrast under 3:1 on the paper: 1\.\d+:1 at "Height"$/],
  'a faint outline': [...outlined('#aaa'), /the outline of its component has a contrast of 2\.32:1 on the paper, under 3:1$/],
  'a corner on a photo': [...on(GRASS), /the circle of the label "Corner" is lost on what is beside its line: under 3:1 along \d\d% of it, and under 2\.5:1 for \d\d+px on end$/],
  'a corner on a surface as gray as its lines': [...on('#8a8a8a'), /the circle of the label "Corner" is lost on what is beside its line: under 3:1 along \d\d% of it, and under 2\.5:1 for \d\d+px on end$/],
  'a corner a little too faint all along': [...on('#a3a3a3'), /the circle of the label "Corner" is lost on what is beside its line: under 3:1 along \d\d% of it$/],
  'a corner that is lost on a part of the component': [...on('linear-gradient(90deg, #eee 9px, #999 9px)'), /the circle of the label "Corner" is lost on what is beside its line/],
  'a corner whose cross and radius alone are lost': [...on('radial-gradient(circle at 8px 8px, #888 6px, #eee 6px)'), /the circle of the label "Corner" is lost on what is beside its line/],
  'a corner circle with a hole of two dashes': [...on('linear-gradient(#999, #999) 0 4.5px / 2px 6.5px no-repeat, #eee'), /the circle of the label "Corner" is lost on what is beside its line: under 3:1 along \d% of it, and under 2\.5:1 for \d+px on end$/],
  'a small corner circle on a surface as gray as it is': wrong(/the circle of the label "Corner" is lost on what is beside its line/, [...small(SMALL_LEADER), on('#8a8a8a')]),
  'a corner in a color of its own': [CIRCLE, CIRCLE.replace('r="32"', 'r="32" stroke="#5a5a5a"'), /the circle of the label "Corner" is not drawn like the other lines/],
  'a corner in heavier lines': [CIRCLE, CIRCLE.replace('r="32"', 'r="32" stroke-width="3"'), /the circle of the label "Corner" is not drawn like the other lines/],
  'a corner on a photo with nothing to set it off': wrong(/the circle of the label "Corner" is lost on what is beside its line/, PHOTO),
  'a halo on the surface of the component': wrong(COVERS, [halo()]),
  'a halo on a surface almost as light as the paper': wrong(COVERS, [halo(), on('#f3f3f3')]),
  'a halo on an icon': wrong(COVERS, [halo(), on(LETTER)]),
  'a halo on the border': wrong(COVERS, [halo(), on(BORDER)]),
  'a small corner circle with a halo': wrong(COVERS, [...small(SMALL_LEADER), ['<circle cx="148"', '<circle cx="148" cy="94" r="8" style="stroke: #fff; stroke-width: 4"/><circle cx="148"']]),
  'a halo on a photo wider than it may be': wrong(COVERS, [...PHOTO, halo('stroke: #fff; stroke-width: 7')]),
  'a halo on a photo that cuts the outline': wrong(COVERS, [...PHOTO, outlined('#7a7a7a'), halo()]),
  'a faint caption': ['class="sr-only"', 'style="position: absolute; left: 0; bottom: 0; font-size: 12px; width: 280px; color: #999"', /its caption has a contrast of 2\.85:1$/],
  'an accent that went gray with the drawing': ['<div class="labels"', '<style>:root { --lp-mark: #595959; }</style><div class="labels"', /the site's accent \(--lp-mark\) around it is 89 89 89, no longer a color$/],
  'squares that are not as faint as they were': ['<figure', '<figure style="--grid: rgb(0 0 0 / .2)"', /the lines of its squares are 204 204 204 on the paper, not 237 237 237$/],
  'a drawing under the content': [FIGURE, `<h2>Before</h2>${FIGURE}`, /it is not between the page title and the content/],
  // The caption the eye reads gives the enlargement as a bare "4×", the words for it only to a screen reader
  'an enlargement shown with no words for it': [CAPTION, SHOWN_CAPTION('4×'), /its caption shows "4×" with no words for it: say that the drawing is 4 times the component's size/],
  // The words are there for the eye, and a screen reader hears no enlargement at all
  'an enlargement a screen reader is not told': [CAPTION, SHOWN_CAPTION('drawn at 4×', 'Button sm. Height 32px, Padding 12px, Gap 6px, Corner 8px, Line height 20px, Text 14px.'), /its caption does not tell a screen reader that the component is drawn at 4 times its size/],
};

test('a caption that shows its enlargement in words to the eye and to a screen reader passes', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await audit(change([[CAPTION, SHOWN_CAPTION('drawn at 4×')]])), []);
  assert.deepEqual(await audit(change([[CAPTION, SHOWN_CAPTION('4× its size')]])), []);
});

test('each way to get a drawing wrong is reported, and nothing else', { timeout: 180_000, concurrency: 6 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  await Promise.all(Object.entries(WRONG).map(([name, [from, to, expected, ...also]]) => t.test(name, async () => {
    const issues = await audit(change([[from, to], ...also]));
    assert.ok(issues.length > 0, 'nothing was reported');
    for (const issue of issues) assert.match(issue, expected);
  })));
});

test('a corner circle may lie on hatching that runs around the whole part, or clear of it', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await audit(change([hatched('M140 86h320v128h-320zM188 126h224v48h-224z')])), []);
  assert.deepEqual(await audit(change([hatched('M412 86h48v128h-48z')])), []);
});

test('a marked corner is seen on the component and leaves it as it is', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // In either gray of the drawing it crosses a letter or an icon, runs along the border, and shares a quarter of its circle with the outline
  for (const gray of ['#595959', '#7a7a7a']) for (const also of [on(LETTER), on(BORDER), outlined('#7a7a7a')]) {
    assert.deepEqual(await audit(change([['<g stroke="#595959"', `<g stroke="${gray}"`], also])), [], `${gray} ${also[1]}`);
  }
  // Nothing is painted past the screen's edge, where a part of the circle lies here
  assert.deepEqual(await audit(change([], { css: 'main { margin-left: -158px; }' })), []);
});

test('on a photo a halo sets a marked corner off, in the color of the paper', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await audit(change([...PHOTO, halo()])), []);
  // Under the outline of the photo it cuts nothing out of that
  const [line, outline] = outlined('#7a7a7a');
  assert.deepEqual(await audit(change([...PHOTO, halo(), ['<path d="M462 110v80"/>', `<path d="M462 110v80"/>${outline.replace(line, '')}`]])), []);
  // The lines are found where they are painted when the drawing lies between two px of the page
  assert.deepEqual(await audit(change([...PHOTO, halo()], { css: 'main { padding: 10.6px 0 0 5.4px; }' })), []);
  // In forced colors the paper is the system's: black here under a light page, white under a dark one
  const photo = (css) => change([...PHOTO, halo('stroke-width: 3.5')], { css });
  for (const [theme, color] of [['light', '#fff'], ['dark', '#000']]) {
    const [issue, ...more] = await audit(photo(`.halo { stroke: ${color}; }`), { forced: theme });
    assert.match(issue, /^in forced colors blueprint button: the circle of the label "Corner" covers \d+px of/);
    assert.deepEqual(more, []);
    assert.deepEqual(await audit(photo(`.halo { stroke: ${color}; } @media (forced-colors: active) { .halo { stroke: Canvas; } }`), { forced: theme }), []);
  }
});

test('a corner circle under 10px in radius is a plain line, also where the line of another size runs through it', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await audit(change(small(SMALL_LEADER))), []);
  // the ends of a line of text led out to the right, as in a field: one starts in the circle, near its middle
  assert.deepEqual(await audit(change(small(`${SMALL_LEADER}<path d="M146 95H480M146 190H480"/>`))), []);
  // from 10px on it keeps its dashes and its cross
  const ten = '<circle cx="150" cy="96" r="10" stroke-dasharray="5 4"/><path d="M146.7 96h6.6M150 92.7v6.6M150 96L142.9 88.9"/><path d="M142.9 88.9L138 62"/>';
  assert.deepEqual(await audit(change(cornered(ten, 2.5))), []);
});

test('a text fits its field when it has room between the paddings', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // A field with 60px of padding, a border and room for this many letters
  const field = (letters, html) => audit(pageOf(`<figure data-blueprint="input" data-drawn>
    <div data-blueprint-subject inert style="transform: translate(140px, 86px) scale(2)">${html}</div>
    <style>.vane-input { box-sizing: border-box; display: block; width: ${letters * 8 + 64}px; height: 32px; padding: 0 40px 0 20px; border: 2px solid; margin: 0; appearance: none; font: 14px/20px monospace; }</style>
    <svg class="lines"><path d="M130 86v64"/></svg>
    <div class="labels" aria-hidden="true">${label('Height', 32, 'left: 20px; top: 104px', 'data-measure="height" data-of=".vane-input"')}</div>
    <figcaption class="sr-only">Input sm, drawn at 2 times its size. Height 32px.</figcaption></figure>`, { title: 'Input' }));
  for (const html of ['<input class="vane-input" data-size="sm" placeholder="Lima">', '<input class="vane-input" data-size="sm" value="Lima">', '<select class="vane-input" data-size="sm"><option>Lima</option></select>']) {
    assert.deepEqual(await field(5, html), [], html);
    assert.deepEqual(await field(3, html), ['blueprint input: the component is not whole: "Lima" is cut off by its field'], html);
  }
});

/** A label of what a component does: the word, and no number */
const doing = (word, to, at, measure = word.toLowerCase()) => `<span data-blueprint-label="${word}" data-measure="${measure}" data-of=".vane-overlay" data-to="${to}" style="${at}">${word}</span>`;
const COVERS_LABEL = doing('Covers', '.vane-card', 'left: 400px; top: 100px');
const CENTERS_LABEL = doing('Centers', '.vane-spinner', 'left: 400px; top: 200px');
const OUTLINE = '<rect x="140" y="86" width="240" height="160"/>';
const CROSS = '<path d="M140 166H380M260 86V246"/>';
const OVERLAY_CAPTION = 'Overlay md, drawn at 4 times its size. It covers the card and centers the spinner.';
/**
 * An Overlay drawn open in place over a card of 60 by 40, at 4 times its size from 140, 86 to 380, 246, with a
 * spinner of 16 in its middle. It has no size of its own, so the drawing marks what it does: an outline along
 * what it covers, a cross in its middle, and the labels Covers and Centers
 */
const overlayPage = (swaps = []) => pageOf(swaps.reduce((figure, [from, to]) => {
  assert.ok(figure.includes(from), `the sample has no ${from}`);
  return figure.replace(from, to);
}, `<figure data-blueprint="overlay" data-drawn>
<div data-blueprint-subject inert style="transform: translate(140px, 86px) scale(4)"><div class="vane-card" data-size="md" style="position: relative; width: 60px; height: 40px; background: #eee"><div class="vane-overlay" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center"><span class="vane-spinner" data-size="md" style="display: block; width: 16px; height: 16px; border-radius: 50%; background: #888"></span></div></div></div>
<svg class="lines" aria-hidden="true">${OUTLINE}${CROSS}</svg>
<div class="labels" aria-hidden="true">${COVERS_LABEL}${CENTERS_LABEL}</div>
<figcaption class="sr-only">${OVERLAY_CAPTION}</figcaption>
</figure>`), { title: 'Overlay' });

test('a component with no size of its own may mark what it does instead: it covers what it sits in, and centers what it holds', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await audit(overlayPage(), { expected: 'overlay' }), []);
  // one of the two is enough, and a size of its own still may be shown next to them
  assert.deepEqual(await audit(overlayPage([[CENTERS_LABEL, ''], [CROSS, '']])), []);
});

test('each way to get what a component does wrong is reported', { timeout: 120_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const cases = {
    'a part that does not cover what it names': [[['inset: 0', 'inset: 4px']], [
      'blueprint overlay: the label "Covers" says it covers what it names, its edges lie 4px off',
      'blueprint overlay: no line shows what the label "Covers" marks: an outline along what covers, the nearest is 16px off',
    ]],
    'what it holds out of its middle': [[['border-radius: 50%', 'border-radius: 50%; margin-left: 8px']], [
      'blueprint overlay: the label "Centers" says it holds what it names in its middle, which lies 4px off',
    ]],
    'no outline along what covers': [[[OUTLINE, '']], [
      'blueprint overlay: no line shows what the label "Covers" marks: an outline along what covers, the nearest is 120px off',
    ]],
    'no cross in the middle of what centers': [[[CROSS, '<path d="M140 120H380"/>']], [
      'blueprint overlay: no line shows what the label "Centers" marks: a line across and a line down through the middle of what centers, the nearest is 120px off',
    ]],
    'a number for what it does': [[[COVERS_LABEL, COVERS_LABEL.replace('data-measure', 'data-value="60" data-measure').replace('>Covers<', '>Covers <b>60</b><')]], [
      'blueprint overlay: the label "Covers" gives the number 60 for what the component does: it shows the word alone',
    ]],
    'a word for another fact': [[[COVERS_LABEL, doing('Covers', '.vane-card', 'left: 400px; top: 100px', 'centers')]], [
      'blueprint overlay: the label "Covers" marks centers',
    ]],
    'a part that is not in the component': [[[CENTERS_LABEL, CENTERS_LABEL.replace('.vane-spinner', '.vane-icon')]], [
      'blueprint overlay: the label "Centers": its data-to ".vane-icon" is nothing in the component',
    ]],
    'a caption that does not say it': [[[OVERLAY_CAPTION, 'Overlay md, drawn at 4 times its size.']], [
      'blueprint overlay: its caption does not say what the label "Covers" marks',
      'blueprint overlay: its caption does not say what the label "Centers" marks',
    ]],
    'no label at all': [[[`${COVERS_LABEL}${CENTERS_LABEL}`, '']], ['blueprint overlay: no label shows a size or what the component does (Covers, Centers)']],
    // A component with sizes of its own shows one of them
    'only what it does, on a component with sizes': [[['data-blueprint="overlay"', 'data-blueprint="card"']], ['blueprint card: no label shows a size']],
  };
  await Promise.all(Object.entries(cases).map(([name, [swaps, expected]]) => t.test(name, async () => {
    assert.deepEqual(await audit(overlayPage(swaps)), expected);
  })));
});

/** The Button's text in an element of no box of its own, as ModalHeader holds its title in a span.contents */
const RUN = '<span class="vane-text-run">Save</span>';
const inNoBox = (run, ...also) => change([[RUN, run], ...also]);
/** The same drawing without its Padding label, which would say the content stands off the padding instead */
const UNPADDED = [[PADDING, ''], ['Padding 12px, ', '']];

test('words in an element of no box (display: contents) are measured in the box that draws them', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // An element of no box reads as a box at 0, 0 of no size: words were said to run hundreds of px into its padding,
  // and what a padded part holds to stand off its padding
  assert.deepEqual(await audit(inNoBox(`<span class="contents" style="display: contents">${RUN}</span>`, ...UNPADDED)), []);
  assert.deepEqual(await audit(inNoBox(`<span class="contents" style="display: contents">${RUN}</span>`)), []);
  assert.deepEqual(await audit(inNoBox('<span class="vane-text-run"><span style="display: contents">Save</span></span>')), []);
  // Two of them, and the padding marked beside what one holds
  assert.deepEqual(await audit(inNoBox(`<span style="display: contents"><span style="display: contents">${RUN}</span></span>`)), []);
});

test('a text in an element of no box that runs out of the box around it is still seen', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // Its words were left out of the check, for such an element is not shown on its own
  const issues = await audit(inNoBox('<span class="vane-text-run"><span style="display: contents">Save all of them</span></span>'));
  assert.ok(issues.length > 0, 'nothing was reported');
  for (const issue of issues) assert.match(issue, /the component is not whole: "Save all of them" sticks out of the box around it/);
});

test('a drawing at the size of the component says so, and never "1 times"', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // on a phone, where a drawing may have no room to enlarge
  const small = (caption) => audit(pageOf(`<figure data-blueprint="button" data-drawn>${COMPONENT.replace('scale(4)', 'scale(1)')}<svg class="lines"><path d="M130 86v32"/></svg>
    <div class="labels" aria-hidden="true">${HEIGHT}</div><figcaption><span class="sr-only">${caption}</span></figcaption></figure>`), { width: 375 });
  assert.deepEqual(await small('Button sm, drawn at its real size. Height 32px.'), []);
  assert.deepEqual(await small('Button sm, drawn at 1 times its size. Height 32px.'), ['blueprint button: its caption says "1 times" for no enlargement', 'blueprint button: its caption does not say that the component is drawn at its real size']);
  assert.deepEqual(await small('Button sm 1×, drawn at its real size. Height 32px.'), ['blueprint button: its caption says "1×" for no enlargement']);
});

/**
 * One component of a page that gives its sizes, drawn at 4 times its size with its labels Text and Height
 * (one at null is left out), and after the drawing a paragraph in `size`px text that `says` them. The
 * component is `width`px wide, a whole number of the paper's 4px squares, so its right edge lies on a line of
 * them, and as high as its Height label says, or `box` without one
 */
function drawnOnPage({ name, title, html, family, says, Text = 12, Height = 20, size = 16, width = 28, box = 20 }) {
  const text = Text ?? 12;
  const height = Height ?? box;
  const labels = [
    Text !== null && [label('Text', Text, 'left: 300px; top: 10px', `data-measure="font-size" data-of=".vane-${name}"`), `Text ${Text}px`],
    Height !== null && [label('Height', Height, 'left: 20px; top: 138px', `data-measure="height" data-of=".vane-${name}"`), `Height ${Height}px`],
  ].filter(Boolean);
  return pageOf(`<figure data-blueprint="${name}" data-drawn>
    <div data-blueprint-subject inert style="transform: translate(140px, 86px) scale(4)">${html}</div>
    <style>.vane-${name} { display: block; width: ${width}px; font: ${text}px/${height}px ${family}; }</style>
    <svg class="lines"><path d="M130 86v${height * 4}"/></svg>
    <div class="labels" aria-hidden="true">${labels.map(([shown]) => shown).join('')}</div>
    <figcaption class="sr-only">${title} md, drawn at 4 times its size. ${labels.map(([, said]) => said).join(', ')}.</figcaption></figure><p style="font-size: ${size}px">${says}</p>`, { title });
}
// The sentences of the two pages, as they give the sizes: the Kbd's height and text exactly; the height roughly, as it was
const KBD_SAYS = 'In 14px UI text it is an 18.4px key with 12px text.';
const KBD_ROUGHLY = 'In 14px UI text it is about an 18px key with 12px text.';
const CODE_SAYS = "At the default md size it renders at ~87.5% of the surrounding text's font-size.";
// The key as the page gives it: 18.4px high, which its drawing does not mark (no whole number for a label)
const kbdPage = (sizes = {}) => drawnOnPage({ name: 'kbd', title: 'Kbd', html: '<kbd class="vane-kbd" data-size="md">Ctrl</kbd>', family: 'sans-serif', says: KBD_SAYS, Height: null, box: 18.4, ...sizes });
// Wide enough for "npm" in 21px monospace too
const codePage = (sizes = {}) => drawnOnPage({ name: 'code', title: 'Code', html: '<code class="vane-code" data-size="md">npm</code>', family: 'monospace', says: CODE_SAYS, Text: 14, width: 40, ...sizes });
/**
 * Every size PAGE_SAYS holds a page to, as `<page> <word>`: the drawing of that page, the size its page
 * gives (87.5% of the paragraph's 16px for Code) and another one
 */
const CLAIMED = {
  // The only label of the Kbd's drawing here: without it the drawing marks no size at all
  'kbd Text': { page: kbdPage, gives: 12, wrong: 14, alone: true },
  'code Text': { page: codePage, gives: 14, wrong: 12 },
};
/** Every size PAGE_SAYS holds a drawn component to that its drawing does not mark: the size it has, and another */
const MEASURED = {
  'kbd Height': { page: kbdPage, gives: 18.4, sizes: (box) => ({ box }), wrong: 20 },
};

test('a drawing shows the sizes its page gives, for every size the audit holds a page to', async (t) => {
  // A claim added to PAGE_SAYS, or taken from it, changes what the audit holds the drawings to: it gets its case here
  assert.deepEqual(Object.entries(PAGE_SAYS).flatMap(([name, claims]) => claims.map(({ word }) => `${name} ${word}`)).sort(), [...Object.keys(CLAIMED), ...Object.keys(MEASURED)].sort());
  assert.deepEqual(Object.entries(PAGE_SAYS).flatMap(([name, claims]) => claims.filter(({ of }) => of).map(({ word }) => `${name} ${word}`)).sort(), Object.keys(MEASURED).sort());
  if (skipWithoutChromium(t, unavailable)) return;
  for (const [name, claims] of Object.entries(PAGE_SAYS)) {
    for (const { word, needed, of } of claims) {
      if (of) {
        const { page, gives, sizes, wrong } = MEASURED[`${name} ${word}`];
        assert.deepEqual(await audit(page(sizes(gives))), [], `${name} ${word}: the component is as the page says`);
        assert.deepEqual(await audit(page(sizes(wrong))), [`blueprint ${name}: the page says the ${word.toLowerCase()} is ${gives}px, the component in the drawing measures ${wrong}px`], `${name} ${word}: the component is not`);
        assert.deepEqual(await audit(page({ ...sizes(wrong), says: 'A key.' })), [], `${name} ${word}: the page gives no size`);
        continue;
      }
      const { page, gives, wrong, alone } = CLAIMED[`${name} ${word}`];
      assert.deepEqual(await audit(page({ [word]: gives })), [], `${name} ${word}: the label agrees with the page`);
      assert.deepEqual(await audit(page({ [word]: wrong })), [`blueprint ${name}: the label "${word}" says ${wrong}, the page says ${gives}px`], `${name} ${word}: the label disagrees with the page`);
      assert.deepEqual(await audit(page({ [word]: wrong, says: 'A key.' })), [], `${name} ${word}: the page gives no size`);
      assert.deepEqual(await audit(page({ [word]: null })), [
        ...(alone ? [`blueprint ${name}: no label shows a size`] : []),
        ...(needed ? [`blueprint ${name}: it has no label "${word}", the page says ${gives}px`] : []),
      ], `${name} ${word}: the drawing has no label of the size`);
    }
  }
});

test('a size a page gives only roughly holds its drawing to nothing, and a percentage is of the paragraph that gives it', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  // "about an 18px key": the key's height is no claim, whatever it is and whatever a label says; the Text label still is
  assert.deepEqual(await audit(kbdPage({ says: KBD_ROUGHLY, box: 21 })), []);
  assert.deepEqual(await audit(kbdPage({ says: KBD_ROUGHLY, Height: 21 })), []);
  assert.deepEqual(await audit(kbdPage({ says: KBD_ROUGHLY, Text: 14, Height: 21 })), ['blueprint kbd: the label "Text" says 14, the page says 12px']);
  // 87.5% of a paragraph in 24px text is 21px
  assert.deepEqual(await audit(codePage({ size: 24 })), ['blueprint code: the label "Text" says 14, the page says 21px']);
  assert.deepEqual(await audit(codePage({ Text: 21, size: 24 })), []);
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
/** Five Buttons on one base line, `up` times their size, each with its outline (moved by `aside`), and at the side a ruler from 0 to 48, where the squares cross */
function ladder({ steps = STEPS, align = 'flex-end', ruler = [0, 24, 48], shift = 0, up = 5, aside = 0, square = 20, at = [50, 20 + 48 * up] } = {}) {
  const names = Object.keys(steps);
  const tick = (n) => `<span data-blueprint-tick data-value="${n}" style="left: 10px; top: ${20 + (48 - n) * up + (n ? shift : 0)}px; transform: translateY(-50%)">${n}</span>`;
  const outline = (name, i) => `<rect x="${70 + aside + i * 20 * up}" y="${20 + (48 - STEPS[name]) * up}" width="${16 * up}" height="${STEPS[name] * up}" rx="${4 * up}"/>`;
  return pageOf(`<figure data-blueprint="sizes" data-drawn style="height: 310px; --square: ${square}px; --at: ${at.map((n) => `${n}px`).join(' ')}">
<div data-blueprint-subject inert style="transform: translate(70px, 20px) scale(${up}); display: flex; gap: 4px; height: 48px; align-items: ${align}">${names.map((name) => `<button type="button" class="vane-button" data-size="${name}">A</button>`).join('')}</div>
<style>.vane-button { width: 16px; padding: 0; } ${names.map((name) => `[data-size=${name}] { height: ${STEPS[name]}px; }`).join(' ')}</style>
<svg class="lines" aria-hidden="true">${names.map(outline).join('')}<path d="M50 20V${20 + 48 * up}H${70 + 100 * up}"/></svg>
<div class="labels" aria-hidden="true">${ruler.map(tick).join('')}${names.map((name, i) => label(name, steps[name], `left: ${80 + i * 100}px; top: 275px`, `data-measure="height" data-of=".vane-button[data-size=${name}]"`)).join('')}</div>
<figcaption class="sr-only">Button sizes, drawn at ${up} times their size. ${names.map((name) => `${name} ${steps[name]}px`).join(', ')}.</figcaption>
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
  assert.deepEqual(await audit(ladder({ aside: 4 })), Object.keys(STEPS).map((name) => `blueprint sizes: no line lies along what the label "${name}" measures: the nearest is 4px off`));
  const swapped = ladder().replaceAll('data-of=".vane-button[data-size=lg]"', 'data-of=".vane-button[data-size=xl]"').replace('data-blueprint-label="lg" data-value="40"', 'data-blueprint-label="lg" data-value="48"');
  assert.ok((await audit(swapped)).includes('blueprint sizes: the label "lg" measures the height of a Button xl'));
});

test('the size ladder is not drawn smaller than the Buttons are, down to a phone 375px wide', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await audit(ladder({ up: 1.25, ruler: [0, 48] }), { width: 375 }), []);
  const small = ladder({ up: 0.75, ruler: [0, 48], square: 12 });
  assert.deepEqual(await audit(small, { width: 375 }), ['blueprint sizes: the Buttons are drawn at 0.75 times their size, smaller than they are']);
  assert.deepEqual(await audit(small, { width: 320 }), []);
});

test('the base line of the size ladder and its ruler lie on lines of the squares', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await audit(ladder({ at: [50, 265] })), ['blueprint sizes: the base line of the Buttons is 5.5px from a line of the squares']);
  assert.deepEqual(await audit(ladder({ at: [44, 260] })), ['blueprint sizes: the ruler is 5.5px from a line of the squares']);
  assert.deepEqual(await audit(ladder({ square: 30 })), ['blueprint sizes: a square is 6px of the component, not a multiple of 4']);
});

/* ---------- the squares of the paper ---------- */

/** The drawing with other squares, or with a Button of another size, its content so far `inward`, whose lines stay true */
const squared = (style, swaps = [], css = '') => change([['<figure', `<figure style="${style}"`], ...swaps], { css });
const wide = (width, side = 'right', inward = 0) => [
  ['x1="252" y1="74" x2="276"', `x1="${252 + 4 * inward}" y1="74" x2="${276 + 4 * inward}"`],
  ['<path d="M412 226H460"/>', side === 'left' ? '<path d="M140 226H188"/>' : `<path d="M${140 + 4 * width - 48} 226h48"/>`],
  [PADDING, PADDING.replace('padding-right', `padding-${side}`)],
];
const high = (height) => [['<path d="M130 86V214M126 86H134M126 214h8"/>', `<path d="M130 86v${4 * height}"/>`], ['M462 110v80', `M462 ${46 + 2 * height}v80`], [HEIGHT, HEIGHT.replaceAll('32', String(height))], ['Height 32px', `Height ${height}px`]];

test('the squares of the paper are px of the component and cross at its corner', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = async (style, options) => (await audit(squared(style), options)).map((issue) => issue.replace('blueprint button: ', ''));
  assert.deepEqual(await issues('--square: 32px'), []);
  assert.deepEqual(await issues('--at: -4px -10px'), []);
  assert.deepEqual(await issues('background-image: none'), ['its paper has no squares']);
  assert.deepEqual(await issues('--grid: transparent'), ['its paper has no squares']);
  assert.deepEqual(await issues('background-size: 16px 16px, 32px 32px'), ['its squares are not square, or their lines do not cross where they start']);
  assert.deepEqual(await issues('background-position: 140px 86px, 0 0'), ['its squares are not square, or their lines do not cross where they start']);
  assert.deepEqual(await issues('--at: -1px -1px; --square: 24px'), [
    'a square is 6px of the component, not a multiple of 4',
    'the upper left corner of the component is 3.5px across and 9.5px down from a crossing of the squares',
  ]);
  assert.deepEqual(await issues('--square: 64px'), ['a square is 64px on the screen, not 12 to 36px']);
  assert.deepEqual(await issues('--at: 139.5px 86px'), ['its squares are not on whole px: 16px, from 139.5px across and 86px down']);
  // px of the Button at a larger text size need not come in fours; the Button stands on a crossing there too
  assert.deepEqual(await issues('--square: 20px', { large: true }), []);
  assert.deepEqual(await issues('--at: 140px 90px', { large: true }), ['the upper left corner of the component is 0.5px across and 4.5px down from a crossing of the squares']);
});

test('squares painted by the sheet around a drawing, or by one in it, are the squares of its paper', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const paper = (name, at) => `.${name} { position: relative; width: 600px; background: linear-gradient(rgb(0 0 0 / .07) 1px, transparent 1px) ${at} / 16px 16px, linear-gradient(90deg, rgb(0 0 0 / .07) 1px, transparent 1px) ${at} / 16px 16px, #fff; }`;
  const sheet = (at) => change([['<figure', '<div class="sheet"><figure style="background: none"'], ['</figure>', '</figure></div>']], { css: `${paper('sheet', at)} .sheet { border: 1px solid #ddd; padding-top: 10px; }` });
  assert.deepEqual(await audit(sheet('140px 96px')), []);
  assert.match((await audit(sheet('140px 86px'))).join(), /^blueprint button: the upper left corner of the component is 0\.5px across and 6\.5px down/);
  assert.deepEqual(await audit(change([['<div data-blueprint-subject', '<div class="inner"></div><div data-blueprint-subject'], ['<figure', '<figure style="background: #fff"']], { css: `${paper('inner', '40px 26px')} .inner { position: absolute; left: 100px; top: 60px; height: 240px; }` })), []);
});

test('the box with the outline stands on the squares, not the component around it', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const around = [['translate(140px, 86px) scale(4)"><button', 'translate(120px, 66px) scale(4)"><div class="vane-field" data-size="sm" style="padding: 5px"><button'], ['</button></div>', '</button></div></div>']];
  assert.deepEqual(await audit(change([...around, outlined('#7a7a7a')])), []);
  assert.deepEqual(await audit(change(around)), ['blueprint button: the upper left corner of the component is 4.5px across and 4.5px down from a crossing of the squares']);
});

test('the right and the lower edge lie on lines too, but for the heights no square fits', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const edges = async (swaps, css, options, name = 'button') => (await audit(squared('', [...swaps, ['data-blueprint="button"', `data-blueprint="${name}"`]], css), options)).map((issue) => issue.replace(`blueprint ${name}: `, ''));
  const wider = [wide(82), '.vane-text-run { width: 36px; }'];
  assert.deepEqual(await edges(...wider), ['the right edge of the component is 7.5px from a line of the squares: it is 82px wide, a square 4px']);
  assert.equal((await edges(...wider, { width: 375 })).length, 1);
  assert.deepEqual(await edges(...wider, { width: 1024 }), []);
  // 34px is no height of a Switch either, but there the drawing has its reason (OFF_LINES)
  const taller = [high(34), '.vane-button { height: 34px; }'];
  assert.deepEqual(await edges(...taller), ['the lower edge of the component is 7.5px from a line of the squares: it is 34px high, a square 4px']);
  assert.deepEqual(await edges(...taller, {}, 'switch'), []);
  assert.deepEqual(await edges(...taller, { width: 1024 }), []);
  // a square that would fit is not left out with a reason
  const fitting = [high(36), '.vane-button { height: 36px; } [data-blueprint] { --square: 32px; }'];
  for (const width of [1280, 1024, 375]) assert.deepEqual(await edges(...fitting, { width }, 'switch'), ['the lower edge of the component is 15.5px from a line of the squares: it is 36px high, a square 8px, and one of 4px fits']);
});

test('the content of a component made wider stays at the padding marked beside it', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const centered = (width, run) => `.vane-button { width: ${width}px; justify-content: center; } .vane-text-run { width: ${run}px; }`;
  assert.deepEqual(await audit(change(wide(84, 'right', 1.5), { css: centered(84, 35) })), []);
  assert.deepEqual(await audit(change(wide(84, 'right', 2), { css: centered(84, 34) })), ['blueprint button: the content beside the label "Padding" is 2px from the padding marked there: more than 1.5px']);
  // at the start of a wide box the content is at its padding, and off the other one, which must then not be marked
  const start = wide(84, 'left');
  assert.deepEqual(await audit(change([...start, hatched('M140 146h48v8h-48z')], { css: '.vane-button { width: 84px; }' })), []);
  assert.deepEqual(await audit(change([...start, hatched('M140 86h336v128h-336zM188 90h240v120h-240z')], { css: '.vane-button { width: 84px; }' })), ['blueprint button: the content beside the label "Padding" is 4px from the padding marked there: more than 1.5px']);
});

/* ---------- without JavaScript ---------- */

test('without JavaScript the component shows in its box, which has the height it keeps', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const read = async (html) => { await page.setContent(html); return (await readDrawings(page))[0]; };
  // What the server sends: the component at its own size in the middle, no lines and no labels
  const server = (css = '', attributes = '') => pageOf(`<figure data-blueprint="button"${attributes}>${COMPONENT.replace(/style="[^"]*"/, 'style="inset: 0; display: grid; place-content: center"')}${CAPTION}</figure>`, { css });
  const drawn = await read(pageOf(FIGURE));
  assert.deepEqual(unscriptedIssues(await read(server()), drawn), []);
  assert.deepEqual(unscriptedIssues(await read(server('[data-blueprint] { height: 120px; }')), drawn), ['blueprint button: without JavaScript the drawing is 120px tall and with it 300px, so the page jumps']);
  assert.deepEqual(unscriptedIssues(await read(server('[data-blueprint-subject] { visibility: hidden; }')), drawn), ['blueprint button: without JavaScript the component does not show in its box']);
  assert.deepEqual(unscriptedIssues(await read(server('[data-blueprint-subject] { translate: 700px 0; }')), drawn), ['blueprint button: without JavaScript the component does not show in its box']);
  assert.deepEqual(unscriptedIssues(await read(server('[data-blueprint-subject] { translate: 100px 60px; }')), drawn), ['blueprint button: without JavaScript the component is 100px across and 60px down from the middle of its box']);
  assert.deepEqual(unscriptedIssues(await read(server('[data-blueprint-subject] { transform: scale(2); transform-origin: 50% 50%; }')), drawn), ['blueprint button: without JavaScript the component is 2 times its size']);
  assert.deepEqual(unscriptedIssues(await read(server('', ' data-drawn')), drawn), ['blueprint button: without JavaScript it says it is drawn']);
  // plain squares, which nothing places under the component
  assert.deepEqual(unscriptedIssues(await read(server('[data-blueprint] { --at: -1px -1px; --square: 24px; }')), drawn), []);
  assert.deepEqual(unscriptedIssues(await read(server('[data-blueprint] { --square: 0.5px; }')), drawn), ['blueprint button: without JavaScript its squares are 0.5px, from 140px across and 86px down: not plain ones of 12 to 36px']);
  assert.deepEqual(unscriptedIssues(await read(server('@media (scripting) { [data-blueprint] { background: #fff; } }')), drawn), ['blueprint button: without JavaScript its paper has no squares']);
  await page.close();
});
