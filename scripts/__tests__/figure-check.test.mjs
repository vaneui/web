// The audit's checks of the landing's "Fig. 01" (scripts/audit-site.mjs): a live card on the paper of the drawings,
// with lines that name its props (auditFigure), its switch (auditFigureModes), the page on paper, where all of its text
// is read too, as on a page of each other kind (auditPrintedPage), forced colors (auditForcedFigure), the lines drawn
// one after the other (auditFigureMotion), larger text, other screens and no JavaScript (auditFigureAlone), and the
// same figure on the share image (shareImageIssues). A small page served here has the figure the right way and passes
// them all; then it breaks one rule at a time. Needs Chromium (./chromium.mjs): skipped without one, except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { WATCH_FIGURE, auditFigure, auditFigureAlone, auditFigureModes, auditFigureMotion, auditForcedFigure, auditPrintedPage, auditPrintedUnread, shareImageIssues } from '../audit-site.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

/** A photo without a white or gray place in it, light and dark */
const PHOTO = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 190">${Array.from({ length: 361 }, (_, i) => `<path fill="hsl(${30 + (i % 5) * 4} 45% ${30 + ((i * 7) % 5) * 9}%)" d="M${(i % 19) * 10} ${Math.floor(i / 19) * 10}h10v10h-10z"/>`).join('')}</svg>`)}`;

/** Runs in the page: draws a line and a label for each part, one after the other, when the switch is on and the screen has room */
function draw() {
  const [figure, card, code, control, marks] = ['.figure', '[data-anno=card]', '.panel', '[role=switch]', '.marks'].map((s) => document.querySelector(s));
  const place = () => {
    figure.toggleAttribute('data-plain', !control.checked);
    marks.innerHTML = '';
    if (!control.checked || !matchMedia('(min-width: 64rem)').matches) return;
    const from = figure.getBoundingClientRect();
    const box = (el) => (({ left, top, right, bottom }) => ({ left: left - from.left, top: top - from.top, right: right - from.left, bottom: bottom - from.top }))(el.getBoundingClientRect());
    const [c, img, chip, adopt, more] = [card, ...['img', 'chip', 'adopt', 'more'].map((name) => card.querySelector(`[data-anno=${name}]`))].map(box);
    const [left, right, over, under] = [c.left - 36, c.right + 36, c.top - 24, (c.bottom + box(code).top) / 2];
    const middle = ({ top, bottom }) => (top + bottom) / 2;
    const leads = [
      { part: 'img', d: `M${img.left + 29} ${c.top + 48}H${left}`, dot: [img.left + 29, c.top + 48], at: [left, c.top + 48], says: 'Img <b>sm sharp</b>' },
      { part: 'card', d: `M${c.left} ${c.top + 144}H${left}`, dot: [c.left, c.top + 144], at: [left, c.top + 144], says: 'Card <b>sm row</b>' },
      { part: 'chip', d: `M${chip.right} ${middle(chip)}H${right}`, dot: [chip.right, middle(chip)], at: [right, middle(chip)], says: 'Chip <b>sm fontBold</b>' },
      { part: 'more', d: `M${more.right} ${middle(more)}H${right}`, dot: [more.right, middle(more)], at: [right, middle(more)], says: 'Button <b>secondary</b>' },
      { part: 'adopt', d: `M${middle({ top: adopt.left, bottom: adopt.right })} ${adopt.bottom}V${under}H${right}`, dot: [middle({ top: adopt.left, bottom: adopt.right }), adopt.bottom], at: [right, under], says: 'Button <b>filled</b>' },
    ];
    const shown = Math.round(c.right - c.left);
    marks.innerHTML = `<svg>
      <g data-anno-lead="width" style="--d: 0ms"><path class="faint" d="M${c.left} ${c.top}V${over}M${c.right} ${c.top}V${over}"/><path d="M${c.left} ${over}H${c.right}M${c.left} ${over - 5}V${over + 5}M${c.right} ${over - 5}V${over + 5}"/></g>
      ${leads.map(({ part, d, dot }, i) => `<g data-anno-lead="${part}" style="--d: ${(i + 1) * 260}ms"><path class="halo" d="${d}"/><path d="${d}"/><circle cx="${dot[0]}" cy="${dot[1]}" r="2.5"/></g>`).join('')}
    </svg>
    <span data-anno-label="width" style="left: ${(c.left + c.right) / 2}px; top: ${over}px; transform: translate(-50%, -50%)">Width <b>${shown}</b></span>
    ${leads.map(({ part, at, says }) => `<span data-anno-label="${part}" style="left: ${at[0]}px; top: ${at[1]}px; transform: translate(${at[0] < c.left ? '-100%' : 0}, -50%)">${says}</span>`).join('')}`;
  };
  control.addEventListener('change', place);
  new ResizeObserver(place).observe(figure);
}

const CODE = `<Card sm row mobileStack noPadding>
  <Img sm sharp src="/puppy.webp" width={190} height={190} mobileWFull/>
  <Stack sm>
    <Chip sm fontBold>male</Chip>
    <Text sm>Oliver is a shy, sweet pup.</Text>
    <Button filled mobileWFull>Adopt</Button>
    <Button secondary mobileWFull>Learn more</Button>
  </Stack>
</Card>`;

const PAGE = `<!doctype html><html lang="en"><head><title>Fig. 01</title><meta name="viewport" content="width=device-width"><style>
  :root { --paper: #fff; --ink: #030712; --mark: #155dfc; --edge: #e5e5e5; }
  @media screen and (prefers-color-scheme: dark) { :root { --paper: #030712; --ink: #f9fafb; --mark: #2b7fff; --edge: #30343c; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink); font-family: "DejaVu Sans", sans-serif; overflow-x: clip; }
  .drawings { --grid: color-mix(in oklab, var(--ink) 7%, transparent); --line: color-mix(in oklab, var(--ink) 48%, var(--paper)); --word: color-mix(in oklab, var(--ink) 62%, var(--paper)); }
  h1 { text-align: center; }
  .figure { --side: 1.5rem; --top: 5rem; position: relative; isolation: isolate; max-width: 80rem; margin: 0 17px; padding: var(--top) 0 4rem; display: flex; flex-direction: column; align-items: center; gap: 3rem;
    background: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px); background-size: var(--side) var(--side); background-position: round(50% + var(--side) / 2, 1px) var(--top); }
  .figure[data-plain] { background: none; }
  .caption { position: absolute; inset: 1.5rem 2rem auto; display: flex; justify-content: space-between; font-size: 0.75rem; }
  .caption p { margin: 0; display: flex; align-items: center; gap: 0.5rem; }
  .caption i { width: 6px; height: 6px; background: var(--mark); }
  .caption label { display: flex; align-items: center; gap: 0.5rem; }
  .caption input { appearance: none; margin: 0; width: 30px; height: 18px; border-radius: 9px; background: var(--ink); }
  .caption input:not(:checked) { opacity: 0.5; }
  .caption input:focus { outline: 2px solid var(--mark); }
  .card { position: relative; width: 36rem; max-width: 100%; display: flex; overflow: hidden; border: 1px solid var(--line); border-radius: 16px; background: var(--paper); }
  [data-plain] .card { border-color: var(--edge); }
  .card img { display: block; width: 190px; height: 190px; }
  .body { flex: 1; padding: 16px; display: flex; flex-wrap: wrap; justify-content: space-between; align-content: space-between; }
  .body > * { padding: 4px 8px; border: 1px solid var(--edge); border-radius: 8px; font-size: 14px; }
  .body [data-anno=adopt] { background: var(--ink); color: var(--paper); margin-left: 80px; }
  .panel { width: 42rem; max-width: calc(100% - 2rem); border: 1px solid var(--edge); background: var(--paper); overflow: auto; }
  pre { margin: 0; padding: 16px; font: 14px/1.5 monospace; color: var(--mark); }
  .marks { position: absolute; inset: 0; pointer-events: none; }
  .marks svg { position: absolute; width: 100%; height: 100%; fill: none; stroke: var(--line); stroke-width: 1.25; }
  .marks .faint { stroke-width: 1; stroke-opacity: 0.45; }
  .marks .halo { stroke: var(--paper); stroke-width: 4; }
  .marks circle { fill: var(--word); stroke: var(--paper); stroke-width: 1.5; }
  .marks span { position: absolute; padding: 2px 5px; background: var(--paper); color: var(--word); font-size: 0.875rem; line-height: 1.25; white-space: nowrap; }
  .marks b { color: var(--ink); font-family: "DejaVu Sans Mono", monospace; font-weight: 600; }
  .marks g { animation: show 300ms var(--d) both; }
  .other svg { stroke: var(--line); } .other span { color: var(--word); }
  @keyframes show { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .marks g { animation: none; } }
  @media (max-width: 63.99rem) { .marks { display: none; } .caption label { display: none; } }
  @media (max-width: 47.99rem) { .figure { --side: 1rem; --top: 3.5rem; } .card { width: min(20rem, round(down, 100% - 1rem, 2rem)); flex-direction: column; } .card img { width: 100%; height: auto; } .body { gap: 12px; } .caption { inset-inline: 1rem; } }
  @media print { .marks { display: none; } }
  @media (forced-colors: active) { .marks .halo { stroke: Canvas; } }
</style></head><body><main class="drawings">
  <h1>Clean UI</h1>
  <div class="figure">
    <div class="caption"><p><i></i><span>Fig. 01: live render</span></p><label><input type="checkbox" role="switch" checked><span>Blueprint</span></label></div>
    <div class="card" data-anno="card"><img data-anno="img" width="190" height="190" alt="" src='${PHOTO}'>
      <div class="body"><b>Oliver</b><span data-anno="chip">male</span><span style="flex: 0 0 100%">Oliver is a shy, sweet pup.</span><button data-anno="adopt">Adopt</button><button data-anno="more">Learn more</button></div></div>
    <div class="panel"><pre><code>${CODE.replace(/</g, '&lt;')}</code></pre></div>
    <div class="marks" aria-hidden="true"></div>
  </div>
  <figure class="other" data-blueprint="zoom"><svg width="99" height="9"><path d="M0 4H99"/></svg><span data-blueprint-label="Padding">Padding</span></figure>
</main><script>(${draw})()</script></body></html>`;

/**
 * What a page can get wrong at a wide screen in light: a few changes to the page above, and what the check must say.
 * The check may say more, for one mistake can be two: a card that is narrower is beside its squares too
 * @type {Record<string, { change: [string | RegExp, string][], says: RegExp, width?: number, dark?: boolean }>}
 */
const WRONG = {
  'dots instead of squares': { change: [[/background: linear-gradient\(var\(--grid\).*?;/, 'background: radial-gradient(circle, var(--line) 1px, transparent 1.5px);']], says: /its paper has no squares/ },
  'squares that fade out': { change: [['<div class="marks"', '<div style="position: absolute; inset: 0; z-index: -1; background: radial-gradient(60% 60%, transparent 40%, var(--paper))"></div><div class="marks"']], says: /its squares fade out or end before the .*(left|right|top|bottom)/ },
  'squares only around the card': { change: [['background-position: round', 'background-clip: content-box; background-position: round']], says: /its squares fade out or end before the top, the bottom of the figure/ },
  'squares of another size': { change: [['--side: 1.5rem', '--side: 1.25rem']], says: /its squares are 20px, not 24px/ },
  'a phone with the squares of a wide screen': { change: [['--side: 1rem', '--side: 1.5rem']], says: /its squares are 24px, not 16px/, width: 375 },
  'squares in a darker gray': { change: [['var(--ink) 7%', 'var(--ink) 20%']], says: /the lines of its squares are \d+ \d+ \d+ on the paper, not \d+ \d+ \d+/ },
  'squares beside the card': { change: [['round(50% + var(--side) / 2, 1px) var(--top)', 'round(50% + 4px, 1px) calc(var(--top) + 5px)']], says: /the upper left corner of the card is 7\.5px across and 5\.\d+px down from a crossing of the squares/ },
  'squares between two pixels': { change: [['round(50% + var(--side) / 2, 1px)', 'calc(50% + var(--side) / 2)']], says: /its squares are not on whole px: each line is blurred over two/, width: 375 },
  'a card that no squares fit': { change: [['max-width: 100%; display: flex; overflow', 'max-width: 568px; display: flex; overflow']], says: /the card is 568 by 192px, not 576 by 192px/ },
  'a phone card as wide as before': { change: [['width: min(20rem, round(down, 100% - 1rem, 2rem))', 'width: 20rem; max-width: none']], says: /^Fig\. 01: the card reaches 17px past the frame$/, width: 320 },
  'a phone card from edge to edge': { change: [['width: min(20rem, round(down, 100% - 1rem, 2rem))', 'width: min(20rem, 100%)']], says: /^Fig\. 01: the card has 0px of paper between it and the frame, under 8px$/, width: 320 },
  'code from edge to edge': { change: [['max-width: calc(100% - 2rem)', 'max-width: 100%']], says: /^Fig\. 01: the code panel has 0px of paper between it and the frame, under 8px$/, width: 375 },
  'a phone card narrower than its room': { change: [['round(down, 100% - 1rem, 2rem)', 'round(down, 100% - 2rem, 2rem)']], says: /^Fig\. 01: the card is 288px wide, not 320px$/, width: 375 },
  "a tablet with a phone's card": { change: [['width: 36rem; max-width: 100%', 'width: 20rem; max-width: 100%']], says: /^Fig\. 01: the card is 320px wide, not 576px$/, width: 768 },
  'a photo of the old height': { change: [['.card img { display: block; width: 190px; height: 190px', '.card img { display: block; width: 190px; height: 188px']], says: /the lower edge of the card is \d(\.\d+)?px from a line of the squares: the card is 190px high, a square 24px/ },
  'a code sample with the old photo': { change: [['width={190}', 'width={188}']], says: /the code sample says the photo is 188px wide: it is 190px/ },
  "a card with its own border instead of the drawing's": { change: [['border: 1px solid var(--line)', 'border: 1px solid var(--edge)']], says: /the outline of the card has a contrast of 1\.\d+:1 on the paper, under 3:1/ },
  'a phone without the outline': { change: [['border: 1px solid var(--line)', 'border: 1px solid var(--edge)']], says: /the outline of the card has a contrast of 1\.\d+:1 on the paper, under 3:1/, width: 375 },
  'an outline in ink': { change: [['border: 1px solid var(--line)', 'border: 1px solid var(--ink)']], says: /the outline of the card is 3 7 18, not a gray of the other drawings/ },
  'a square frame around the card': { change: [['<div class="marks"', '<div style="position: absolute; left: 50%; top: 5rem; width: 36rem; height: 12rem; margin-left: -18rem; border: 1px solid var(--line)"></div><div class="marks"']], says: /the outline of the card has square corners, the card round ones/ },
  'a blue frame around the card': { change: [['border: 1px solid var(--line)', 'border: 1px solid var(--mark)']], says: /the outline of the card is 21 93 252, no gray/ },
  'blue handles at the corners': { change: [['<div class="marks"', '<div style="position: absolute; left: 50%; top: 5rem; width: 9px; height: 9px; margin: -4px -292px; background: var(--mark)"></div><div class="marks"']], says: /it has blue in or around the card: only the square before its caption is blue/ },
  'a card with a shadow': { change: [['.card { position: relative;', '.card { position: relative; box-shadow: 0 12px 24px -8px rgb(0 0 0 / 0.2);']], says: /the card has a shadow: it does not lie flat on the paper/ },
  'a code panel with a shadow': { change: [['.panel { ', '.panel { box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1);']], says: /the code panel has a shadow: it does not lie flat on the paper/ },
  'a blue switch': { change: [['border-radius: 9px; background: var(--ink)', 'border-radius: 9px; background: var(--mark)']], says: /it has blue in or around the switch: only the square before its caption is blue/ },
  'the old word on the switch': { change: [['<span>Blueprint</span>', '<span>Redlines</span>']], says: /its switch says "Redlines", not "Blueprint"/ },
  'no blue before the caption': { change: [['height: 6px; background: var(--mark)', 'height: 6px; background: var(--ink)']], says: /the square before its caption is no longer blue/ },
  'blue lines': { change: [['stroke: var(--line); stroke-width: 1.25', 'stroke: var(--mark); stroke-width: 1.25']], says: /the line of the part "chip" is 21 93 252, not a gray of the other drawings/ },
  'lines too faint to see': { change: [['stroke: var(--line); stroke-width: 1.25', 'stroke: var(--edge); stroke-width: 1.25']], says: /the line of the width of the card has a contrast of 1\.\d+:1 on the paper, under 3:1/ },
  'a line under the card': { change: [['.marks { position: absolute;', '.marks { z-index: -1; position: absolute;']], says: /the line of the part "img" has no halo in the color of the paper over the photo/ },
  'a line that is never drawn': { change: [['.marks .faint', '.marks [data-anno-lead=chip] { stroke-dasharray: 0 999; } .marks .faint']], says: /the line of the part "chip" is not drawn: \d+% of it can be seen/ },
  'no line at a part': { change: [["{ part: 'more', d:", "{ part: 'chip', d:"]], says: /it shows no line for more \(data-anno-lead\)/ },
  'a line that ends beside its part': { change: [['dot: [chip.right, middle(chip)]', 'dot: [chip.right + 9, middle(chip)]']], says: /the line of the part "chip" ends beside its part: its dot is 9px off/ },
  "the card's line on the photo": { change: [['dot: [c.left, c.top + 144]', 'dot: [c.left + 9, c.top + 144]']], says: /the line of the part "card" ends on the part "img"/ },
  'a line that stops before its label': { change: [['}H${right}`, dot: [chip', '}H${right - 12}`, dot: [chip']], says: /the line of the part "chip" does not reach its label "Chip sm fontBold"/ },
  'a line without a dot': { change: [['r="2.5"', 'r="0"']], says: /the line of the part "adopt" has no small dot at its end/ },
  'a line without a halo on the photo': { change: [['.marks .halo { stroke: var(--paper)', '.marks .halo { stroke: none']], says: /the line of the part "img" has no halo in the color of the paper over the photo/ },
  'a dot without a halo on the photo': { change: [['.marks circle { fill: var(--word); stroke: var(--paper)', '.marks circle { fill: var(--word); stroke: none']], says: /the line of the part "img" has a dot without a halo/ },
  'a width line of another length': { change: [['H${c.right}M', 'H${c.right - 40}M']], says: /the line of the width of the card runs from \d+ to \d+px, the card from \d+ to \d+px/ },
  'a width line without ticks': { change: [['M${c.left} ${over - 5}V${over + 5}M${c.right} ${over - 5}V${over + 5}', '']], says: /the line of the width of the card has no tick at both ends/ },
  'a number that is not the width': { change: [['<b>${shown}</b>', '<b>510</b>']], says: /the label "Width 510" does not read "Width 576", as wide as the card is/ },
  'px after the width': { change: [['<b>${shown}</b>', '<b>${shown}px</b>']], says: /the label "Width 576px" does not read "Width 576"/ },
  'a prop the component does not have': { change: [['Button <b>secondary</b>', 'Button <b>filled</b>']], says: /the label "Button filled" names the prop "filled", which Button does not have in the code sample/ },
  'a component the code does not have': { change: [['Chip <b>sm fontBold</b>', 'Badge <b>sm fontBold</b>']], says: /the label "Badge sm fontBold" names a component the code sample does not have there: "Badge"/ },
  'a label that names no prop': { change: [['Card <b>sm row</b>', 'Card']], says: /the label "Card" names no prop/ },
  'a label in one style': { change: [['Card <b>sm row</b>', 'Card sm row']], says: /the label "Card sm row" does not set its props apart from its first word/ },
  'labels in boxes': { change: [['.marks span { ', '.marks span { border: 1px solid var(--edge); ']], says: /the label "Chip sm fontBold" has a box around its words/ },
  'labels on a tint': { change: [['.marks span { position: absolute; padding: 2px 5px; background: var(--paper)', '.marks span { position: absolute; padding: 2px 5px; background: #eef']], says: /the label "Chip sm fontBold" has a box around its words, or a color behind them/ },
  'squares through the words': { change: [['padding: 2px 5px; background: var(--paper)', 'padding: 2px 5px']], says: /the label "Chip sm fontBold" has no patch of paper behind it: lines run through it/ },
  'the component in ink': { change: [['background: var(--paper); color: var(--word); font-size: 0.875rem', 'background: var(--paper); color: var(--ink); font-size: 0.875rem']], says: /the label "Img sm sharp" has "Img" in 3 7 18, not in the word gray of the other drawings/ },
  'the component in mono': { change: [['font-size: 0.875rem; line-height: 1.25', 'font-size: 0.875rem; line-height: 1.25; font-family: "DejaVu Sans Mono"']], says: /the label "Img sm sharp" has "Img" in DejaVu Sans Mono 400, not in the page's DejaVu Sans/ },
  'props in gray': { change: [['.marks b { color: var(--ink)', '.marks b { color: var(--word)']], says: /the label "Img sm sharp" has its props in \d+ \d+ \d+, not in the ink of the page, 3 7 18/ },
  'props that are not bold': { change: [['monospace; font-weight: 600', 'monospace; font-weight: 400']], says: /the label "Img sm sharp" has its props in DejaVu Sans Mono 400, not in the mono typeface and bold/ },
  "props in the page's typeface": { change: [['font-family: "DejaVu Sans Mono", monospace; font-weight: 600', 'font-weight: 600']], says: /the label "Img sm sharp" has its props in DejaVu Sans 600, not in the mono typeface and bold/ },
  'letters too small': { change: [['font-size: 0.875rem; line-height: 1.25', 'font-size: 0.6875rem; line-height: 1.25']], says: /the label "Width 576" has letters under 12px/ },
  'a label on two lines': { change: [['line-height: 1.25; white-space: nowrap', 'line-height: 1.25; width: 70px']], says: /the label "Button secondary" is cut off or breaks into two lines/ },
  'a label on the card': { change: [['at: [right, middle(chip)]', 'at: [right - 60, middle(chip)]']], says: /the label "Chip sm fontBold" covers the card/ },
  'a label on another': { change: [['at: [right, middle(more)]', 'at: [right, middle(more) + 40]']], says: /the label "Button secondary" covers the label "Button filled"/ },
  'a label on the code': { change: [['under] = [c.left', 'under] = [c.left'], ['at: [right, under]', 'at: [right, under + 20]']], says: /the label "Button filled" covers the code panel/ },
  'a label at the switch': { change: [['at: [right, middle(chip)]', 'at: [figure.clientWidth - 200, 36]']], says: /the label "Chip sm fontBold" covers the switch/ },
  'a label past the edge': { change: [['at: [right, middle(chip)]', 'at: [figure.clientWidth - 90, middle(chip)]']], says: /the label "Chip sm fontBold" runs out of the figure/ },
  'lines on a small screen': { change: [["!matchMedia('(min-width: 64rem)').matches", 'false'], ['.marks { display: none; } .caption', '.caption']], says: /its lines still show on a screen without room for them/, width: 768 },
  'a switch on a small screen': { change: [['.caption label { display: none; }', '']], says: /its switch still shows on a screen without room for them/, width: 768 },
  'a white patch in the dark': { change: [['padding: 2px 5px; background: var(--paper)', 'padding: 2px 5px; background: #fff']], says: /the label "Chip sm fontBold" has a box around its words, or a color behind them/, dark: true },
};
/** The same for the checks of a page that is switched, printed, resized or opened in another way */
const BROKEN = {
  'keeps its squares': [['.figure[data-plain] { background: none; }', '']],
  'keeps its outline': [['[data-plain] .card { border-color: var(--edge); }', '']],
  'keeps its labels': [["marks.innerHTML = '';", '']],
  'loses its border': [['[data-plain] .card { border-color: var(--edge); }', '[data-plain] .card { border-color: transparent; }']],
  moves: [['[data-plain] .card { border-color: var(--edge); }', '[data-plain] .card { border-color: var(--edge); margin-top: 6px; }']],
  'comes back elsewhere': [["control.addEventListener('change', place);", "control.addEventListener('change', () => { if (control.checked) marks.style.top = '9px'; place(); });"]],
  'prints its marks': [['@media print { .marks { display: none; } }', '']],
  'prints no squares': [['@media print {', '@media print { .figure { background: none; }']],
  'prints from the dark theme with its letters': [['  * { box-sizing', '  @media print and (prefers-color-scheme: dark) { :root { --ink: #f9fafb; } }\n  * { box-sizing']],
  'prints with a dark part': [['<div class="marks"', '<p class="part">npm install <b>@vaneui/ui</b></p><div class="marks"'], ['  * { box-sizing', '  .part { margin: 0; padding: 4px; background: #030712; color: #f9fafb; } @media print { .part { background: none; } }\n  * { box-sizing']],
  'white labels': [['@media (forced-colors: active) {', '@media (forced-colors: active) { .marks { forced-color-adjust: none; } .marks b, .marks span { color: Canvas; }']],
  'white lines': [['@media (forced-colors: active) {', '@media (forced-colors: active) { .marks svg { stroke: Canvas; }']],
  'moves in forced colors': [['@media (forced-colors: active) {', '@media (forced-colors: active) { .marks span { margin-left: 7px; }']],
  'draws all at once': [['300ms var(--d) both', '300ms both']],
  'draws for a reader who asked for less motion': [['@media (prefers-reduced-motion: reduce) { .marks g { animation: none; } }', '']],
  'squares by script': [['background-position: round(50% + var(--side) / 2, 1px) var(--top); }', '}'], ['const place = () => {', "const place = () => { figure.style.backgroundPosition = 'round(50% + var(--side) / 2, 1px) var(--top)';"]],
  'squares in px': [['--side: 1.5rem', '--side: 24px'], ['1px) var(--top)', '1px) 80px']],
  'labels that end beside their places': [['  @keyframes show', '  @media (prefers-reduced-motion: no-preference) { .marks span { animation: rise 300ms both; } } @keyframes rise { to { transform: none; } }\n  @keyframes show']],
  'too wide between two phones': [['  @media print { .marks', '  @media (width: 360px) { .card { width: 20rem !important; } }\n  @media print { .marks']],
  'labels in px from the edge': [['at: [left, c.top + 48]', 'at: [120, c.top + 48]']],
};
const changed = (page, change) => change.reduce((html, [from, to]) => {
  const now = html.replace(from, () => to);
  assert.notEqual(now === html && from !== to, true, `the page has no "${from}" to change`);
  return now;
}, page);

/** @type {import('playwright').Browser} */
let browser;
let server;
let base;
let unavailable = '';
before(async () => {
  ({ browser, unavailable } = await launchChromium());
  server = http.createServer((request, response) => {
    const name = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).slice(1);
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    response.end(changed(PAGE, WRONG[name]?.change ?? BROKEN[name] ?? []));
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await browser?.close();
  server?.close();
});

const timeout = 300;
const url = (name) => `${base}/${encodeURIComponent(name)}`;
/** Opens the page and gives what `then` finds on it */
async function opened(name, then, { width = 1280, dark = false, reducedMotion = 'reduce' } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: dark ? 'dark' : 'light', reducedMotion });
  await context.addInitScript(WATCH_FIGURE);
  const page = await context.newPage();
  await page.goto(url(name));
  // The lines are drawn in the frame after the page loaded
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const found = await then(page);
  await context.close();
  return found;
}

test('the figure passes at every width, in light and dark', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const at = (width, dark) => opened('', async (page) => (await auditFigure(page, { width, timeout })).issues, { width, dark });
  for (const issues of await Promise.all([[1280], [1280, true], [1024], [768, true], [375], [375, true], [360], [320]].map((how) => at(...how)))) assert.deepEqual(issues, []);
});

test('a figure that breaks a rule is said to', { concurrency: 4 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  await Promise.all(Object.entries(WRONG).map(([name, { says, width = 1280, dark }]) => t.test(name, async () => {
    const { issues } = await opened(name, (page) => auditFigure(page, { width, timeout: 0 }), { width, dark });
    assert.ok(issues.some((issue) => says.test(issue)), `expected ${says}, got:\n${issues.join('\n') || 'nothing'}`);
    // A mistake at one place is not said of all the others
    assert.ok(issues.length <= 20, issues.join('\n'));
  })));
});

test('switched off the figure is the plain card where it was, and switched on again it is as before', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const switched = (name) => opened(name, async (page) => {
    const { reading, issues } = await auditFigure(page, { width: 1280, timeout });
    assert.deepEqual(issues, [], `"${name}" is wrong before it is switched`);
    return auditFigureModes(page, reading, { timeout });
  });
  const [right, squares, outline, labels, border, moves, back] = await Promise.all(['', 'keeps its squares', 'keeps its outline', 'keeps its labels', 'loses its border', 'moves', 'comes back elsewhere'].map(switched));
  assert.deepEqual(right, []);
  assert.deepEqual(squares, ['Fig. 01: with the switch off its paper still has squares']);
  assert.deepEqual(outline, ['Fig. 01: with the switch off the card still has the outline of the drawing']);
  assert.deepEqual(labels.slice(0, 2), ['Fig. 01: with the switch off its lines still show', 'Fig. 01: with the switch off its labels still show']);
  assert.deepEqual(border, ['Fig. 01: with the switch off the card has no border of its own']);
  assert.ok(moves.includes('Fig. 01: with the switch off the card moves by 6px'), moves.join('\n'));
  assert.ok(back.includes('Fig. 01: switched off and on again the label "chip" moves by 9px'), back.join('\n'));
});

test('printed from both themes it is the card on its squares, and all text of the page can be read', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const printed = (name, dark = false) => opened(name, async (page) => {
    const found = await auditPrintedPage(page, { figure: true, timeout });
    assert.equal(await page.evaluate(() => matchMedia('screen').matches), true, 'the page is still shown as print');
    return found;
  }, { dark });
  assert.deepEqual(await Promise.all([printed(''), printed('', true)]), [[], []]);
  const [marks, squares, part, light, dark] = await Promise.all([printed('prints its marks'), printed('prints no squares'), printed('prints with a dark part'), printed('prints from the dark theme with its letters'), printed('prints from the dark theme with its letters', true)]);
  assert.deepEqual(marks, ['Fig. 01: in print its lines still show', 'Fig. 01: in print its labels still show']);
  assert.deepEqual(squares, ['Fig. 01: in print its paper has no squares']);
  assert.deepEqual(part, ['in print 2 texts have a contrast of 1.05:1, #f9fafb on #ffffff: "npm install", "@vaneui/ui"']);
  assert.deepEqual(light, []);
  // The headline, the caption, the words of the card, and white letters on a button as white
  assert.match(dark[0], /^in print \d+ texts have a contrast of 1\.05:1, #f9fafb on #ffffff: "Clean UI", "Fig\. 01: live render", "Blueprint" and more$/);
  assert.match(dark[1], /^in print 1 text has a contrast of 1\.05:1, #ffffff on #f9fafb: "Adopt"$/);
  assert.ok(dark.includes('Fig. 01: in print its paper has no squares'), dark.join('\n'));
  assert.ok(dark.some((issue) => /^Fig\. 01: in print the outline of the card has a contrast of 1\.\d+:1 on the paper, under 3:1$/.test(issue)), dark.join('\n'));
});

test('on paper a text is read with the color under it, by its size, and only where it shows', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><style>
    body, p { transition: color 9s; } body { background: #000; color: #fff; } @media print { body { background: none; color: #111; } }
    .gray { color: #8a8a8a; } .large { font-size: 24px; } .bold { font-size: 19px; font-weight: 700; } .regular { font-size: 19px; }
    .dark { background: #111; color: #eee; } .tint { background: rgb(0 0 0 / 0.5); } .off { visibility: hidden; } .far { position: absolute; width: 1px; height: 1px; overflow: hidden; }
    input::placeholder { color: #ccc; } .none { display: none; } @media print { .none { display: block; } .screen { display: none; } }
  </style>
  <p>Black on paper, though the page is black on the screen and changes slowly</p>
  <p class="gray">Small gray</p><p class="gray large">Large gray</p><p class="gray bold">Bold gray</p><p class="gray regular">Regular gray</p>
  <p class="dark">Light on a dark box</p><div class="dark"><p style="color: #111">Dark on a dark box</p></div><p class="tint">Dark on a gray tint</p>
  <p style="opacity: 0.4">Half through</p><p class="gray off">Hidden</p><p class="gray far">Only read aloud</p><p class="gray screen">Not on paper</p><p class="gray none">Only on paper</p>
  <button class="gray" disabled>Off</button><label class="gray"><input type="checkbox" disabled> Off too</label>
  <input placeholder="you@example.com"><input class="gray" value="Typed"><select class="gray" style="background: #fff"><option>One</option><option selected>Two</option></select>`);
  const found = await auditPrintedPage(page);
  await page.close();
  assert.deepEqual(found, [
    'in print 5 texts have a contrast of 3.45:1, #8a8a8a on #ffffff: "Small gray", "Regular gray", "Only on paper" and more',
    'in print 1 text has a contrast of 1.00:1, #111111 on #111111: "Dark on a dark box"',
    'in print 1 text has a contrast of 2.62:1, #a0a0a0 on #ffffff: "Half through"',
    'in print 1 text has a contrast of 1.61:1, #cccccc on #ffffff: "you@example.com"',
  ]);
});

test('a page printed before it was scrolled has the text that waits for the scroll', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const printed = async (rule) => {
    const page = await browser.newPage({ reducedMotion: 'no-preference' });
    await page.setContent(`<!doctype html><style>[data-reveal] { transition: opacity 9s; } [data-reveal=out] { opacity: 0; } ${rule}</style>
      <main><h1>Read</h1><div data-reveal><h2>Waits</h2><p>Waits too</p><p hidden>Left out</p></div></main>`);
    // Still fading out when the page is printed
    await page.evaluate(() => { getComputedStyle(document.querySelector('[data-reveal]')).opacity; document.querySelector('[data-reveal]').dataset.reveal = 'out'; });
    const found = await auditPrintedUnread(page);
    assert.equal(await page.evaluate(() => matchMedia('screen').matches), true, 'the page is still shown as print');
    await page.close();
    return found;
  };
  assert.deepEqual(await printed('@media print { [data-reveal] { opacity: 1; transition: none; } }'), []);
  assert.deepEqual(await printed(''), ['in print 2 texts are missing until the page was scrolled: "Waits", "Waits too"']);
});

test('in forced colors its lines and labels show where they were', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const forced = (name, dark = false) => opened(name, async (page) => auditForcedFigure(page, (await auditFigure(page, { width: 1280, timeout })).reading, dark ? 'dark' : 'light', { timeout }), { dark });
  assert.deepEqual(await Promise.all([forced(''), forced('', true)]), [[], []]);
  const [labels, lines, moved] = await Promise.all([forced('white labels'), forced('white lines'), forced('moves in forced colors')]);
  assert.deepEqual(labels, ['Fig. 01: in forced colors its labels for width, img, card, chip, more, adopt do not show']);
  assert.deepEqual(lines, ['Fig. 01: in forced colors its lines for width, img, card, chip, more, adopt do not show']);
  assert.ok(moved.includes('Fig. 01: in forced colors the label "chip" moves by 7px'), moved.join('\n'));
});

test('its lines are drawn one after the other, and at once for a reader who asked for less motion', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const drawn = (name, reduced) => opened(name, async (page) => {
    await auditFigure(page, { width: 1280, timeout });
    return auditFigureMotion(page, { reduced });
  }, { reducedMotion: reduced ? 'reduce' : 'no-preference' });
  assert.deepEqual(await Promise.all([drawn('', false), drawn('', true), drawn('draws all at once', false), drawn('draws for a reader who asked for less motion', true)]), [
    [], [], ['Fig. 01: its lines are not drawn one after the other when the page loads'], ['Fig. 01: with reduced motion its lines still draw for 1600ms'],
  ]);
});

/** The screens the figure is read at with motion */
const FIGURE_MOVES = /^(1920|1440|1100)px: Fig\. 01: /;
test('it holds on other screens, with larger text, and without JavaScript', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const alone = async (name) => {
    const usual = new Map();
    for (const width of [1280, 375]) usual.set(width, await opened(name, async (page) => (await auditFigure(page, { width, timeout })).reading, { width }));
    return auditFigureAlone(browser, url(name), usual, { timeout });
  };
  const [right, script, px, edge, beside, phone] = await Promise.all(['', 'squares by script', 'squares in px', 'labels in px from the edge', 'labels that end beside their places', 'too wide between two phones'].map(alone));
  assert.deepEqual(right, []);
  assert.deepEqual(phone, ['360px: Fig. 01: the card has 3px of paper between it and the frame, under 8px']);
  assert.ok(script.some((issue) => /^1280px: Fig\. 01: without JavaScript the upper left corner of the card is [\d.]+px across and [\d.]+px down from a crossing of the squares$/.test(issue)), script.join('\n'));
  assert.ok(px.some((issue) => /^\d+px: with 20px text Fig\. 01: the upper left corner of the card is/.test(issue)), px.join('\n'));
  assert.ok(edge.some((issue) => /^1920px: Fig\. 01: the line of the part "img" does not reach its label "Img sm sharp"$/.test(issue)), edge.join('\n'));
  assert.ok(beside.includes('1440px: Fig. 01: the label "Card sm row" covers the card'), beside.join('\n'));
  assert.ok(beside.every((issue) => FIGURE_MOVES.test(issue)), beside.join('\n'));
});

/** The share image of the landing, 1200 by 630px: the card's corner at 312, 372, and squares from there */
const IMAGE = `<!doctype html><html><style>
  * { box-sizing: border-box; margin: 0; } body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #fff; font: 14px sans-serif; } div, b { position: absolute; }
  .stage { left: 49px; top: 301px; width: 1103px; height: 329px; background: linear-gradient(#eeeff0 1px, transparent 1px) 23px 23px / 24px 24px, linear-gradient(90deg, #eeeff0 1px, transparent 1px) 23px 23px / 24px 24px; }
  .card { left: 312px; top: 372px; width: 576px; height: 192px; border: 1px solid #83858a; border-radius: 16px; overflow: hidden; background: #fff url('${PHOTO}') 0 0 / 190px 190px no-repeat; }
  .line { height: 1px; background: #83858a; } .label { padding: 2px 5px; background: #fff; }
</style><body>
  <div style="left: 48px; top: 0; width: 1px; height: 630px; background: #e5e7eb"></div><div style="left: 1152px; top: 0; width: 1px; height: 630px; background: #e5e7eb"></div><div style="left: 0; top: 300px; width: 1200px; height: 1px; background: #e5e7eb"></div>
  <div style="left: 360px; top: 130px; font-size: 70px; color: #155dfc">Clean UI</div>
  <div class="stage"></div>
  <div style="left: 88px; top: 330px; width: 7px; height: 7px; background: #155dfc"></div><div style="left: 107px; top: 325px">FIG. 01: LIVE RENDER</div>
  <div class="card"></div>
  <div class="line" style="left: 312px; top: 348px; width: 576px"></div><div class="label" style="left: 560px; top: 337px">Width 576</div>
  <div class="line" style="left: 276px; top: 420px; width: 66px"></div><div class="label" style="right: 924px; top: 410px">Img sm sharp</div>
  <div class="line" style="left: 276px; top: 516px; width: 36px"></div><div style="left: 306px; top: 510px; width: 13px; height: 13px; border: 4px solid #fff; border-radius: 7px; background: #61656d"></div><div class="label" style="right: 924px; top: 506px">Card sm row</div>
  <div class="line" style="left: 740px; top: 592px; width: 184px"></div><div class="label" style="left: 924px; top: 582px">Button filled</div>
</body></html>`;
/** @type {Record<string, { change: [string | RegExp, string][], says: string | RegExp }>} */
const WRONG_IMAGE = {
  'blue labels': { change: [['.label { ', '.label { color: #1447e6; ']], says: /^it has blue from \d+, \d+ to \d+, \d+px: only the square before "Fig\. 01" is blue$/ },
  'no blue square': { change: [['height: 7px; background: #155dfc', 'height: 7px; background: #030712']], says: 'the square before "Fig. 01" is no longer blue' },
  'no squares': { change: [[/background: linear-gradient\(#eeeff0.*?;/, '']], says: 'its paper has no squares' },
  'other squares': { change: [[/24px 24px/g, '16px 16px']], says: 'its squares are 16px, not 24px' },
  'squares beside the card': { change: [[/23px 23px/g, '29px 30px']], says: 'the upper left corner of its card is 6.5px across and 7.5px down from a crossing of the squares' },
  'squares that fade out': { change: [['<div class="card">', '<div class="stage" style="background: radial-gradient(60% 60%, transparent 40%, #fff)"></div><div class="card">']], says: /^its squares fade out or end before the / },
  'a small card': { change: [['width: 576px; height: 192px; border', 'width: 510px; height: 188px; border']], says: 'its card is 510 by 188px, not 576 by 192px' },
  'a card with a shadow': { change: [['.card { ', '.card { box-shadow: 0 12px 24px -8px rgb(0 0 0 / 0.2); ']], says: 'its card has a shadow' },
  'a square frame': { change: [['border-radius: 16px; overflow', 'overflow']], says: 'the outline of its card has square corners, the card round ones' },
  'a blue outline': { change: [['border: 1px solid #83858a', 'border: 1px solid #155dfc']], says: 'the outline of its card is 21 93 252, no gray' },
  'no outline': { change: [['border: 1px solid #83858a', 'border: 1px solid #e5e7eb']], says: 'its card has no outline' },
  'a label in the corner of the address': { change: [['right: 924px; top: 410px', 'right: 960px; top: 560px']], says: /^something is drawn in its lower left corner, at \d+, 5\d\dpx, where a site lays its address over it$/ },
};

test('the share image shows the same figure', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issuesOf = async (change) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.setContent(changed(IMAGE, change));
    const issues = shareImageIssues(await page.screenshot());
    await page.close();
    return issues;
  };
  assert.deepEqual(await issuesOf([]), []);
  await Promise.all(Object.entries(WRONG_IMAGE).map(async ([name, { change, says }]) => {
    const issues = await issuesOf(change);
    assert.ok(issues.some((issue) => (typeof says === 'string' ? issue === says : says.test(issue))), `${name}: expected ${says}, got:\n${issues.join('\n') || 'nothing'}`);
  }));
});
