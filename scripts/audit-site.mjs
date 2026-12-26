/**
 * Layout and accessibility audit of the built site, in a real browser.
 *
 * Every page in the sitemap, and every block preview in place of its block page, in light and
 * dark, at 1280, 768, 375 and 320px. A page fails when:
 * - it scrolls sideways (the document is wider than the screen),
 * - an element reaches past the screen's edge with no scrolling or clipping box around it,
 * - an open dialog, menu or popover sits partly off the screen,
 * - axe finds a serious or critical violation (color contrast included), checked at 1280px,
 * - an animation runs forever although the visitor asked for reduced motion,
 * - the page throws, logs a warning or an error to the console (a preload warning only when the
 *   page never uses the file), or a request to the site fails,
 * - it is one of BLUEPRINTS and has no blueprint drawing, or a drawing (`<figure data-blueprint>`,
 *   on any page) says a size the component in it does not measure or its example sets, has a line
 *   beside what it measures, has a label that is cut off, covered, too small, too faint or more than
 *   the sixth, lets focus or a screen reader into the component, or has no caption with the sizes
 *   (readBlueprints and blueprintIssues list the rules). Drawings are checked at 1024px too, the
 *   landing's and the size ladder at 720px, and the landing's at 580px.
 * - it holds a block of the visual token reference (`data-reference`, placed by a `reference` fence)
 *   and a chip (`data-token`, `data-scheme`) does not show its token's color from
 *   @vaneui/ui/tokens.json, is too small or cannot be told from what is behind it, a token row
 *   (`data-token-row`) does not print the token's hex in both schemes, a specimen row
 *   (`data-specimen`) renders another size than its caption gives for the current width or is not
 *   the component it names, a block scrolls sideways, runs past its own edge or lets text spill out
 *   of a box, the palette has a tab stop, or the page's Markdown places a block the page does not
 *   show (referenceIssues lists the rules). Without JavaScript the blocks show in full, every
 *   appearance's table included (auditReferenceUnscripted).
 * A page with a drawing is also opened once, in the first theme, as other readers get it: with
 * JavaScript off, printed (auditPrinted) and with 24px as the browser's font size, the landing with
 * 20px and 32px too (auditLargeText).
 * A sample of pages is opened in a browser that does not know the `scripting` media feature
 * (auditUnknownScripting) and with scripts that never load (auditLostScripts), and another sample is
 * watched for the drawings and components it downloads and does not show (auditDownloads).
 * The unit tests and the build cannot see any of these; they are what a phone or a dark page shows.
 *
 * Then the interaction pass (scripts/interaction-audit.mjs) presses keys on a sample of pages, one
 * of each template (INTERACTION_PAGES), or on the pages given with --only: focus under the sticky
 * header, focus rings that do not show, the table of contents, copy buttons, the code editor, the
 * current page in the menus, the gallery filter after Back, a block page's long code opening,
 * closing and printed (also at 375 and 320px and in dark, since the layout pass opens the block's
 * preview in place of that page), a block page without JavaScript, and the landing's zoom drawing
 * with its Pause, Play and stop buttons.
 *
 * Usage:
 *   node scripts/audit-site.mjs --start                    # starts `next start` on the build, audits, stops it
 *   node scripts/audit-site.mjs --base http://localhost:3000
 *   node scripts/audit-site.mjs --start --only /docs/basic-components/button,/blocks/pricing-plan
 *   node scripts/audit-site.mjs --start --report audit-report.json
 *   node scripts/audit-site.mjs --start --checks interaction   # the interaction pass only
 * Options: --widths 1280,768,375,320  --themes light,dark  --concurrency 4  --checks layout,interaction
 * Needs a production build (`npm run build`) and Playwright's Chromium (`npx playwright install
 * chromium`); CHROMIUM_PATH points it at another Chromium binary.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { INTERACTION_PAGES, ZOOM_STOPS, auditInteractions, untilHydrated } from './interaction-audit.mjs';
import { docsDataDir, readDocMarkdown } from '../lib/docs/includes.mjs';

const { values: args } = parseArgs({
  options: {
    base: { type: 'string' },
    start: { type: 'boolean', default: false },
    widths: { type: 'string', default: '1280,768,375,320' },
    themes: { type: 'string', default: 'light,dark' },
    concurrency: { type: 'string', default: '4' },
    only: { type: 'string' },
    report: { type: 'string' },
    checks: { type: 'string', default: 'layout,interaction' },
  },
});

/**
 * Findings that are left alone on purpose, each with its reason. `path` matches the start of the
 * audited path, `issue` the start of the issue's text.
 * @type {{ path: string, issue: string, reason: string }[]}
 */
export const ALLOWED = [
  {
    path: '/docs/basic-components/avatar',
    issue: 'HTTP 404: /missing-photo.png',
    reason: 'the fallback demo points at a missing image on purpose: the Avatar shows the initials when its image fails',
  },
  {
    path: '/tools/oklch-converter',
    issue: 'axe color-contrast',
    reason: 'the contrast preview draws the chosen color on white and on black on purpose, with the ratio printed next to it',
  },
  {
    path: '/playground',
    issue: 'axe scrollable-region-focusable',
    reason: "the editor's scroll box holds the editable code, which takes focus and scrolls it; axe does not count an editable region as focusable",
  },
  ...['/blocks/workspace-sidebar/', '/blocks/sidebar-workspace/'].flatMap((path) => ['growth', 'success'].map((href) => ({
    path,
    issue: `axe label-content-name-mismatch: a[href$="${href}"]`,
    reason: "a workspace link shows the workspace's initials in an Avatar and is named by the workspace's full name, which its tooltip shows",
  }))),
];

/** The sitemap's pages as paths, with each block page swapped for its preview (the block alone). */
export function targetsFromSitemap(xml) {
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  const targets = [];
  for (const path of paths) {
    const block = /^\/blocks\/([a-z0-9-]+)$/.exec(path);
    const isKindIndex = block && ['pages', 'sections', 'cards', 'dialogs'].includes(block[1]);
    targets.push(block && !isKindIndex ? { path: `/blocks/${block[1]}/preview/{theme}` } : { path });
  }
  return targets;
}

/** Runs in the page: what reaches past the screen at the current width. */
function layoutIssues() {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const issues = [];
  const name = (el) => {
    const vane = [...el.classList].find((c) => /^vane-[a-z]/.test(c) && !/^vane-(text-run|squircle|field-focus)$/.test(c));
    const id = el.getAttribute('data-testid') ?? el.id;
    const text = (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return `${el.tagName.toLowerCase()}${vane ? `.${vane}` : ''}${id ? `#${id}` : ''}${text ? ` "${text}"` : ''}`;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) return false;
    const s = getComputedStyle(el);
    return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) >= 0.05;
  };
  const clipsX = (el) => {
    const s = getComputedStyle(el);
    return /(auto|scroll|hidden|clip)/.test(s.overflowX) || s.contain.includes('paint');
  };

  const docWidth = document.documentElement.scrollWidth;
  if (docWidth > vw + 1) issues.push(`the page scrolls sideways: ${docWidth}px wide`);

  const off = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'BR'].includes(el.tagName) || !visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.right <= vw + 1 && r.left >= -1) continue;
    if (getComputedStyle(el).position === 'fixed' && (r.right < 0 || r.left > vw)) continue; // parked off screen
    // Fine inside a box that scrolls or clips on screen. A clipping box that is off screen itself
    // (an icon's svg in a table that scrolls) is checked as an element of its own.
    let clipped = false;
    for (let p = el.parentElement; p && p !== document.documentElement && !clipped; p = p.parentElement) {
      if (!clipsX(p)) continue;
      const pr = p.getBoundingClientRect();
      clipped = pr.right <= vw + 1 && pr.left >= -1;
    }
    if (!clipped) off.push(el);
  }
  for (const el of off) {
    if (off.some((o) => o !== el && o.contains(el))) continue;
    const r = el.getBoundingClientRect();
    issues.push(`past the screen's edge by ${Math.round(Math.max(r.right - vw, -r.left))}px: ${name(el)}`);
  }

  for (const el of document.querySelectorAll('[popover]:popover-open, dialog[open], [role=dialog], [role=menu], [role=listbox], [role=tooltip]')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= vh) continue; // follows an anchor that is scrolled out of view
    const fixed = getComputedStyle(el).position === 'fixed';
    if (r.left < -1 || r.right > vw + 1 || r.top < -1 || (fixed && r.bottom > vh + 1)) issues.push(`an overlay is partly off the screen: ${name(el)}`);
  }
  return issues;
}

/** Runs in the page: animations that never end and still run, under prefers-reduced-motion: reduce */
function endlessAnimations() {
  return document.getAnimations()
    .filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity)
    .map((a) => a.effect.target)
    .filter((el) => el instanceof Element && el.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
    .map((el) => `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`);
}

/** Console messages that say something is wrong; a failed request is reported with its status instead */
export function consoleIssue(type, text) {
  if (type !== 'warning' && type !== 'error') return null;
  if (/^Failed to load resource/.test(text)) return null;
  return `console ${type}: ${text.replace(/\s+/g, ' ').slice(0, 200)}`;
}

/** Chromium reports an unused preload a few seconds after the load event */
const CONSOLE_SETTLE_MS = 4_000;

/** The URL in Chromium's warning about a preload the page did not use within a few seconds */
export function unusedPreload(text) {
  return /^The resource (\S+) was preloaded using link preload but not used/.exec(text)?.[1] ?? null;
}

/**
 * Runs in the page: the preloaded URLs no stylesheet or script of the page uses by now. A preload
 * used late (a script inserted after hydration on a busy machine) also gets the warning; one never
 * used is a download the page wastes.
 */
function stillUnused(urls) {
  const used = new Set([...document.querySelectorAll('link[rel=stylesheet][href], script[src]')].map((el) => el.href || el.src));
  return urls.filter((url) => !used.has(url));
}

/* ---------- blueprint drawings ---------- */

/**
 * The pages that show a blueprint drawing, and its name in `data-blueprint`: the zoom into a card on
 * the landing, the Button sizes on one ruler, and one drawing per component page. The pages left out
 * on purpose are in lib/blueprint/__tests__/pages.test.ts, which holds this list to the data file.
 * @type {Map<string, string>}
 */
export const BLUEPRINTS = new Map([
  ['/', 'zoom'],
  ['/docs/foundations/spacing-and-layout', 'sizes'],
  ...Object.entries({
    'basic-components': ['button', 'icon-button', 'navlink', 'badge', 'chip', 'code', 'kbd', 'icon', 'alert', 'spinner', 'progress', 'avatar', 'breadcrumb'],
    'form-components': ['input', 'checkbox', 'label', 'field', 'textarea', 'select', 'radio', 'segmented-control', 'switch'],
    'typography-components': ['text', 'page-title', 'section-title', 'title', 'list', 'blockquote'],
    'layout-components': ['card', 'row', 'col', 'stack', 'accordion', 'grid', 'img', 'table'],
  }).flatMap(([category, slugs]) => slugs.map((slug) => /** @type {[string, string]} */ ([`/docs/${category}/${slug}`, slug]))),
]);

/** What the two drawings that are not on a component's own page draw; the others draw the page's component */
const DRAWN_COMPONENT = { zoom: 'Card', sizes: 'Button' };
const SIZE_NAMES = ['xs', 'sm', 'md', 'lg', 'xl'];
/**
 * What a word on a label must measure. A word that is not here fails, so a new one is added on purpose,
 * with the measure it stands for. The size ladder's xs to xl are the heights of the Buttons of that size.
 */
const WORD_MEASURES = {
  Height: /^height$/,
  Width: /^width$/,
  Padding: /^padding-/,
  Gap: /^gap$/,
  Corner: /^radius$/,
  'Line height': /^line-height$/,
  Text: /^font-size$/,
  Title: /^font-size$/,
  // An icon is a square: the size must also be the drawn icon's in the other direction
  Icon: /^(width|height)$/,
  Row: /^height$/,
  Segment: /^height$/,
  Bar: /^border-(left|right)-width$/,
  Line: /^border-(top|right|bottom|left)-width$/,
  Indent: /^padding-(left|right)$/,
};
/** Labels are rounded to a tenth of a pixel, so a number further off is another number */
const ROUNDING = 0.06;
/** How far a line of the drawing may lie from the edge it measures, in px of the screen */
const LINE_SLACK = 2;
/** How far from the middle of the paper a component without lines may stand: room for the caption under it */
const MIDDLE = 16;
/**
 * Sizes the text of a drawing's own page gives, which the drawing must show too. `says` finds the number
 * in one paragraph of the page (lib/blueprint/__tests__/pages.test.ts checks that it still does). A
 * percentage is of that paragraph's text. The label is `needed`, or may be left out. Only a size the drawing
 * marks and the page gives exactly has an entry: a label shows it to the tenth, so "about 18px" (the Kbd's
 * height in 14px text, 18.4px, which its drawing does not mark) is no claim to hold it to.
 * @type {Record<string, { word: string, says: string, needed?: boolean }[]>}
 */
export const PAGE_SAYS = {
  kbd: [{ word: 'Text', says: 'key with (\\d+)px text', needed: true }],
  code: [{ word: 'Text', says: '([\\d.]+)% of the surrounding text', needed: true }],
};
/** Smallest text of a label, in px as painted */
const MIN_LABEL_FONT = 12;
/** Most labels a drawing shows */
const MAX_LABELS = 6;
/** Boxes closer than this, in px of the screen, read as one: a label at the caption, the card at the small map */
const APART = 4;
/**
 * The plain round corner is a dashed circle with a cross in its middle and one radius drawn. With less than
 * this radius, in px of the screen, these run together: such a circle is one plain line, and nothing in it
 */
const PLAIN_CIRCLE = 10;
/** A drawing has this long to draw its lines after the page loaded, and to redraw after a change */
const DRAW_TIMEOUT = 15_000;
const REDRAW_TIMEOUT = 3_000;
/** The narrowest screen that still shows the docs sidebar: drawings are checked there too, for they have little room */
const SIDEBAR_WIDTH = 1024;
/**
 * Screens between a phone and a tablet, and the drawings checked on them. At 720px the paper is as low as a
 * phone's and as wide as a tablet's: the landing's card and the size ladder have the least room there for the
 * small map and the caption in the corner. At 580px the landing's drawing is still laid out for a phone, with
 * one of the card's two buttons in view, and has the most room beside it
 */
const BETWEEN = [{ width: 720, drawings: ['zoom', 'sizes'] }, { width: 580, drawings: ['zoom'] }];

/**
 * Runs in the page: every blueprint drawing (`<figure data-blueprint>`), as facts blueprintIssues
 * judges. Sizes are measured here from the component itself, with the enlargement divided out, and
 * share no code with the site, so a drawing that measures wrong does not agree with itself.
 *
 * A label says what it measures: `data-measure` is `height`, `width`, `gap`, `radius` (the plain
 * corner radius), `font-size`, `line-height`, or one side of a padding, margin or border
 * (`padding-left`, `border-left-width`), and `data-of` is a CSS selector of the measured element in
 * the enlarged component (the first match). `gap` is the distance from `data-of` to `data-to`.
 */
export function readBlueprints() {
  const MEASURES = /^(width|height|gap|radius|font-size|line-height|(padding|margin)-(top|right|bottom|left)|border-(top|right|bottom|left)-width)$/;
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
  };
  const text = (el) => (el.innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim();
  const nameOf = (el) => `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`;
  const hiddenFromReaders = (el) => Boolean(el.closest('[inert], [aria-hidden="true"]'));
  const shown = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
  const page = document.querySelector('main h1:not([data-blueprint] *)');
  const content = document.querySelector('main .vaneui-md:not([data-blueprint] *), main h2:not([data-blueprint] *)');
  const follows = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

  // Colors as the screen shows them, whatever notation the page computes (oklch, color-mix)
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const over = (color, [r, g, b]) => {
    canvas.fillStyle = `rgb(${r} ${g} ${b})`;
    canvas.fillRect(0, 0, 1, 1);
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
  };
  const luminance = (rgb) => rgb.map((c) => c / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (el, figure) => {
    const r = el.getBoundingClientRect();
    const [x, y] = [(r.left + r.right) / 2, (r.top + r.bottom) / 2];
    const around = [];
    for (let p = figure; p; p = p.parentElement) around.unshift(p);
    // a label may sit on the component, which is no ancestor of it
    const under = [...figure.querySelectorAll('[data-blueprint-subject] *')].filter((part) => {
      const b = part.getBoundingClientRect();
      return b.left <= x && x <= b.right && b.top <= y && y <= b.bottom;
    });
    const own = [];
    for (let p = el; p !== figure; p = p.parentElement) own.unshift(p);
    const back = [...around, ...under, ...own].reduce((below, p) => over(getComputedStyle(p).backgroundColor, below), [255, 255, 255]);
    const style = getComputedStyle(el);
    const [a, b] = [luminance(over(el instanceof SVGElement ? style.fill : style.color, back)), luminance(back)].sort((m, n) => n - m);
    return (a + 0.05) / (b + 0.05);
  };

  /** How a label or a number on the ruler is painted: place, smallest font, weakest contrast, opacity */
  const painted = (el, figure) => {
    const parts = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) if (walker.currentNode.data.trim() && walker.currentNode.parentElement.checkVisibility()) parts.push(walker.currentNode.parentElement);
    const matrix = el instanceof SVGGraphicsElement ? el.getScreenCTM() : null;
    // offsetWidth is rounded, so less than a pixel of difference is no scale
    const [wide, laid] = [el.getBoundingClientRect().width, el.offsetWidth];
    const zoom = matrix ? Math.hypot(matrix.a, matrix.b) : laid && Math.abs(wide - laid) >= 1 ? wide / laid : 1;
    let opacity = 1;
    for (let p = el; p && p !== figure; p = p.parentElement) opacity *= Number(getComputedStyle(p).opacity);
    return {
      text: text(el),
      box: box(el),
      font: parts.length ? Math.min(...parts.map((p) => parseFloat(getComputedStyle(p).fontSize))) * zoom : 0,
      contrast: parts.length ? Math.min(...parts.map((p) => contrast(p, figure))) : 0,
      opacity,
      silent: hiddenFromReaders(el),
      value: el.getAttribute('data-value'),
    };
  };

  /** The shapes of the drawing itself */
  const shapesOf = (figure) => [...figure.querySelectorAll('svg :is(path, line, polyline, polygon, rect, circle, ellipse)')]
    .filter((el) => !el.closest('[data-blueprint-subject], [data-blueprint-map], defs') && Math.max(el.getBoundingClientRect().width, el.getBoundingClientRect().height) > 1);
  /** The straight strokes of the drawing across and down, and the box of each shape, as painted */
  const strokesOf = (figure) => {
    const strokes = { across: [], down: [], boxes: [] };
    const extent = (points, axis) => [Math.min(...points.map((p) => p[axis])), Math.max(...points.map((p) => p[axis]))];
    for (const el of shapesOf(figure)) {
      const matrix = el.getScreenCTM();
      const paint = (x, y) => new DOMPoint(x, y).matrixTransform(matrix);
      const stroke = (x1, y1, x2, y2) => {
        const ends = [paint(x1, y1), paint(x2, y2)];
        if (Math.abs(ends[0].y - ends[1].y) < 0.5) strokes.across.push(extent(ends, 'x'));
        else if (Math.abs(ends[0].x - ends[1].x) < 0.5) strokes.down.push(extent(ends, 'y'));
      };
      const { x, y, width, height } = el.getBBox();
      const corners = [[x, y], [x + width, y], [x + width, y + height], [x, y + height]];
      const painted = corners.map(([x, y]) => paint(x, y));
      const [[left, right], [top, bottom]] = [extent(painted, 'x'), extent(painted, 'y')];
      strokes.boxes.push({ left, top, right, bottom, width: right - left, height: bottom - top });
      if (el instanceof SVGLineElement) stroke(el.x1.baseVal.value, el.y1.baseVal.value, el.x2.baseVal.value, el.y2.baseVal.value);
      if (el instanceof SVGRectElement) corners.forEach(([x, y], i) => stroke(x, y, ...corners[(i + 1) % 4]));
      if (el instanceof SVGPolylineElement || el instanceof SVGPolygonElement) [...el.points].forEach((p, i, all) => { if (i) stroke(all[i - 1].x, all[i - 1].y, p.x, p.y); });
      if (!(el instanceof SVGPathElement)) continue;
      // How many numbers each command of a path takes; the last two are where it ends, but for H and V
      const TAKES = { M: 2, L: 2, T: 2, H: 1, V: 1, S: 4, Q: 4, C: 6, A: 7, Z: 0 };
      let [px, py, startX, startY] = [0, 0, 0, 0];
      for (const [, command, rest] of (el.getAttribute('d') ?? '').matchAll(/([a-z])([^a-z]*)/gi)) {
        const kind = command.toUpperCase();
        const numbers = (rest.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []).map(Number);
        if (kind === 'Z') {
          stroke(px, py, startX, startY);
          [px, py] = [startX, startY];
        }
        for (let i = 0; TAKES[kind] && i + TAKES[kind] <= numbers.length; i += TAKES[kind]) {
          const part = numbers.slice(i, i + TAKES[kind]);
          const from = command === kind ? [0, 0] : [px, py];
          const to = kind === 'H' ? [from[0] + part[0], py] : kind === 'V' ? [px, from[1] + part[0]] : [from[0] + part.at(-2), from[1] + part.at(-1)];
          if (kind === 'M' && i === 0) [startX, startY] = to;
          else if ('MLHV'.includes(kind)) stroke(px, py, ...to);
          [px, py] = to;
        }
      }
    }
    return strokes;
  };

  /** Every line of text in an element, as painted */
  const textLines = (el) => {
    const lines = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      // text for screen readers only sits in a box of a pixel
      if (!node.data.trim() || !shown(parent) || parent.offsetWidth === 1 || parent.closest('select')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) if (rect.width > 0.5) lines.push({ text: node.data.trim(), parent, rect });
    }
    return lines;
  };
  /** The element whose font a part's text is set in: the one that holds its first text */
  const holderOf = (el) => (el.matches('input, select, textarea') ? el : textLines(el)[0]?.parent ?? el);
  const px = (value) => parseFloat(value) || 0;
  const widthOfText = (value, style) => {
    canvas.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    return canvas.measureText(value);
  };

  /** What of the component a reader does not get whole: a text its box cuts, a part that sticks out of the box around it */
  const cutsOf = (root, scale) => {
    const cuts = new Set();
    const slack = scale + 0.5;
    const out = (part, around) => Math.max(around.left - part.left, part.right - around.right) > slack;
    const short = (value) => `"${value.replace(/\s+/g, ' ').trim().slice(0, 30)}"`;
    const boxes = [root, ...root.querySelectorAll('[class*="vane-"]')].filter((el) => shown(el) && !(el instanceof SVGElement) && el.offsetWidth > 1);
    const around = (el) => boxes.filter((b) => b !== el && b.contains(el));
    for (const el of boxes) {
      const style = getComputedStyle(el);
      if (el.matches('input:not([type=checkbox], [type=radio]), select')) {
        const value = el instanceof HTMLSelectElement ? el.selectedOptions[0]?.text ?? '' : el.value || el.placeholder;
        // Not from clientWidth: Chromium leaves the padding out of it for a text field, and not for a select
        const sides = [style.borderLeftWidth, style.borderRightWidth, style.paddingLeft, style.paddingRight].reduce((sum, side) => sum + px(side), 0);
        if (widthOfText(value, style).width > el.offsetWidth - sides + 1) cuts.add(`${short(value)} is cut off by its field`);
      } else if (el instanceof HTMLTextAreaElement) {
        if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) cuts.add(`${short(el.value)} is cut off by its field`);
      } else if (/hidden|clip/.test(style.overflowX) && el.textContent.trim() && el.scrollWidth > el.clientWidth + 1) cuts.add(`${short(el.textContent)} is cut off by its box`);
      // the fill of a progress bar is moved out of a box that hides the rest of it
      if (!el.textContent.trim() && around(el).some((box) => /hidden|clip/.test(getComputedStyle(box).overflowX))) continue;
      const [part, whole] = [el.getBoundingClientRect(), root.getBoundingClientRect()];
      if (around(el).some((box) => out(part, box.getBoundingClientRect())) || part.bottom - whole.bottom > slack || whole.top - part.top > slack) cuts.add(`${nameOf(el)} sticks out of the box around it`);
    }
    for (const { text, parent, rect } of textLines(root)) {
      if (boxes.some((box) => box.contains(parent) && out(rect, box.getBoundingClientRect()))) cuts.add(`${short(text)} sticks out of the box around it`);
    }
    return [...cuts];
  };

  /** Whether the example sets a size itself: it is another one without what is written on it, or with more room */
  const setByExample = (subject, el, what) => {
    if (!(el instanceof HTMLElement)) return false; // an icon's own width and height give way to its component's
    const size = () => (what === 'width' ? el.offsetWidth : el.offsetHeight);
    const before = size();
    const changed = [];
    const swap = (target, css, attributes = []) => {
      changed.push([target, ['style', ...attributes].map((name) => [name, target.getAttribute(name)])]);
      for (const [name, value] of Object.entries(css)) target.style.setProperty(name, value, 'important');
      for (const name of attributes) target.removeAttribute(name);
    };
    const still = document.createElement('style');
    still.textContent = '[data-blueprint-subject], [data-blueprint-subject] * { transition: none !important; }';
    document.head.append(still);
    const bare = () => {
      for (let p = el; p !== subject; p = p.parentElement) {
        // On a component any style may set it (a Textarea counts its rows in a variable); one around it may set its text size
        if (p === el || /(^| )vane-/.test(p.className)) swap(p, {}, ['style']);
        else swap(p, { width: 'auto', height: 'auto' });
      }
      swap(el, {}, ['width', 'height', 'rows', 'cols', 'size'].filter((name) => el.hasAttribute(name)));
    };
    const roomy = () => {
      for (let p = subject.querySelector('[class*="vane-"]')?.parentElement; p && p !== subject.parentElement; p = p.parentElement) {
        swap(p, { width: `${p.offsetWidth * 1.5}px`, 'max-width': 'none' });
      }
    };
    const differs = [bare, roomy].some((change) => {
      change();
      const other = size();
      for (const [target, attributes] of changed.splice(0).reverse()) {
        for (const [name, value] of attributes) {
          if (value === null) target.removeAttribute(name);
          else target.setAttribute(name, value);
        }
      }
      return Math.abs(other - before) > 1;
    });
    size();
    still.remove();
    return differs;
  };

  return [...document.querySelectorAll('[data-blueprint]')].map((figure) => {
    const subjects = [...figure.querySelectorAll('[data-blueprint-subject]')];
    const caption = figure.querySelector('figcaption');
    const map = figure.querySelector('[data-blueprint-map]');
    const reading = {
      name: figure.getAttribute('data-blueprint'),
      tag: figure.tagName.toLowerCase(),
      drawn: figure.hasAttribute('data-drawn'),
      box: box(figure),
      page: page ? text(page) : null,
      place: (!page || follows(page, figure)) && (!content || follows(figure, content)),
      subjects: subjects.length,
      map: map && shown(map) ? box(map) : null,
      caption: caption && {
        text: (caption.textContent ?? '').replace(/\s+/g, ' ').trim(),
        read: caption.checkVisibility({ visibilityProperty: true }) && !hiddenFromReaders(caption),
        // a caption for screen readers only is a pixel in size
        box: shown(caption) && caption.offsetWidth > 2 && caption.offsetHeight > 2 ? box(caption) : null,
      },
      lines: shapesOf(figure).length,
    };
    if (subjects.length !== 1) return reading;

    const [subject] = subjects;
    // The enlargement, from an element of a known size inside the enlarged component
    const probe = document.createElement('div');
    probe.style.cssText = 'all: initial; position: absolute; left: 0; top: 0; width: 100px; height: 0;';
    subject.append(probe);
    const scale = probe.getBoundingClientRect().width / 100;
    probe.remove();

    const component = [...subject.querySelectorAll('*')].find((el) => [...el.classList].some((c) => c.startsWith('vane-')));
    const focusable = [];
    const active = document.activeElement;
    for (const el of subject.querySelectorAll('a[href], area[href], button, input, select, textarea, summary, iframe, audio, video, [tabindex], [contenteditable]')) {
      el.focus({ preventScroll: true });
      if (document.activeElement !== el) continue;
      focusable.push(nameOf(el));
      el.blur();
    }
    if (document.activeElement !== active && active instanceof HTMLElement) active.focus({ preventScroll: true });

    const find = (selector) => {
      try {
        return selector ? subject.querySelector(selector) : null;
      } catch {
        return null;
      }
    };
    /** @returns {number | null} */
    const measure = (what, of, to) => {
      const s = getComputedStyle(of);
      const r = of.getBoundingClientRect();
      if (what === 'width' || what === 'height') return r[what] / scale;
      if (what === 'gap') {
        const t = to.getBoundingClientRect();
        return Math.max(t.left - r.right, r.left - t.right, t.top - r.bottom, r.top - t.bottom) / scale;
      }
      if (what === 'radius') {
        const shorter = Math.min(r.width, r.height) / scale;
        const css = s.borderTopLeftRadius.split(' ')[0];
        const drawn = css.endsWith('%') ? (parseFloat(css) / 100) * shorter : parseFloat(css);
        const shape = s.getPropertyValue('corner-top-left-shape');
        const squircle = shape === 'squircle' || shape === 'superellipse(2)';
        return Math.min(drawn / (squircle ? parseFloat(s.getPropertyValue('--squircle-scale')) || 1 : 1), shorter / 2);
      }
      const value = getComputedStyle(/^(font|line)/.test(what) ? holderOf(of) : of).getPropertyValue(what);
      return value.endsWith('px') ? parseFloat(value) : null;
    };
    /** Where a size starts and ends on the screen, across or down; a line height does on every line of the text */
    const spansOf = (what, of, to, measured) => {
      const s = getComputedStyle(of);
      const r = of.getBoundingClientRect();
      const size = measured * scale;
      const border = (side) => px(s.getPropertyValue(`border-${side}-width`)) * scale;
      if (what === 'height') return [['down', r.top, r.bottom]];
      if (what === 'width') return [['across', r.left, r.right]];
      if (what === 'gap') {
        const t = to.getBoundingClientRect();
        const [across, down] = [Math.max(t.left - r.right, r.left - t.right), Math.max(t.top - r.bottom, r.top - t.bottom)];
        return [across > down ? ['across', Math.min(r.right, t.right), Math.max(r.left, t.left)] : ['down', Math.min(r.bottom, t.bottom), Math.max(r.top, t.top)]];
      }
      if (what === 'line-height') {
        // From the top of the text down, line by line; and around the letters of a line, for a text trimmed to them
        const [first, last] = [r.top + border('top') + px(s.paddingTop) * scale, r.bottom - border('bottom') - px(s.paddingBottom) * scale];
        const middles = Array.from({ length: Math.max(1, Math.round((last - first) / size)) }, (_, i) => first + (i + 0.5) * size);
        if (of.matches('input, select')) middles.push((r.top + r.bottom) / 2);
        middles.push(...textLines(of).map(({ rect }) => (rect.top + rect.bottom) / 2));
        return middles.map((middle) => ['down', middle - size / 2, middle + size / 2]);
      }
      const [kind, side] = what.split('-');
      // a padding starts inside the border, a margin outside the box
      const inset = kind === 'padding' ? border(side) : kind === 'margin' ? -size : 0;
      if (side === 'left' || side === 'top') return [[side === 'left' ? 'across' : 'down', r[side] + inset, r[side] + inset + size]];
      return [[side === 'right' ? 'across' : 'down', r[side] - inset - size, r[side] - inset]];
    };
    const strokes = strokesOf(figure);
    /** How far the lines of the drawing are from the edges a label measures; null for a size of text, which has no edges */
    const offOf = (what, of, to, measured) => {
      const r = of.getBoundingClientRect();
      const apart = (box, left, top, right, bottom) => Math.max(Math.abs(box.left - left), Math.abs(box.top - top), Math.abs(box.right - right), Math.abs(box.bottom - bottom));
      if (what === 'font-size') return null;
      // The size ladder outlines its Buttons
      if (figure.getAttribute('data-blueprint') === 'sizes') return Math.min(...strokes.boxes.map((box) => apart(box, r.left, r.top, r.right, r.bottom)));
      if (what !== 'radius') {
        return Math.min(...spansOf(what, of, to, measured).flatMap(([way, from, to]) => strokes[way].map(([start, end]) => Math.max(Math.abs(start - from), Math.abs(end - to)))));
      }
      // The whole circle of the plain round corner, in one of the part's corners
      const d = 2 * measured * scale;
      return Math.min(...[[r.left, r.top], [r.right - d, r.top], [r.left, r.bottom - d], [r.right - d, r.bottom - d]]
        .flatMap(([left, top]) => strokes.boxes.map((box) => apart(box, left, top, left + d, top + d))));
    };
    const hatches = shapesOf(figure).filter((el) => el instanceof SVGGeometryElement && getComputedStyle(el).fill.startsWith('url('));
    /** Whether a corner circle of this size lies on a hatched strip, in each corner of the part */
    const hatchedCorners = (of, measured) => {
      const r = of.getBoundingClientRect();
      const radius = measured * scale;
      const steps = [-0.8, -0.4, 0, 0.4, 0.8];
      const disc = steps.flatMap((x) => steps.map((y) => [x, y])).filter(([x, y]) => Math.hypot(x, y) < 0.95);
      return [[r.left + radius, r.top + radius], [r.right - radius, r.top + radius], [r.left + radius, r.bottom - radius], [r.right - radius, r.bottom - radius]].map(([cx, cy]) => ({
        circle: strokes.boxes.some((b) => Math.abs(b.width - 2 * radius) < 2 && Math.abs(b.height - 2 * radius) < 2 && Math.hypot(b.left + radius - cx, b.top + radius - cy) < 3),
        hatched: hatches.some((el) => disc.filter(([x, y]) => el.isPointInFill(new DOMPoint(cx + x * radius, cy + y * radius).matrixTransform(el.getScreenCTM().inverse()))).length > disc.length / 10),
      }));
    };
    /**
     * How the circle of a corner is painted, in whichever corner of the part it is: its radius on the screen,
     * whether its line has gaps, whether anything is drawn in it (a cross, a radius), and whether a line leads
     * from it to its label. The line of another size may run through it and on
     */
    const circleOf = (of, measured, label) => {
      const r = of.getBoundingClientRect();
      const radius = measured * scale;
      const stroked = shapesOf(figure).filter((el) => el instanceof SVGGeometryElement && getComputedStyle(el).stroke !== 'none');
      const centerOf = (b) => [(b.left + b.right) / 2, (b.top + b.bottom) / 2];
      const circles = stroked.filter((el) => {
        const b = box(el);
        const [x, y] = centerOf(b);
        return Math.abs(b.width - 2 * radius) < 2 && Math.abs(b.height - 2 * radius) < 2
          && [r.left + radius, r.right - radius].some((cx) => [r.top + radius, r.bottom - radius].some((cy) => Math.hypot(x - cx, y - cy) < 3));
      });
      if (!circles.length) return null;
      /** Whether a shape's line covers the point this far from a middle, at this angle */
      const covers = (el, [x, y], far, angle) => el.isPointInStroke(new DOMPoint(x + far * Math.cos(angle), y + far * Math.sin(angle)).matrixTransform(el.getScreenCTM().inverse()));
      const around = Array.from({ length: 72 }, (_, i) => (i / 36) * Math.PI);
      const ring = box(circles[0]);
      const others = stroked.filter((el) => !circles.includes(el));
      const within = (a, b, slack) => a.left > b.left - slack && a.right < b.right + slack && a.top > b.top - slack && a.bottom < b.bottom + slack;
      const meet = (a, b, slack) => a.left < b.right + slack && a.right > b.left - slack && a.top < b.bottom + slack && a.bottom > b.top - slack;
      return {
        radius,
        // The outline of a round part lies on its circle: then one of the two has the gaps
        dashed: circles.some((el) => around.filter((angle) => covers(el, centerOf(box(el)), box(el).width / 2, angle)).length < 0.95 * around.length),
        filled: others.some((el) => within(box(el), ring, 1)
          || [1, 3, 5, 7].some((eighth) => [0.35, 0.65].every((part) => covers(el, centerOf(ring), part * radius, (eighth / 4) * Math.PI)))),
        led: others.some((el) => meet(box(el), ring, 0) && meet(box(el), label, 2)),
      };
    };

    reading.scale = scale;
    reading.component = component ? { box: box(component), shown: shown(component) } : null;
    reading.exposed = !hiddenFromReaders(subject);
    reading.focusable = focusable;
    reading.cuts = component ? cutsOf(component, scale) : [];
    // Lines of text in view, and whether the edge of the drawing cuts through them. A letter is not as tall as its line
    reading.texts = textLines(subject).flatMap(({ text, parent, rect }) => {
      const ink = widthOfText(text, getComputedStyle(parent));
      const baseline = (rect.top + rect.bottom + (ink.fontBoundingBoxAscent - ink.fontBoundingBoxDescent) * scale) / 2;
      const painted = { left: rect.left, right: rect.right, top: baseline - ink.actualBoundingBoxAscent * scale, bottom: baseline + ink.actualBoundingBoxDescent * scale };
      const { left, top, right, bottom } = reading.box;
      const seen = Math.min(painted.right, right) - Math.max(painted.left, left) > 1 && Math.min(painted.bottom, bottom) - Math.max(painted.top, top) > 1;
      const cut = painted.left < left - 1 || painted.right > right + 1 || painted.top < top - 1 || painted.bottom > bottom + 1;
      return seen ? [{ text, cut, inButton: Boolean(parent.closest('.vane-button')) }] : [];
    });
    // Buttons in view, with the outline the drawing puts on them, and whether its edge cuts through them
    reading.buttons = [...subject.querySelectorAll('.vane-button')].flatMap((el) => {
      const b = el.getBoundingClientRect();
      const same = (o) => ['left', 'top', 'right', 'bottom'].every((side) => Math.abs(o[side] - b[side]) < 1);
      const line = Math.max(0, ...shapesOf(figure).filter((shape) => same(box(shape))).map((shape) => px(getComputedStyle(shape).strokeWidth) / 2));
      const { left, top, right, bottom } = reading.box;
      const seen = Math.min(b.right + line, right) - Math.max(b.left - line, left) > 0.5 && Math.min(b.bottom + line, bottom) - Math.max(b.top - line, top) > 0.5;
      const cut = left - b.left + line > 0.5 || b.right + line - right > 0.5 || top - b.top + line > 0.5 || b.bottom + line - bottom > 0.5;
      return seen ? [{ text: text(el), cut }] : [];
    });
    reading.sizes = [...new Set([...subject.querySelectorAll('[data-size]')].map((el) => el.getAttribute('data-size')))];
    reading.labels = [...figure.querySelectorAll('[data-blueprint-label]')].filter(shown).map((el) => {
      const [what, ofSelector, toSelector] = ['data-measure', 'data-of', 'data-to'].map((name) => el.getAttribute(name));
      const of = find(ofSelector);
      const to = find(toSelector);
      const label = { word: el.getAttribute('data-blueprint-label'), measure: what, measured: null, problem: null, part: null, ...painted(el, figure) };
      if (label.value === null && what === null) return label; // a label with no number only names something
      if (!MEASURES.test(what ?? '')) label.problem = `its data-measure "${what}" is nothing this audit can measure`;
      else if (!of) label.problem = `its data-of "${ofSelector}" is nothing in the component`;
      else if (what === 'gap' && !to) label.problem = `its data-to "${toSelector}" is nothing in the component`;
      else {
        label.measured = measure(what, of, to);
        label.part = box(of);
        label.size = of.getAttribute('data-size');
        label.byExample = (what === 'width' || what === 'height') && setByExample(subject, of, what);
        if (label.measured !== null) label.off = offOf(what, of, to, label.measured);
        if (what === 'radius') Object.assign(label, { corners: hatchedCorners(of, label.measured), circle: circleOf(of, label.measured, label.box) });
        if (of instanceof SVGSVGElement) {
          // The picture in an svg keeps its shape: its box may be larger than what is drawn
          const { width, height } = of.viewBox.baseVal;
          const fit = width && height ? Math.min(label.part.width / width, label.part.height / height) / scale : 0;
          label.drawing = [width * fit, height * fit];
        }
      }
      return label;
    });
    reading.ticks = [...figure.querySelectorAll('[data-blueprint-tick]')].filter(shown).map((el) => ({ word: 'ruler', ...painted(el, figure) }));
    return reading;
  });
}

/**
 * What is wrong with one drawing, from the facts readBlueprints returns.
 * @param {any} r a reading
 * @param {{ width?: number, whole?: boolean, large?: boolean }} [options] `width`: the screen's.
 *   `whole`: the drawing shows the component as a whole (every drawing but the landing's close-ups).
 *   `large`: the reader's text is larger than usual, and the component with it
 * @returns {string[]}
 */
export function blueprintIssues(r, { width = 0, whole = true, large = false } = {}) {
  const issues = [];
  const say = (issue) => issues.push(`blueprint ${r.name}: ${issue}`);
  const within = (a, b, slack) => a.left >= b.left - slack && a.right <= b.right + slack && a.top >= b.top - slack && a.bottom <= b.bottom + slack;
  /** The room between two boxes; less than 0 where one lies on the other */
  const between = (a, b) => Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom);
  const cover = (a, b) => between(a, b) < -0.5;
  const close = (a, b) => between(a, b) < APART - 0.1;
  const round = (n) => Math.round(n * 100) / 100;
  const still = r.name !== 'zoom';

  if (r.tag !== 'figure') say(`it is a <${r.tag}>, not a <figure>`);
  if (r.subjects !== 1) {
    say(`${r.subjects} elements with data-blueprint-subject, not the one enlarged component`);
    return issues;
  }
  if (!r.component?.shown) {
    say('it shows no VaneUI component');
    return issues;
  }
  if (!r.lines) say('it has no lines');
  if (still && !r.place) say('it is not between the page title and the content');
  if (r.exposed) say('the component in it is not a picture: a screen reader reads it (inert or aria-hidden)');
  if (r.focusable.length) say(`the component in it takes focus: ${r.focusable.join(', ')}`);
  if (whole && !within(r.component.box, r.box, 1)) say('the component runs out of the drawing');
  if (whole && !large && width >= 1280 && !(r.scale > 1)) say(`the component is not enlarged (${round(r.scale)} times its size)`);
  if (r.name === 'sizes' && !large && width >= 375 && r.scale < 0.995) say(`the Buttons are drawn at ${round(r.scale)} times their size, smaller than they are`);
  for (const cut of r.cuts) say(`the component is not whole: ${cut}`);
  if (whole && r.map && cover(r.component.box, r.map)) say('its small map covers the component');
  else if (whole && r.map && close(r.component.box, r.map)) say(`its small map is ${round(between(r.component.box, r.map))}px from the component, closer than ${APART}px`);
  if (whole && r.caption?.box && cover(r.component.box, r.caption.box)) say('its caption covers the component');
  if (!still && !(r.map && within(r.map, r.box, 1))) say('its small map does not show in the drawing');

  const component = DRAWN_COMPONENT[r.name] ?? r.page;
  const caption = r.caption?.text ?? '';
  if (!r.caption) say('it has no <figcaption>');
  else {
    if (!r.caption.read) say('its caption is hidden from screen readers');
    if (component && !caption.includes(component)) say(`its caption does not name the component, ${component}: "${caption.slice(0, 80)}"`);
    if (!r.sizes.some((size) => new RegExp(`\\b${size}\\b`).test(caption))) say(`its caption does not name the size (${r.sizes.join(', ')}): "${caption.slice(0, 80)}"`);
    issues.push(...enlargementIssues(caption, r.scale, still).map((issue) => `blueprint ${r.name}: ${issue}`));
    const said = caption.split(/[,.;:]\s+/).map((part) => part.replace(/\.$/, '')).filter((part) => /^\D+ [\d.]+px$/.test(part));
    for (const twice of new Set(said.filter((part, i) => said.indexOf(part) !== i))) say(`its caption says "${twice}" twice`);
  }

  const numbered = r.labels.filter((label) => label.value !== null);
  if (r.labels.length > MAX_LABELS) say(`${r.labels.length} labels, more than ${MAX_LABELS}`);
  if (!numbered.length) say('no label shows a size');

  for (const label of [...r.labels, ...r.ticks]) {
    const id = `the ${label.word === 'ruler' ? `ruler's ${label.value}` : `label "${label.word}"`}`;
    if (!within(label.box, r.box, 0.5)) say(`${id} runs out of the drawing`);
    if (label.font < MIN_LABEL_FONT - 0.05) say(`${id} is ${round(label.font)}px text, under ${MIN_LABEL_FONT}px`);
    if (label.contrast < 4.5) say(`${id} has a contrast of ${round(label.contrast)}:1`);
    if (label.opacity < 0.99) say(`${id} is see-through (opacity ${round(label.opacity)})`);
    if (!label.silent) say(`${id} is read out next to the caption, which has the same sizes (aria-hidden)`);
    if (r.map && cover(label.box, r.map)) say(`${id} covers the small map`);
    if (r.caption?.box && cover(label.box, r.caption.box)) say(`${id} covers the caption`);
    else if (r.caption?.box && close(label.box, r.caption.box)) say(`${id} is ${round(between(label.box, r.caption.box))}px from the caption, closer than ${APART}px`);
  }
  const placed = [...r.labels, ...r.ticks];
  placed.forEach((a, i) => placed.slice(i + 1).forEach((b) => {
    if (cover(a.box, b.box)) say(`the labels "${a.text}" and "${b.text}" cover each other`);
  }));

  for (const label of r.labels) {
    const id = `the label "${label.word}"`;
    if (!/^[A-Z][a-z]*( [a-z]+)*$/.test(label.word) && !(r.name === 'sizes' && SIZE_NAMES.includes(label.word))) say(`${id} is not plain words`);
    // What the reader sees is the number and the word, or a shorter form of it on a phone
    const number = label.value === null ? '' : label.value;
    const rest = (number ? label.text.replace(new RegExp(`(?<![\\d.])${number.replaceAll('.', '\\.')}(?![\\d.]*\\d)`), '') : label.text).trim();
    if (number && rest === label.text) say(`${id} shows "${label.text}", not its number ${number}`);
    else if (!rest || !label.word.toLowerCase().includes(rest.toLowerCase())) say(`${id} shows "${label.text}": the word, or a shorter form of it, and the number without a unit`);
    if (label.problem) say(`${id}: ${label.problem}`);
    if (label.value === null || label.problem) continue;
    const value = Number(label.value);
    if (r.name === 'sizes' && SIZE_NAMES.includes(label.word)) {
      if (label.measure !== 'height' || label.size !== label.word) say(`${id} measures the ${label.measure} of a Button ${label.size}`);
    } else if (!Object.hasOwn(WORD_MEASURES, label.word)) say(`${id}: no measure is known for the word (WORD_MEASURES in scripts/audit-site.mjs)`);
    else if (!WORD_MEASURES[label.word].test(label.measure)) say(`${id} measures ${label.measure}`);
    if (label.measured === null || !Number.isFinite(value) || Math.abs(value - label.measured) > ROUNDING) {
      say(`${id} says ${label.value}, the component measures ${label.measured === null ? 'nothing' : round(label.measured)}`);
    } else if (still && !large && width >= 1280 && value % 0.5) {
      // At another text size, or on a phone, a font may well come out at a fraction
      say(`${id} says ${label.value}, not a whole or a half number: leave it out, or draw the component at a size that gives one`);
    }
    const drawing = label.drawing ?? [label.part.width / r.scale, label.part.height / r.scale];
    if (label.word === 'Icon' && drawing.some((side) => Math.abs(side - value) > ROUNDING)) say(`${id} says ${label.value}, the icon is drawn ${drawing.map(round).join(' by ')}`);
    if (label.byExample) say(`${id} is a size the example sets, not one of the component`);
    if (r.lines && label.off > LINE_SLACK) say(`no line lies along what ${id} measures${Number.isFinite(label.off) ? `: the nearest is ${round(label.off)}px off` : ''}`);
    const corner = label.corners?.findIndex((at) => at.circle && at.hatched) ?? -1;
    if (corner >= 0 && label.corners.some((at) => !at.hatched)) say(`the circle of ${id} lies on the hatching, and another corner is free of it`);
    if (label.circle) {
      const { radius, dashed, filled, led } = label.circle;
      const circle = `the circle of ${id} is ${round(radius)}px in radius and`;
      // A radius of 10px may come out a hair off: at the limit both are fine
      if (radius < PLAIN_CIRCLE - 0.1 && dashed) say(`${circle} dashed: under ${PLAIN_CIRCLE}px it is one plain line`);
      if (radius < PLAIN_CIRCLE - 0.1 && filled) say(`${circle} has a cross or a radius drawn in it: under ${PLAIN_CIRCLE}px it is empty`);
      if (radius > PLAIN_CIRCLE + 0.1 && !(dashed && filled)) say(`${circle} not dashed with a cross in it: it looks like a line of the component`);
      // On the landing the label stands on the line that measures the radius
      if (still && !led) say(`no line leads from ${id} to its circle`);
    }
    if (whole ? !within(label.part, r.box, 1) : !cover(label.part, r.box)) say(`what ${id} measures is out of the drawing`);
    if (r.caption && !new RegExp(`${label.word} ${label.value.replaceAll('.', '\\.')}px(?![\\w.]*\\d)`).test(caption)) {
      say(`its caption does not say "${label.word} ${label.value}px"`);
    }
  }

  if (r.name === 'sizes') issues.push(...rulerIssues(r, large).map((issue) => `blueprint ${r.name}: ${issue}`));
  return issues;
}

/** The enlargement a caption gives: the one the drawing has, and "at its real size" for none */
function enlargementIssues(caption, scale, still) {
  const issues = [];
  const said = [...caption.matchAll(/(?<![\d.])(\d+(?:\.\d+)?)\s*(?:×|x\b|times\b)/g)];
  const plain = Math.abs(scale - 1) < 0.05;
  for (const [words, times] of said) {
    if (Number(times) === 1) issues.push(`its caption says "${words}" for no enlargement`);
    else if (Math.abs(Number(times) - scale) > 0.06) issues.push(`its caption says "${words}", the component is drawn at ${Math.round(scale * 100) / 100} times its size`);
  }
  if (still && /\breal size\b/.test(caption) !== plain) issues.push(plain ? 'its caption does not say that the component is drawn at its real size' : `its caption says "real size", the component is drawn at ${Math.round(scale * 100) / 100} times its size`);
  return [...new Set(issues)];
}

/** The size ladder: the five sizes in order on one base line, next to a ruler that starts there */
function rulerIssues(r, large) {
  const steps = r.labels.filter((label) => label.part);
  const words = steps.map((label) => label.word);
  if (words.join() !== SIZE_NAMES.join()) return [`it shows the sizes ${words.join(', ') || 'none'}, not ${SIZE_NAMES.join(', ')}`];
  const issues = [];
  const middle = (box) => (box.top + box.bottom) / 2;
  const base = steps[0].part.bottom;
  if (steps.some((step) => Math.abs(step.part.bottom - base) > 1)) issues.push('the sizes do not stand on one base line');
  if (steps.some((step, i) => i && step.part.left < steps[i - 1].part.right)) issues.push('the sizes do not stand side by side');
  for (const number of large ? ['0'] : ['0', '48']) if (!r.ticks.some((tick) => tick.value === number && tick.text === number)) issues.push(`the ruler has no ${number}`);
  for (const tick of r.ticks) {
    const off = middle(tick.box) - (base - Number(tick.value) * r.scale);
    if (!(Math.abs(off) <= 2)) issues.push(`the ruler's ${tick.value} is ${Math.round(Math.abs(off))}px off`);
  }
  return issues;
}

/**
 * What is wrong with a drawing before any script ran: the component must already show in its box, and
 * the box must have the height it keeps, or everything under it jumps.
 * @param {any} plain the reading without JavaScript
 * @param {any} drawn the reading with its lines, at the same screen width
 */
export function unscriptedIssues(plain, drawn) {
  const issues = [];
  const say = (issue) => issues.push(`blueprint ${plain.name}: without JavaScript ${issue}`);
  if (plain.drawn) say('it says it is drawn');
  if (Math.abs(plain.box.height - drawn.box.height) > 1) say(`the drawing is ${Math.round(plain.box.height)}px tall and with it ${Math.round(drawn.box.height)}px, so the page jumps`);
  return [...issues, ...aloneIssues(plain).map((issue) => `blueprint ${plain.name}: without JavaScript ${issue}`)];
}

/**
 * A drawing that is only its component: shown at its own size in the middle of the paper.
 * @param {any} r a reading
 * @returns {string[]}
 */
export function aloneIssues(r) {
  const c = r.component?.box;
  if (!r.component?.shown || c.left < r.box.left - 1 || c.right > r.box.right + 1 || c.top < r.box.top - 1 || c.bottom > r.box.bottom + 1) return ['the component does not show in its box'];
  if (Math.abs(r.scale - 1) > 0.01) return [`the component is ${Math.round(r.scale * 100) / 100} times its size`];
  const off = [c.left + c.right - r.box.left - r.box.right, c.top + c.bottom - r.box.top - r.box.bottom].map((twice) => Math.round(Math.abs(twice / 2)));
  return Math.max(...off) > MIDDLE ? [`the component is ${off[0]}px across and ${off[1]}px down from the middle of its box`] : [];
}

/**
 * Reads the page's drawings until nothing is wrong with them twice in a row, or they had their time:
 * lines come after hydration, fonts and a resize, and a label fades in.
 * @returns {Promise<{ readings: any[], issues: string[] }>}
 */
async function settledBlueprints(page, options, { drawTimeout = DRAW_TIMEOUT, redrawTimeout = REDRAW_TIMEOUT } = {}) {
  const started = Date.now();
  for (let clean = 0; ;) {
    const readings = await page.evaluate(readBlueprints);
    const waiting = readings.filter((r) => !r.drawn);
    const issues = readings.flatMap((r) => (r.drawn ? blueprintIssues(r, options) : [`blueprint ${r.name}: its lines are never drawn (no data-drawn)`]));
    clean = issues.length ? 0 : clean + 1;
    if (clean === 2 || Date.now() - started > (waiting.length ? drawTimeout : redrawTimeout)) return { readings, issues };
    await page.waitForTimeout(100);
  }
}

/** What one stop of the landing's drawing must show, or must not */
function stopIssues(reading, stop) {
  if (stop === ZOOM_STOPS[0]) {
    // two sizes no other stop has, and none that only comes from the width of this card
    const words = reading.labels.filter((label) => label.value !== null).map((label) => label.word).toSorted();
    return words.join() === 'Gap,Title' ? [] : [`at ${stop} it shows ${words.join(', ') || 'no size'}, not Title and Gap`];
  }
  const cutTexts = (texts) => texts.filter((line) => line.cut).map((line) => `at ${stop} its edge cuts through the text "${line.text.slice(0, 30)}"`);
  if (stop === 'Corner') return cutTexts(reading.texts);
  if (stop !== 'Button') return [];
  return [
    // The buttons alone: a line of the card's text over them, whole or in part, is only in the way
    ...reading.texts.filter((line) => !line.inButton).map((line) => `at ${stop} a line of the text "${line.text.slice(0, 30)}" above the buttons is in view`),
    // A phone has room for one of the two: the other is out of view, not a piece of it at the edge
    ...reading.buttons.filter((button) => button.cut).map((button) => `at ${stop} only a part of the button "${button.text}" is in view`),
    ...cutTexts(reading.texts.filter((line) => line.inButton)),
  ];
}

/** Whether a drawing shows the sizes the text of its page gives (PAGE_SAYS) */
async function claimIssues(page, reading) {
  const issues = [];
  for (const { word, says, needed } of PAGE_SAYS[reading.name] ?? []) {
    const said = await page.evaluate((says) => {
      for (const p of document.querySelectorAll('main p:not([data-blueprint] *)')) {
        const found = new RegExp(says).exec(p.textContent);
        if (found) return found[0].includes('%') ? parseFloat(getComputedStyle(p).fontSize) * Number(found[1]) / 100 : Number(found[1]);
      }
      return null;
    }, says);
    if (said === null) continue;
    const label = reading.labels.find((label) => label.word === word);
    if (label ? Number(label.value) !== said : needed) issues.push(`blueprint ${reading.name}: ${label ? `the label "${word}" says ${label.value}` : `it has no label "${word}"`}, the page says ${said}px`);
  }
  return issues;
}

/**
 * Checks the drawings of the open page at its current width: on a page that has none nothing, unless
 * one is `expected`. The landing's drawing is checked at each of its stops, which reduced motion
 * makes it jump to; its box keeps its height at all of them. Its reading then has `shows`, the sizes
 * its stops show together.
 * @param {import('playwright').Page} page
 * @param {{ expected?: string, width?: number, large?: boolean, drawTimeout?: number, redrawTimeout?: number }} [options]
 * @returns {Promise<{ readings: any[], issues: string[] }>}
 */
export async function auditBlueprints(page, { expected, width = 0, large = false, ...timeouts } = {}) {
  const names = await page.evaluate(() => [...document.querySelectorAll('[data-blueprint]')].map((el) => el.getAttribute('data-blueprint')));
  const issues = [];
  if (expected && names.filter((name) => name === expected).length !== 1) issues.push(`blueprint ${expected}: ${names.length ? `the page draws ${names.join(', ')}` : 'the page has no drawing'}`);
  if (!names.length) return { readings: [], issues };

  // A drawing may wait until it is on the screen
  await page.evaluate(() => document.querySelector('[data-blueprint]').scrollIntoView({ block: 'center', behavior: 'instant' }));
  // the zoom may still stand at a close-up from the width before; each of its stops comes next
  const { readings, issues: found } = await settledBlueprints(page, { whole: !names.includes('zoom'), width, large }, timeouts);
  issues.push(...found);
  if (width >= 1280 && !large) for (const reading of readings) issues.push(...await claimIssues(page, reading));
  const zoom = readings.find((r) => r.name === 'zoom');
  if (zoom) {
    const controls = page.locator('[data-blueprint-controls]');
    const scales = new Map();
    zoom.shows = [];
    for (const stop of ZOOM_STOPS) {
      const button = controls.getByRole('button', { name: stop, exact: true });
      if ((await button.count()) !== 1) {
        issues.push(`blueprint zoom: no button "${stop}" under the drawing`);
        continue;
      }
      await untilHydrated(button);
      await button.click();
      await page.waitForFunction((stop) => [...document.querySelectorAll('[data-blueprint-controls] button')]
        .some((el) => (el.getAttribute('aria-label') ?? el.textContent).trim() === stop && /true|step/.test(`${el.getAttribute('aria-current')} ${el.getAttribute('aria-pressed')}`)), stop, { timeout: 2_000 }).catch(() => {});
      const at = await settledBlueprints(page, { whole: stop === ZOOM_STOPS[0], width, large }, timeouts);
      issues.push(...at.issues.filter((issue) => !issues.includes(issue)).map((issue) => `${issue} (at ${stop})`));
      const reading = at.readings.find((r) => r.name === 'zoom');
      const { box: { height }, scale } = reading;
      issues.push(...stopIssues(reading, stop).map((issue) => `blueprint zoom: ${issue}`));
      scales.set(stop, scale);
      zoom.shows.push(...reading.labels.filter((label) => label.value !== null).map((label) => `"${label.word}" (${label.measure})`));
      if (Math.abs(height - zoom.box.height) > 1) issues.push(`blueprint zoom: the drawing is ${Math.round(height)}px tall at ${stop}, ${Math.round(zoom.box.height)}px before`);
    }
    // On a phone the whole card already fills the drawing: the last stop must still come clearly closer
    const closer = scales.get('Button') / scales.get(ZOOM_STOPS[0]);
    if (width < PHONE && !large && closer < 2) issues.push(`blueprint zoom: at Button the card is only ${Math.round(closer * 100) / 100} times as large as at ${ZOOM_STOPS[0]}`);
  }
  await page.evaluate(() => { document.activeElement?.blur(); scrollTo({ top: 0, behavior: 'instant' }); });
  return { readings, issues: [...new Set(issues)] };
}

/**
 * Runs in the page while it is shown as print: a printer lays the page out for its paper after the last
 * script ran, so each drawing is made narrower and read before any script can answer.
 */
function readPrinted() {
  const visible = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && el.getBoundingClientRect().width > 1;
  return [...document.querySelectorAll('[data-blueprint]')].map((figure) => {
    const [style, width] = [figure.getAttribute('style'), figure.offsetWidth];
    figure.style.setProperty('width', `${Math.max(420, Math.round(width * 0.7))}px`, 'important');
    const subject = figure.querySelector('[data-blueprint-subject]');
    const component = [...(subject?.querySelectorAll('*') ?? [])].find((el) => [...el.classList].some((c) => c.startsWith('vane-')));
    const probe = document.createElement('div');
    probe.style.cssText = 'all: initial; position: absolute; left: 0; top: 0; width: 100px; height: 0;';
    subject?.append(probe);
    const box = (el) => el && (({ left, top, right, bottom }) => ({ left, top, right, bottom }))(el.getBoundingClientRect());
    let kept = false;
    for (let p = figure; p; p = p.parentElement) kept ||= /^avoid/.test(getComputedStyle(p).breakInside);
    const caption = document.createTreeWalker(figure.querySelector('figcaption') ?? probe, NodeFilter.SHOW_TEXT);
    let words = '';
    while (caption.nextNode()) if (visible(caption.currentNode.parentElement) && caption.currentNode.parentElement.offsetHeight > 2) words += ` ${caption.currentNode.data}`;
    const reading = {
      name: figure.getAttribute('data-blueprint'),
      box: box(figure),
      scale: probe.getBoundingClientRect().width / 100,
      component: component ? { box: box(component), shown: visible(component) } : null,
      kept,
      caption: words.replace(/\s+/g, ' ').trim(),
      extras: {
        lines: [...figure.querySelectorAll('svg :is(path, line, polyline, polygon, rect, circle, ellipse)')].filter((el) => !el.closest('[data-blueprint-subject], [data-blueprint-map], defs') && visible(el)).length,
        labels: [...figure.querySelectorAll('[data-blueprint-label], [data-blueprint-tick]')].filter(visible).length,
        'small map': [...figure.querySelectorAll('[data-blueprint-map]')].filter(visible).length,
      },
    };
    probe.remove();
    if (style === null) figure.removeAttribute('style');
    else figure.setAttribute('style', style);
    return reading;
  });
}

/**
 * Prints the open page, on paper narrower than the window its lines were drawn for: each drawing is the
 * component alone, at its own size in the middle, and is not broken across two pages.
 * @param {import('playwright').Page} page
 * @returns {Promise<string[]>}
 */
export async function auditPrinted(page) {
  await page.emulateMedia({ media: 'print' });
  const readings = await page.evaluate(readPrinted);
  await page.emulateMedia({ media: 'screen' });
  return readings.flatMap((r) => {
    const issues = aloneIssues(r);
    for (const [what, count] of Object.entries(r.extras)) if (count) issues.push(`the ${what} still show${what.endsWith('s') ? '' : 's'}`);
    if (/\d\s*(×|x\b|times)/.test(r.caption)) issues.push(`its caption still gives the enlargement: "${r.caption}"`);
    if (!r.kept) issues.push('it can break across two pages (break-inside)');
    return issues.map((issue) => `blueprint ${r.name}: in print ${issue}`);
  });
}

/**
 * The text size of a reader who set their browser to a larger one, in place of 16px, and the screens the
 * drawings are checked on with it. The labels of the landing's drawing stand beside the card, where the
 * room runs out at some sizes only: a tablet with a slightly larger text, a laptop with twice the size.
 */
const LARGE_TEXTS = [{ text: 24, widths: [1280, 375] }];
const ZOOM_LARGE_TEXTS = [...LARGE_TEXTS, { text: 20, widths: [768] }, { text: 32, widths: [1280] }];

/**
 * Opens a page in a browser whose own font size is larger, as a reader sets it in the browser's settings
 * (rem and em follow it, a zoom or a style on the page is not the same), and checks its drawings there.
 * The labels must be larger than at the usual size, and the landing's drawing must still show each size
 * somewhere: for want of room it may leave out a name, not a size.
 * @param {Map<number, any[]>} drawnByWidth the drawings at the usual text size, by the screen's width
 */
export async function auditLargeText(browser, url, drawnByWidth, timeouts = {}) {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  const session = await context.newCDPSession(page);
  const issues = [];
  const smallest = (reading) => Math.min(...[...reading.labels, ...reading.ticks].map((label) => label.font));
  const zooms = [...drawnByWidth.values()].flat().some((reading) => reading.name === 'zoom');
  for (const { text, widths } of zooms ? ZOOM_LARGE_TEXTS : LARGE_TEXTS) {
    await session.send('Page.setFontSizes', { fontSizes: { standard: text } });
    for (const [i, width] of widths.filter((width) => drawnByWidth.has(width)).entries()) {
      const say = (issue) => issues.push(`${width}px: with ${text}px text ${issue}`);
      await page.setViewportSize({ width, height: 900 });
      if (i === 0) await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
      else await page.waitForTimeout(150);
      const { readings, issues: found } = await auditBlueprints(page, { width, large: true, ...timeouts });
      found.forEach(say);
      for (const usual of drawnByWidth.get(width)) {
        const large = readings.find((r) => r.name === usual.name);
        const [before, now] = [usual, large].map((r) => (r?.labels?.length ? smallest(r) : null));
        if (before !== null && now !== null && now < before + 1) say(`blueprint ${usual.name}: its labels stay at ${Math.round(now * 10) / 10}px`);
        for (const size of new Set(usual.shows ?? [])) if (large?.shows && !large.shows.includes(size)) say(`blueprint ${usual.name}: it no longer shows the size ${size}`);
      }
    }
  }
  await context.close();
  return issues;
}

/**
 * Checks the drawings in a browser that does not know the `scripting` media feature, which came to
 * Chrome and Edge 120 and Safari 17: every query for it is unknown there, so false.
 */
export async function auditUnknownScripting(browser, url, { width = 1280, ...timeouts } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  await context.route('**/*', async (route) => {
    if (!['stylesheet', 'document'].includes(route.request().resourceType())) return route.fallback();
    const response = await route.fetch();
    return route.fulfill({ response, body: (await response.text()).replace(/\(\s*scripting\b/g, '(x-scripting') });
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
  const { issues } = await auditBlueprints(page, { width, ...timeouts });
  await context.close();
  return issues.map((issue) => `${width}px: in a browser without the scripting media feature ${issue}`);
}

/** A component may wait this long for a script that does not come */
const LOST_SCRIPT_TIMEOUT = 5_000;

/** Opens a page whose scripts never load: the component shows after all, in the middle at its own size */
export async function auditLostScripts(browser, url, { width = 1280 } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  await context.route('**/*', (route) => (route.request().resourceType() === 'script' ? route.abort() : route.fallback()));
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  const started = Date.now();
  let issues;
  do {
    await page.waitForTimeout(200);
    issues = (await page.evaluate(readBlueprints)).flatMap((r) => aloneIssues(r).map((issue) => `blueprint ${r.name}: ${issue}`));
  } while (issues.length && Date.now() - started < LOST_SCRIPT_TIMEOUT);
  await context.close();
  return issues.map((issue) => `${width}px: when the page's scripts do not load ${issue}`);
}

/**
 * Components a docs page loads only when it shows them: nothing in the header, the sidebar, the search
 * or the Markdown renderer uses them, and no other component of the library is built from them. On a
 * page that shows none of them, one that is loaded comes from another page's drawing.
 */
const ONLY_SHOWN = ['Accordion', 'Alert', 'Avatar', 'Blockquote', 'Breadcrumb', 'Chip', 'Progress', 'SegmentedControl'];

/**
 * What a docs page downloads. The library names each component in its code (`displayName`), and the code
 * that draws a label holds the name of its attribute, whatever file the build puts them in: so this
 * finds the components and the drawing code in the scripts the browser loaded, without the size or the
 * name of any file. What Next.js loads ahead for the links of the page is left out.
 */
export async function auditDownloads(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  await context.route(/[?&]_rsc=/, (route) => route.abort());
  const page = await context.newPage();
  const scripts = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script' && response.ok()) scripts.push(response.text().catch(() => ''));
  });
  await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
  const drawing = await page.locator('[data-blueprint]').count() > 0;
  if (drawing) await page.waitForSelector('[data-blueprint][data-drawn]', { timeout: DRAW_TIMEOUT }).catch(() => {});
  const shown = await page.evaluate((names) => names.filter((name) => document.querySelector(`.vane-${name.replace(/(?<!^)[A-Z]/g, '-$&').toLowerCase()}`)), ONLY_SHOWN);
  const code = (await Promise.all(scripts)).join('\n');
  await context.close();
  const loaded = ONLY_SHOWN.filter((name) => new RegExp(`displayName\\s*=\\s*["'\`]${name}["'\`]`).test(code));
  const issues = [];
  const draws = code.includes('data-blueprint-label');
  if (draws && !drawing) issues.push('it has no drawing and downloads the drawing code');
  if (loaded.some((name) => !shown.includes(name))) issues.push(`it downloads components it does not show: ${loaded.filter((name) => !shown.includes(name)).join(', ')}`);
  // So this check does not go blind when a component or the drawing code is named another way
  if (!draws && drawing) issues.push('its drawing code is not found in what it downloads (data-blueprint-label): this check no longer sees it');
  if (shown.some((name) => !loaded.includes(name))) issues.push(`${shown.filter((name) => !loaded.includes(name)).join(', ')} is not found in what it downloads (displayName): this check no longer sees it`);
  return issues.map((issue) => `downloads: ${issue}`);
}

/** Pages of different shapes for the two checks of a browser that lacks something: they share one stylesheet and one script */
const SCRIPTING_SAMPLE = ['/', '/docs/foundations/spacing-and-layout', '/docs/basic-components/button', '/docs/basic-components/code', '/docs/layout-components/card'];
/** A guide and a component page without a drawing, and two pages with one */
const DOWNLOAD_SAMPLE = ['/docs/getting-started/installation', '/docs/basic-components/mark', '/docs/basic-components/button', '/docs/layout-components/accordion'];
/** Under this width a screen is a phone's */
const PHONE = 768;

/** Opens a page without JavaScript and compares its drawings with the drawn ones, at each width */
export async function auditUnscripted(browser, url, drawnByWidth) {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const issues = [];
  await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
  for (const [width, drawn] of drawnByWidth) {
    await page.setViewportSize({ width, height: 900 });
    // Timed here: no timer or frame callback runs in a page without JavaScript
    await page.waitForTimeout(150);
    const plain = await page.evaluate(readBlueprints);
    for (const reading of drawn) {
      const same = plain.find((r) => r.name === reading.name);
      if (same) issues.push(...unscriptedIssues(same, reading).map((issue) => `${width}px: ${issue}`));
      else issues.push(`${width}px: blueprint ${reading.name}: without JavaScript the page has no drawing`);
    }
  }
  await context.close();
  return issues;
}

/* ---------- the visual token reference ---------- */

/**
 * @vaneui/ui/tokens.json, read here: a chip, a printed hex and a contrast are checked against the
 * library's own file, never against what the page prints
 */
export const REFERENCE_TOKENS = JSON.parse(fs.readFileSync(createRequire(import.meta.url).resolve('@vaneui/ui/tokens.json'), 'utf8'));

/** The blocks a `reference` fence can place, by name */
export const REFERENCE_BLOCKS = [
  'color-palette', 'color-roles', 'color-appearances', 'color-chart', 'color-other', 'type-specimen',
  'spacing-scale', 'radius-scale', 'control-heights', 'shadow-scale', 'motion-tokens', 'z-layers', 'breakpoints', 'all-tokens',
];
const APPEARANCE_NAMES = ['primary', 'secondary', 'tertiary', 'accent', 'success', 'danger', 'warning', 'info'];
/** The ten tokens of an appearance, as the palette and its table show them */
export const appearanceTokens = (a) => [
  `text-${a}`, `bg-${a}`, `bg-hover-${a}`, `bg-active-${a}`, `bg-filled-${a}`, `bg-filled-hover-${a}`,
  `bg-filled-active-${a}`, `text-filled-${a}`, `border-${a}`, `focus-${a}`,
].map((name) => `--color-${name}`);
const ROLE_NAMES = ['surface', 'surface-raised', 'surface-overlay', 'ink', 'ink-secondary', 'ink-tertiary', 'ink-placeholder', 'line', 'line-strong', 'selected', 'on-selected'];

/** The node at a dotted tokens.json path (`light.color.bg-primary`, `palette.neutral.950`), or undefined */
export function tokenNode(path, tokens = REFERENCE_TOKENS) {
  return String(path).split('.').reduce((node, key) => (node && typeof node === 'object' ? node[key] : undefined), tokens);
}

/**
 * A token's `$value` with its aliases followed, across the whole file (`{dark.color.bg-raised}`,
 * `{palette.neutral.950}`, `{transition.timing}`); undefined for a path that is no token or an
 * alias that leads nowhere
 */
export function resolvedValue(path, tokens = REFERENCE_TOKENS, depth = 0) {
  const node = tokenNode(path, tokens);
  if (!node || typeof node !== 'object' || !('$value' in node) || depth > 10) return undefined;
  const value = node.$value;
  const alias = typeof value === 'string' ? /^\{([^{}]+)\}$/.exec(value) : null;
  return alias ? resolvedValue(alias[1], tokens, depth + 1) : value;
}

/**
 * A token's color in a scheme, aliases followed (across schemes and into the neutral ramp):
 * `{ hex, alpha }`, or null when the scheme leaves it out
 */
export function tokenColor(scheme, token, tokens = REFERENCE_TOKENS) {
  const value = resolvedValue(`${scheme}.color.${token.replace(/^--color-/, '')}`, tokens);
  if (!value || typeof value !== 'object' || typeof value.hex !== 'string') return null;
  return { hex: value.hex.toLowerCase(), alpha: value.alpha ?? 1 };
}

/** A dimension in px, rem resolved at 16px; null for anything else */
export function lengthPx(value) {
  if (!value || typeof value !== 'object' || typeof value.value !== 'number') return null;
  if (value.unit === 'px') return value.value;
  if (value.unit === 'rem' || value.unit === 'em') return value.value * 16;
  return null;
}

/** A duration in ms; null for anything else */
export function durationMs(value) {
  if (!value || typeof value !== 'object' || typeof value.value !== 'number') return null;
  if (value.unit === 'ms') return value.value;
  if (value.unit === 's') return value.value * 1000;
  return null;
}

/**
 * Every token of tokens.json: a node with a `$value`, wherever it sits, in the file's order. Each
 * with its path, its `$type` (its own or the nearest group's), its own `$description`, its CSS name
 * and its value with aliases followed.
 */
const leafCache = new WeakMap();
export function tokenLeaves(tokens = REFERENCE_TOKENS) {
  if (leafCache.has(tokens)) return leafCache.get(tokens);
  const out = [];
  const visit = (node, path, type) => {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return;
    const own = typeof node.$type === 'string' ? node.$type : type;
    if ('$value' in node) {
      out.push({
        path: path.join('.'),
        type: own ?? null,
        description: typeof node.$description === 'string' ? node.$description : null,
        css: cssNameOf(path.join('.'), node),
        value: resolvedValue(path.join('.'), tokens),
      });
      return;
    }
    for (const [key, child] of Object.entries(node)) if (!key.startsWith('$')) visit(child, [...path, key], own);
  };
  visit(tokens, [], undefined);
  leafCache.set(tokens, out);
  return out;
}

/**
 * The CSS custom property of a token: the one tokens.json names in `$extensions["com.vaneui"].css`,
 * else the name the stylesheet declares for a scheme color (`--color-*`), a scheme shadow
 * (`--shadow-*`), a transition (`--transition-*`) or a breakpoint (`--breakpoint-*`); null for a token
 * with no custom property of its own, which the reference names by its path
 */
export function cssNameOf(path, node = tokenNode(path)) {
  const named = node?.$extensions?.['com.vaneui']?.css;
  if (typeof named === 'string') return named;
  const m = /^(?:(?:light|dark)\.(color|shadow)|(transition|breakpoint))\.([\w-]+)$/.exec(path);
  return m ? `--${m[1] ?? m[2]}-${m[3]}` : null;
}

/**
 * The rows of the all-tokens block, by the name each is known by: a scheme color or shadow is one
 * row for its light and dark token, every other token a row of its own. A row is named by its CSS
 * name, or by its tokens.json path where it has none.
 * @returns {Map<string, string[]>} row name to the paths it shows
 */
export function allTokenRows(tokens = REFERENCE_TOKENS) {
  const rows = new Map();
  for (const leaf of tokenLeaves(tokens)) {
    const name = leaf.css ?? leaf.path;
    rows.set(name, [...(rows.get(name) ?? []), leaf.path]);
  }
  return rows;
}

/**
 * The groups of the all-tokens block, as tokens.json groups its tokens: colors (the neutral ramp
 * and each scheme pair), typography, spacing, radius, control heights, shadows (each scheme pair),
 * motion, z-index, breakpoints, and the rest
 */
export const TOKEN_GROUPS = ['color', 'typography', 'spacing', 'radius', 'height', 'shadow', 'motion', 'z-index', 'breakpoint', 'other'];
export function tokenGroupOf(path) {
  const [top, second] = path.split('.');
  if (top === 'palette' || ((top === 'light' || top === 'dark') && second === 'color')) return 'color';
  if ((top === 'light' || top === 'dark') && second === 'shadow') return 'shadow';
  return { typography: 'typography', spacing: 'spacing', radius: 'radius', controlHeight: 'height', transition: 'motion', zIndex: 'z-index', breakpoint: 'breakpoint' }[top] ?? 'other';
}
/** The row names of each group of the all-tokens block */
export function allTokenGroups(tokens = REFERENCE_TOKENS) {
  const groups = new Map(TOKEN_GROUPS.map((g) => [g, []]));
  for (const [name, paths] of allTokenRows(tokens)) groups.get(tokenGroupOf(paths[0])).push(name);
  return groups;
}

/**
 * The token a reference item names in `data-token`: a CSS name or a tokens.json path. A scheme
 * token (a color, a shadow) is read in `scheme`. Null for a name that is no token.
 */
export function namedToken(name, scheme = 'light', tokens = REFERENCE_TOKENS) {
  const leaves = tokenLeaves(tokens);
  const byPath = leaves.find((leaf) => leaf.path === name);
  if (byPath) return byPath;
  const named = leaves.filter((leaf) => leaf.css === name);
  return named.find((leaf) => leaf.path.startsWith(`${scheme}.`)) ?? named[0] ?? null;
}

const trimNumber = (n) => String(Math.round(n * 1000) / 1000);

/**
 * What a row of the all-tokens block must print for one token: strings that must appear in its
 * text (a hex, a family name) and numbers that must appear among its numbers (a px value, a
 * duration, the points of a curve, a shadow's offsets), each as the alternatives that count
 * @returns {{ strings: string[], numbers: Array<{ any: number[], slack: number }> }}
 */
export function expectedValue(leaf) {
  const strings = [];
  const numbers = [];
  const value = leaf.value;
  const num = (any, slack = 0.005) => numbers.push({ any: [].concat(any), slack });
  if (value === undefined) return { strings, numbers };
  if (leaf.type === 'color' || (value && typeof value === 'object' && typeof value.hex === 'string')) {
    strings.push(value.hex.toLowerCase());
    if ((value.alpha ?? 1) < 1) num([Math.round(value.alpha * 100), value.alpha]);
  } else if (leaf.type === 'shadow' && Array.isArray(value)) {
    for (const layer of value) {
      for (const key of ['offsetY', 'blur', 'spread']) num(lengthPx(layer[key]));
      num([Math.round((layer.color?.alpha ?? 1) * 100), layer.color?.alpha ?? 1]);
    }
  } else if (leaf.type === 'typography' && value && typeof value === 'object') {
    const size = lengthPx(value.fontSize);
    num(size);
    num(size * value.lineHeight, 0.06);
  } else if (leaf.type === 'cubicBezier' && Array.isArray(value)) {
    for (const point of value) num(point);
  } else if (leaf.type === 'fontFamily') {
    strings.push(String([].concat(value)[0]).toLowerCase());
  } else if (leaf.type === 'duration') {
    num(durationMs(value));
  } else if (value && typeof value === 'object' && 'unit' in value) {
    num(lengthPx(value) ?? value.value);
  } else if (typeof value === 'number') {
    num(value);
  } else if (typeof value === 'string') {
    strings.push(value.toLowerCase());
  }
  return { strings, numbers };
}

/** The numbers in a text: `-0.022`, `16`, `1.4286`, `.5` */
const numbersIn = (text) => [...text.matchAll(/-?\d*\.?\d+/g)].map((m) => Number(m[0]));

/** What a row's text leaves out of what it must print for a token: one line per missing value, empty when it prints all */
export function missingValues(text, leaf) {
  const lower = text.toLowerCase();
  const found = numbersIn(lower);
  const { strings, numbers } = expectedValue(leaf);
  const missing = strings.filter((s) => !lower.includes(s));
  for (const { any, slack } of numbers) {
    if (!any.some((want) => found.some((n) => Math.abs(n - want) <= slack))) missing.push(trimNumber(any[0]));
  }
  return missing;
}

/** The tokens each block must show, from tokens.json: the palette's eighty, the roles, the chart and the rest */
export function referenceGroups(tokens = REFERENCE_TOKENS) {
  const all = [...new Set(['light', 'dark'].flatMap((s) => Object.keys(tokens[s].color)))].filter((k) => !k.startsWith('$')).map((k) => `--color-${k}`);
  const palette = APPEARANCE_NAMES.flatMap(appearanceTokens);
  const roles = ROLE_NAMES.map((name) => `--color-${name}`);
  const chart = all.filter((t) => /^--color-chart-\d+$/.test(t));
  const other = all.filter((t) => !palette.includes(t) && !roles.includes(t) && !chart.includes(t));
  return { palette, roles, chart, other, appearances: Object.fromEntries(APPEARANCE_NAMES.map((a) => [a, appearanceTokens(a)])) };
}

/** The block names of the `reference` fences in a page's Markdown, in order */
export function referenceFences(markdown) {
  return [...markdown.matchAll(/^[ \t]*(`{3,}|~{3,})reference[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*\1/gm)].map((m) => m[2].trim());
}

/** The blocks a docs page's Markdown places (its includes expanded); none for any other path */
export function pageReferenceFences(path, root = process.cwd()) {
  const docs = /^\/docs\/([a-z0-9-]+)\/([a-z0-9-]+)$/.exec(path);
  if (!docs) return [];
  const dataDir = docsDataDir(root);
  const md = readDocMarkdown(`${dataDir}/${docs[1]}/${docs[2]}.md`, { dataDir });
  return md ? referenceFences(md) : [];
}

/** Runs in the page: the reference blocks, their chips, token rows and specimen rows, as the screen shows them */
export function readReference() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  /** A CSS color as an 8-bit screen shows it, alpha in 255ths: oklch() and color-mix() come out as sRGB */
  const rgba = (css) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0, 0, 0, 0)';
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  };
  const COLOR = /(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)/g;
  const shown = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  /** The colors an element paints: its fill, its own text, its edges, outline and shadows, and those of ::before and ::after */
  const paints = (el) => {
    const out = [];
    const styles = [[getComputedStyle(el), [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())]];
    for (const pseudo of ['::before', '::after']) {
      const s = getComputedStyle(el, pseudo);
      if (s.content && s.content !== 'none' && s.content !== 'normal') styles.push([s, s.content.replace(/["']/g, '').trim().length > 0]);
    }
    for (const [s, text] of styles) {
      out.push(['fill', s.backgroundColor]);
      if (text) out.push(['text', s.color]);
      for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
        if (parseFloat(s[`border${side}Width`]) > 0 && !/none|hidden/.test(s[`border${side}Style`])) out.push(['edge', s[`border${side}Color`]]);
      }
      if (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) out.push(['edge', s.outlineColor]);
      for (const color of (s.boxShadow === 'none' ? '' : s.boxShadow).match(COLOR) ?? []) out.push(['edge', color]);
      if (el instanceof SVGElement) for (const color of [s.fill, s.stroke]) if (color && color !== 'none' && !/^url/.test(color)) out.push(['fill', color]);
    }
    return out.map(([kind, css]) => ({ kind, color: rgba(css) })).filter((p) => p.color[3] > 0);
  };
  /** The opaque color behind an element: the first ancestor that paints one, else the page's */
  const backdrop = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const c = rgba(getComputedStyle(p).backgroundColor);
      if (c[3] === 255) return c;
    }
    return [255, 255, 255, 255];
  };
  const describe = (el) => {
    const text = (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return `${el.tagName.toLowerCase()}${text ? ` "${text}"` : ''}`;
  };
  const FOCUSABLE = 'a[href], button, input, select, textarea, summary, iframe, [contenteditable=""], [contenteditable=true], [tabindex]';

  const blocks = [...document.querySelectorAll('[data-reference]')].map((root) => {
    const r = root.getBoundingClientRect();
    const sideways = [];
    const past = [];
    const spills = [];
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (!shown(el)) continue;
      const s = getComputedStyle(el);
      const over = el.scrollWidth - el.clientWidth;
      if (/auto|scroll/.test(s.overflowX) && over > 1) sideways.push(`${describe(el)} by ${over}px`);
      else if (s.overflowX === 'visible' && s.display !== 'inline' && s.display !== 'contents' && el.clientWidth > 0 && over > 1) spills.push(`${describe(el)} by ${over}px`);
      if (el === root) continue;
      const e = el.getBoundingClientRect();
      if (e.width < 1 || e.height < 1) continue;
      let clipped = false;
      for (let p = el.parentElement; p && p !== root && !clipped; p = p.parentElement) clipped = /auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX);
      if (!clipped && (e.right > r.right + 1 || e.left < r.left - 1)) past.push(`${describe(el)} by ${Math.round(Math.max(e.right - r.right, r.left - e.left))}px`);
    }
    const stops = [...root.querySelectorAll(FOCUSABLE)].filter((el) => shown(el) && el.tabIndex >= 0 && !el.disabled && !el.closest('[inert]')).map(describe);
    const screen = document.documentElement.clientWidth;
    const offScreen = r.width > 0 && (r.right > screen + 1 || r.left < -1) ? Math.round(Math.max(r.right - screen, -r.left)) : 0;
    return { name: root.dataset.reference, shown: shown(root), sideways, past, spills, stops, offScreen };
  });

  // A chip names its token and paints it; an item with a value or a measure is a measured item below
  const chips = [...document.querySelectorAll('[data-token]:not([data-value]):not([data-measure])')].filter(shown).map((chip) => {
    const r = chip.getBoundingClientRect();
    const paint = [chip, ...chip.querySelectorAll('*')].filter(shown).flatMap(paints);
    return {
      token: chip.dataset.token,
      scheme: chip.dataset.scheme,
      block: chip.closest('[data-reference]')?.dataset.reference ?? null,
      row: chip.closest('[data-token-row]')?.dataset.tokenRow ?? null,
      width: r.width,
      height: r.height,
      paint,
      backdrop: backdrop(chip),
    };
  });

  const rows = [...document.querySelectorAll('[data-token-row]')].filter(shown).map((row) => ({
    token: row.dataset.tokenRow,
    block: row.closest('[data-reference]')?.dataset.reference ?? null,
    text: row.innerText.replace(/\s+/g, ' ').trim(),
    chips: [...row.querySelectorAll('[data-token][data-scheme]')].filter(shown).map((c) => `${c.dataset.token} ${c.dataset.scheme}`),
  }));

  const kebab = (name) => name.replace(/[A-Z]/g, (c, i) => `${i ? '-' : ''}${c.toLowerCase()}`);

  /**
   * Whether the text of an element is cut where the screen shows it (an ellipsis, a clamp, a box
   * that clips it), and how many of its characters show before the cut
   */
  const cutText = (el, stop) => {
    const text = el.textContent;
    let right = document.documentElement.clientWidth;
    let bottom = Infinity;
    for (let p = el; p && p !== stop; p = p.parentElement) {
      const ps = getComputedStyle(p);
      const pr = p.getBoundingClientRect();
      if (ps.overflowX !== 'visible') right = Math.min(right, pr.right - parseFloat(ps.borderRightWidth) - parseFloat(ps.paddingRight));
      if (ps.overflowY !== 'visible') bottom = Math.min(bottom, pr.bottom - parseFloat(ps.borderBottomWidth) - parseFloat(ps.paddingBottom));
    }
    const whole = document.createRange();
    whole.selectNodeContents(el);
    const rects = [...whole.getClientRects()].filter((r) => r.width > 0);
    const s = getComputedStyle(el);
    // A glyph reaches a little past its line box; a clipped line is a whole line further down
    const line = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.2;
    bottom += line / 2;
    const cut = (s.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1)
      || (s.overflowY !== 'visible' && el.scrollHeight > el.clientHeight + line / 2)
      || rects.some((r) => r.right > right + 1 || r.bottom > bottom);
    if (!cut) return { cut, kept: text.length, text };
    // The characters that show in full before the cut, an ellipsis's width kept free
    ctx.font = s.font;
    const limit = right - (s.textOverflow === 'ellipsis' ? ctx.measureText('\u2026').width : 0) + 0.5;
    let kept = 0;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const one = document.createRange();
    outer: for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (let i = 0; i < node.length; i++) {
        one.setStart(node, i);
        one.setEnd(node, i + 1);
        const r = one.getBoundingClientRect();
        if (r.right > limit || r.bottom > bottom) break outer;
        kept++;
      }
    }
    return { cut, kept, text };
  };

  const specimens = [...document.querySelectorAll('[data-specimen]')].filter(shown).map((row) => {
    const [component = '', size = ''] = row.dataset.specimen.trim().split(/\s+/);
    const sample = row.querySelector('[data-specimen-sample]');
    const caption = row.querySelector('[data-specimen-caption]');
    const selector = `.vane-${kebab(component)}[data-size="${size}"]`;
    const real = sample && (sample.matches(selector) ? sample : sample.querySelector(selector));
    const s = real && getComputedStyle(real);
    return {
      name: row.dataset.specimen.trim(),
      block: row.closest('[data-reference]')?.dataset.reference ?? null,
      hasSample: !!sample,
      real: !!real,
      fontSize: s ? parseFloat(s.fontSize) : null,
      lineHeight: s ? parseFloat(s.lineHeight) : null,
      weight: s ? Number(s.fontWeight) : null,
      letterSpacing: s ? (s.letterSpacing === 'normal' ? 0 : parseFloat(s.letterSpacing)) : null,
      caption: caption ? caption.innerText.replace(/\s+/g, ' ').trim() : null,
      ...(real ? cutText(real, row) : { cut: false, kept: 0, text: '' }),
    };
  });

  /* Measured items: a token drawn at its size (data-token, data-value, data-measure) and the size
     steps of a component (data-step, data-measure, data-values) */
  const lengthOf = (css) => {
    const n = parseFloat(css);
    return Number.isFinite(n) ? n : 0;
  };
  /** Top-level comma parts of a computed value: the layers of a shadow, the transitions of an element */
  const parts = (text) => {
    const out = [];
    let depth = 0;
    let current = '';
    for (const ch of String(text)) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { out.push(current.trim()); current = ''; } else current += ch;
    }
    if (current.trim()) out.push(current.trim());
    return out;
  };
  const timeMs = (css) => {
    const first = parts(css)[0] ?? '0s';
    const n = parseFloat(first);
    return /ms$/.test(first) ? n : n * 1000;
  };
  const CURVES = { linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1] };
  const curveOf = (css) => {
    const first = parts(css)[0] ?? '';
    if (CURVES[first]) return CURVES[first];
    const m = /cubic-bezier\(([^)]*)\)/.exec(first);
    return m ? m[1].split(',').map(Number) : null;
  };
  const shadowLayers = (css) => (css === 'none' ? [] : parts(css).map((layer) => {
    const color = (layer.match(COLOR) ?? [])[0] ?? 'rgb(0 0 0)';
    const rest = layer.replace(color, ' ');
    return { color: rgba(color), lengths: [...rest.matchAll(/-?\d*\.?\d+px/g)].map((m) => parseFloat(m[0])), inset: /\binset\b/.test(rest) };
  }));
  const measures = [...document.querySelectorAll('[data-reference] [data-measure], [data-reference] [data-token][data-value]')].filter(shown).map((el) => {
    const measure = el.dataset.measure ?? null;
    const step = el.dataset.step?.trim() ?? null;
    let target = el;
    if (step) {
      const [component = '', size = ''] = step.split(/\s+/);
      const selector = `.vane-${kebab(component)}[data-size="${size}"]`;
      target = el.matches(selector) ? el : el.querySelector(selector);
    }
    let rendered = null;
    if (target && measure) {
      const t = getComputedStyle(target);
      const r = target.getBoundingClientRect();
      const animated = t.animationName && t.animationName !== 'none';
      if (measure === 'width') rendered = r.width;
      else if (measure === 'height') rendered = r.height;
      else if (measure === 'radius') rendered = lengthOf(t.borderTopLeftRadius);
      else if (measure === 'padding-block') rendered = lengthOf(t.paddingBlockStart);
      else if (measure === 'padding-inline') rendered = lengthOf(t.paddingInlineStart);
      else if (measure === 'gap') rendered = lengthOf(/column/.test(t.flexDirection) && /flex/.test(t.display) ? t.rowGap : t.columnGap);
      else if (measure === 'duration') rendered = timeMs(animated ? t.animationDuration : t.transitionDuration);
      else if (measure === 'timing') rendered = curveOf(animated ? t.animationTimingFunction : t.transitionTimingFunction);
      else if (measure === 'z-index') rendered = t.zIndex === 'auto' ? null : Number(t.zIndex);
      else if (measure === 'box-shadow') rendered = shadowLayers(t.boxShadow);
    }
    const caption = el.querySelector('[data-step-caption]');
    return {
      token: el.dataset.token ?? null,
      scheme: el.dataset.scheme ?? null,
      measure,
      value: el.dataset.value ?? null,
      step,
      values: el.dataset.values ?? null,
      real: Boolean(target),
      // The component the item is, when it is one (a Button, an Input, a Select of a size)
      component: (target ? [...target.classList].find((c) => /^vane-[a-z]+(?:-[a-z]+)*$/.test(c) && !/-wrapper$/.test(c)) ?? null : null),
      size: target?.dataset.size ?? null,
      rendered,
      caption: caption ? caption.innerText.replace(/\s+/g, ' ').trim() : null,
      block: el.closest('[data-reference]')?.dataset.reference ?? null,
    };
  });
  return { width: window.innerWidth, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, blocks, chips, rows, specimens, measures };
}

const hexChannels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = ([r, g, b]) => {
  const lin = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** `top` drawn over an opaque `under`, as the screen blends it */
const over = (top, under) => top.slice(0, 3).map((c, i) => c * (top[3] / 255) + under[i] * (1 - top[3] / 255));
/** Whether a painted 8-bit color is the token's: each channel within 1 (2 under an alpha, which canvas rounds twice), alpha within a 255th */
const sameColor = (painted, { hex, alpha }) => {
  const slack = alpha < 1 ? 2 : 1;
  return hexChannels(hex).every((c, i) => Math.abs(c - painted[i]) <= slack) && Math.abs(painted[3] / 255 - alpha) <= 1.5 / 255;
};
const hexOf = ([r, g, b, a]) => `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}${a < 255 ? ` at ${Math.round((a / 255) * 100)}%` : ''}`;

/** The tier of a width: tablet below 1024px, phone below 768px, as the type scale's media queries */
const tierOf = (width) => (width < 768 ? 2 : width < 1024 ? 1 : 0);
const TIER_NAMES = ['desktop', 'tablet', 'phone'];
/** A caption may round a size to a whole pixel (24.89px as 25) */
const SPECIMEN_SLACK = 0.5;
/** A chip this small cannot be told apart from its neighbors */
const MIN_CHIP = 12;
/** Below this contrast with what is behind it a chip with no edge cannot be seen */
const MIN_CHIP_CONTRAST = 1.1;

/** How close a rendered length must be to its value: half a pixel */
const LENGTH_SLACK = 0.5;
/** What a measured item can measure, and the unit its value is in */
const MEASURE_UNITS = {
  width: 'px', height: 'px', radius: 'px', 'padding-block': 'px', 'padding-inline': 'px', gap: 'px',
  duration: 'ms', timing: '', 'z-index': '', 'box-shadow': '',
};
/** A sample keeps at least this many of its first characters when it is cut on a phone */
export const SPECIMEN_MIN_CHARS = 8;
const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];
const LAYOUT_BOXES = ['Row', 'Col', 'Stack', 'Card', 'Grid2', 'Grid3', 'Grid4', 'Grid5', 'Grid6'];
/**
 * The size steps the spacing-scale block draws with real components, one row of each at xs to xl:
 * what the Design Tokens page's "Steps by size" and "Padding on smaller screens" tables gave. The
 * values are the library's own (not in tokens.json); each item is held against the component it draws.
 */
export const SIZE_STEP_ROWS = [
  { what: 'the gap of a layout box', components: LAYOUT_BOXES, measures: ['gap'] },
  { what: 'the padding of a Card or Modal', components: ['Card', 'Modal'], measures: ['padding-block', 'padding-inline'] },
  { what: 'the padding of a Popup or Alert', components: ['Popup', 'Alert'], measures: ['padding-block', 'padding-inline'] },
  { what: 'the padding of a Stack', components: ['Stack'], measures: ['padding-block', 'padding-inline'] },
  { what: 'the padding of a Section', components: ['Section'], measures: ['padding-block', 'padding-inline'] },
  { what: 'the gap in a Section', components: ['Section'], measures: ['gap'] },
  { what: 'the icon to label gap in a Button', components: ['Button'], measures: ['gap'] },
];

/** The value tokens.json gives a token, in the unit its measure uses: px, ms or a plain number */
function tokenNumber(leaf) {
  const v = leaf?.value;
  if (leaf?.type === 'duration') return durationMs(v);
  if (v && typeof v === 'object' && 'unit' in v) return lengthPx(v) ?? durationMs(v);
  return typeof v === 'number' ? v : null;
}

/**
 * The measured items each new block must hold, from tokens.json: [path, measure] pairs (measure
 * null for a value printed without a measure), the count each needs and what the issue calls it
 */
function requiredMeasures(name, tokens) {
  const leaves = tokenLeaves(tokens);
  const under = (prefix) => leaves.filter((leaf) => leaf.path.startsWith(prefix)).map((leaf) => leaf.path);
  const SHADOWS = ['raised', 'overlay', 'dialog', ...SIZES.map((s) => `ui-${s}`), ...SIZES.map((s) => `layout-${s}`)];
  switch (name) {
    case 'spacing-scale': return under('spacing.').filter((path) => /^spacing\.\d+$/.test(path)).map((path) => ({ path, measure: 'width', count: 1 }));
    case 'radius-scale': return [...under('radius.surface.'), ...under('radius.control.')].map((path) => ({ path, measure: 'radius', count: 1 }));
    case 'control-heights': return under('controlHeight.').flatMap((path) => ['button', 'input', 'select'].map((component) => ({ path, measure: 'height', count: 1, component, what: component === 'input' ? 'an Input' : `a ${component[0].toUpperCase()}${component.slice(1)}` })));
    case 'shadow-scale': return ['light', 'dark'].flatMap((scheme) => SHADOWS.map((n) => ({ path: `${scheme}.shadow.${n}`, measure: 'box-shadow', count: 1 })));
    case 'motion-tokens': return under('transition.').map((path) => ({ path, measure: /timing/.test(path) ? 'timing' : 'duration', count: 1 }));
    case 'z-layers': return under('zIndex.').map((path) => ({ path, measure: null, count: 1 }));
    case 'breakpoints': return under('breakpoint.').map((path) => ({ path, measure: null, count: 1 }));
    default: return [];
  }
}

/** Whether a shadow the screen paints is the token's layers: lengths within half a pixel, colors as a chip's */
function sameShadow(rendered, layers) {
  if (!Array.isArray(rendered) || rendered.length !== layers.length) return false;
  return layers.every((layer, i) => {
    const got = rendered[i];
    const want = [layer.offsetX, layer.offsetY, layer.blur, layer.spread].map((l) => lengthPx(l) ?? 0);
    const lengths = [...got.lengths, 0, 0, 0, 0].slice(0, 4);
    return !got.inset === !layer.inset
      && want.every((w, j) => Math.abs(w - lengths[j]) <= LENGTH_SLACK)
      && sameColor(got.color, { hex: layer.color.hex.toLowerCase(), alpha: layer.color.alpha ?? 1 });
  });
}
const shadowText = (layers) => layers.map((l) => `${[l.offsetX, l.offsetY, l.blur, l.spread].map((x) => `${lengthPx(x)}px`).join(' ')} ${l.color.hex} at ${Math.round((l.color.alpha ?? 1) * 100)}%`).join(', ');

/**
 * What is wrong with the reference blocks in a reading of a page: a chip that does not show its
 * token's color, a row that does not print its value, a measured item (a bar, a corner, a height, a
 * shadow, a duration) that is not its token's value from tokens.json or does not render it, a size
 * step that does not render what it prints, a specimen whose caption is not what it renders or whose
 * sample is cut, a block that scrolls sideways or runs past its own edge, and blocks the page's
 * Markdown places that the page does not show.
 * @param {ReturnType<typeof readReference>} reading
 * @param {{ expected?: string[], scripted?: boolean, tokens?: object }} [options] `expected`: the
 *   block names of the page's `reference` fences; `scripted`: false for a page opened without
 *   JavaScript, where the appearance tables all show
 */
export function referenceIssues(reading, { expected = [], scripted = true, tokens = REFERENCE_TOKENS } = {}) {
  const issues = [];
  const groups = referenceGroups(tokens);
  const rowsOfFile = allTokenRows(tokens);
  const tier = tierOf(reading.width);
  const blocksNamed = (name) => reading.blocks.filter((b) => b.name === name && b.shown);
  const list = (items) => `${items.slice(0, 5).join(', ')}${items.length > 5 ? ` and ${items.length - 5} more` : ''}`;
  for (const name of expected) {
    if (!REFERENCE_BLOCKS.includes(name)) issues.push(`reference: the page's Markdown places "${name}", which is no block`);
    else if (!blocksNamed(name).length) issues.push(`reference: the page's Markdown places ${name} and the page does not show it`);
  }
  const measures = reading.measures ?? [];
  /** The tokens.json path a measured item names, read in its scheme */
  const pathOf = (m) => (m.token ? namedToken(m.token, m.scheme ?? 'light', tokens)?.path ?? null : null);

  for (const block of reading.blocks.filter((b) => b.shown)) {
    const where = `reference ${block.name}`;
    if (!REFERENCE_BLOCKS.includes(block.name)) issues.push(`${where}: no such block`);
    if (block.offScreen) issues.push(`${where}: runs past the screen's edge by ${block.offScreen}px`);
    for (const what of block.sideways.slice(0, 3)) issues.push(`${where}: scrolls sideways: ${what}`);
    for (const what of block.past.slice(0, 3)) issues.push(`${where}: runs past the block's edge: ${what}`);
    for (const what of block.spills.slice(0, 3)) issues.push(`${where}: text spills out of its box: ${what}`);
    if (block.name === 'color-palette') for (const what of block.stops.slice(0, 3)) issues.push(`${where}: a tab stop in the palette, which is a picture: ${what}`);

    const chipsHere = reading.chips.filter((c) => c.block === block.name);
    const rowsHere = new Set(reading.rows.filter((r) => r.block === block.name).map((r) => r.token));
    const needRows = (names) => {
      const missing = names.filter((t) => !rowsHere.has(t));
      if (missing.length) issues.push(`${where}: no row for ${list(missing)}`);
    };
    if (block.name === 'color-palette') {
      const have = new Set(chipsHere.filter((c) => !c.row).map((c) => `${c.token} ${c.scheme}`));
      const missing = groups.palette.flatMap((t) => ['light', 'dark'].map((s) => `${t} ${s}`)).filter((k) => !have.has(k));
      if (missing.length) issues.push(`${where}: no chip for ${list(missing)}`);
    }
    if (block.name === 'color-roles') needRows(groups.roles);
    if (block.name === 'color-chart') needRows(groups.chart);
    if (block.name === 'color-other') needRows(groups.other);
    if (block.name === 'all-tokens') needRows([...rowsOfFile.keys()]);
    if (block.name === 'color-appearances') {
      if (!scripted) needRows(Object.values(groups.appearances).flat());
      else {
        const one = Object.entries(groups.appearances).find(([, names]) => names.length === rowsHere.size && names.every((t) => rowsHere.has(t)));
        if (!one) issues.push(`${where}: shows ${rowsHere.size} rows, not the ten of one appearance`);
      }
    }
    if (block.name === 'type-specimen' && !reading.specimens.some((s) => s.block === block.name)) issues.push(`${where}: no specimen row`);

    // The measured items each block must hold: every token of its group at its value
    const here = measures.filter((m) => m.block === block.name && !m.step);
    const missing = [];
    for (const need of requiredMeasures(block.name, tokens)) {
      const found = here.filter((m) => pathOf(m) === need.path && (need.measure === null || m.measure === need.measure)
        && (!need.component || (m.component === `vane-${need.component}` && m.size === need.path.split('.').pop()))).length;
      if (found < need.count) missing.push(`${need.path}${need.measure ? ` (${need.measure}${need.component ? ` of ${need.what} ${need.path.split('.').pop()}` : ''})` : ''}`);
    }
    if (missing.length) issues.push(`${where}: does not draw ${list(missing)}`);
    if (block.name === 'spacing-scale') {
      const steps = measures.filter((m) => m.block === block.name && m.step);
      for (const row of SIZE_STEP_ROWS) {
        const sizes = SIZES.filter((size) => !steps.some((m) => {
          const [component, at] = m.step.split(/\s+/);
          return at === size && row.components.includes(component) && row.measures.includes(m.measure);
        }));
        if (sizes.length) issues.push(`${where}: does not draw ${row.what} at ${sizes.join(', ')}`);
      }
    }
  }

  for (const chip of reading.chips) {
    const where = `chip ${chip.token}${chip.scheme ? ` (${chip.scheme})` : ''}`;
    const scheme = /^--color-/.test(chip.token);
    if (scheme && chip.scheme !== 'light' && chip.scheme !== 'dark') {
      issues.push(`${where}: data-scheme is neither light nor dark`);
      continue;
    }
    let want = null;
    if (scheme) {
      want = tokenColor(chip.scheme, chip.token, tokens);
      if (!want) continue; // the scheme leaves the token out: the row says what it is instead
    } else {
      const value = resolvedValue(chip.token, tokens);
      if (!value || typeof value !== 'object' || typeof value.hex !== 'string') {
        issues.push(`${where}: tokens.json has no color by that name; a measured item needs data-value`);
        continue;
      }
      want = { hex: value.hex.toLowerCase(), alpha: value.alpha ?? 1 };
    }
    if (chip.width < MIN_CHIP || chip.height < MIN_CHIP) issues.push(`${where}: ${Math.round(chip.width)} by ${Math.round(chip.height)}px, too small to see`);
    const match = chip.paint.find((p) => sameColor(p.color, want));
    if (!match) {
      const shownColors = [...new Set(chip.paint.map((p) => hexOf(p.color)))].slice(0, 4).join(', ') || 'nothing';
      issues.push(`${where}: shows ${shownColors}, not its color ${want.hex}${want.alpha < 1 ? ` at ${Math.round(want.alpha * 100)}%` : ''}`);
      continue;
    }
    // A fill the color of what is behind it, with no edge, is not there for the reader
    const edged = chip.paint.some((p) => p.kind === 'edge') || chip.paint.some((p) => p.kind === 'text');
    if (match.kind === 'fill' && !edged && ratio(over(match.color, chip.backdrop), chip.backdrop) < MIN_CHIP_CONTRAST) {
      issues.push(`${where}: its fill is the color behind it and it has no edge, so it cannot be seen`);
    }
  }

  for (const row of reading.rows) {
    const where = `row ${row.token}`;
    const text = row.text.toLowerCase();
    if (/^--color-/.test(row.token)) {
      for (const scheme of ['light', 'dark']) {
        const want = tokenColor(scheme, row.token, tokens);
        if (!want) {
          if (!/same as the page/.test(text)) issues.push(`${where}: has no ${scheme} color and does not say it is the page's`);
          continue;
        }
        if (!text.includes(want.hex)) issues.push(`${where}: does not print its ${scheme} hex ${want.hex}`);
        if (!row.chips.includes(`${row.token} ${scheme}`)) issues.push(`${where}: has no ${scheme} chip of its own token`);
      }
      continue;
    }
    const paths = rowsOfFile.get(row.token);
    if (!paths) {
      issues.push(`${where}: tokens.json has no token by that name or path`);
      continue;
    }
    for (const path of paths) {
      const missing = missingValues(row.text, tokenLeaves(tokens).find((leaf) => leaf.path === path));
      if (missing.length) issues.push(`${where}: does not print ${paths.length > 1 ? `the ${path.split('.')[0]} value` : 'its value'} (${missing.slice(0, 4).join(', ')} from ${path})`);
    }
  }

  for (const m of measures) {
    if (m.step) {
      const where = `step ${m.step} (${m.measure ?? 'no measure'})`;
      if (!m.real) { issues.push(`${where}: the picture is not a ${m.step}`); continue; }
      if (!['padding-block', 'padding-inline', 'gap', 'width', 'height', 'radius'].includes(m.measure)) { issues.push(`${where}: measures nothing the audit knows`); continue; }
      const values = numbersIn(m.values ?? '');
      if (values.length !== 3) { issues.push(`${where}: data-values does not give the desktop, tablet and phone px: "${m.values ?? ''}"`); continue; }
      const want = values[tier];
      if (Math.abs(m.rendered - want) > LENGTH_SLACK) issues.push(`${where}: renders ${+m.rendered.toFixed(2)}px at ${reading.width}px, its values say ${want} for ${TIER_NAMES[tier]}`);
      if (!m.caption) issues.push(`${where}: no caption`);
      else if (!numbersIn(m.caption).some((n) => Math.abs(n - want) <= LENGTH_SLACK)) issues.push(`${where}: the caption does not give ${want}px for ${TIER_NAMES[tier]}: "${m.caption.slice(0, 60)}"`);
      continue;
    }
    const where = `measure ${m.token ?? '(no token)'}${m.scheme ? ` (${m.scheme})` : ''}`;
    if (m.measure !== null && !(m.measure in MEASURE_UNITS)) { issues.push(`${where}: data-measure "${m.measure}" is nothing the audit knows`); continue; }
    if (!m.token) { issues.push(`${where}: measures ${m.measure} and names no token`); continue; }
    const leaf = namedToken(m.token, m.scheme ?? 'light', tokens);
    if (!leaf) { issues.push(`${where}: tokens.json has no token by that name or path`); continue; }
    const schemed = /^(light|dark)\.(color|shadow)\./.test(leaf.path);
    if (schemed && /^--/.test(m.token) && m.scheme !== 'light' && m.scheme !== 'dark') { issues.push(`${where}: data-scheme is neither light nor dark`); continue; }
    if (m.measure === 'box-shadow') {
      const layers = Array.isArray(leaf.value) ? leaf.value : [];
      if (!sameShadow(m.rendered, layers)) {
        const got = (m.rendered ?? []).map((l) => `${l.lengths.map((x) => `${x}px`).join(' ')} ${hexOf(l.color)}`).join(', ') || 'none';
        issues.push(`${where}: casts ${got}, not ${shadowText(layers)} (${leaf.path})`);
      }
      continue;
    }
    // With reduced motion the demos may move nothing: their duration and curve are read without it
    if ((m.measure === 'timing' || m.measure === 'duration') && reading.reducedMotion) {
      if (m.measure === 'duration') {
        const value = Number(m.value);
        const expected = tokenNumber(leaf);
        if (!Number.isFinite(value)) issues.push(`${where}: data-value "${m.value ?? ''}" is no number`);
        else if (expected !== null && Math.abs(value - expected) > 0.001) issues.push(`${where}: data-value says ${value}ms, tokens.json has ${expected}ms (${leaf.path})`);
      }
      continue;
    }
    if (m.measure === 'timing') {
      const want = Array.isArray(leaf.value) ? leaf.value : null;
      if (!want || !m.rendered || want.some((p, i) => Math.abs(p - m.rendered[i]) > 0.001)) {
        issues.push(`${where}: moves on ${m.rendered ? `cubic-bezier(${m.rendered.join(', ')})` : 'no curve'}, not cubic-bezier(${(want ?? []).join(', ')}) (${leaf.path})`);
      }
      continue;
    }
    const unit = m.measure ? MEASURE_UNITS[m.measure] : (leaf.type === 'duration' ? 'ms' : leaf.type === 'dimension' ? 'px' : '');
    const expectedValue = tokenNumber(leaf);
    const value = m.value === null ? NaN : Number(m.value);
    if (!Number.isFinite(value)) { issues.push(`${where}: data-value "${m.value ?? ''}" is no number`); continue; }
    if (expectedValue !== null && Math.abs(value - expectedValue) > (unit === 'px' ? LENGTH_SLACK : 0.001)) {
      issues.push(`${where}: data-value says ${value}${unit}, tokens.json has ${+expectedValue.toFixed(3)}${unit} (${leaf.path})`);
    }
    if (m.measure && (m.rendered === null || Math.abs(m.rendered - value) > (unit === 'px' ? LENGTH_SLACK : 0.5))) {
      issues.push(`${where}: renders ${m.rendered === null ? 'nothing' : `${+m.rendered.toFixed(2)}${unit}`} for its ${m.measure}, not its ${value}${unit}`);
    }
  }

  for (const s of reading.specimens) {
    const where = `specimen ${s.name}`;
    if (!s.hasSample) { issues.push(`${where}: no sample`); continue; }
    if (!s.real) { issues.push(`${where}: the sample is not a ${s.name}`); continue; }
    if (s.cut) {
      const shown = `"${s.text.slice(0, s.kept)}\u2026" of "${s.text}"`;
      if (reading.width >= 768) issues.push(`${where}: the sample is cut at ${reading.width}px: it shows ${shown}`);
      else if (s.kept < SPECIMEN_MIN_CHARS) issues.push(`${where}: the sample keeps ${s.kept} characters at ${reading.width}px, fewer than ${SPECIMEN_MIN_CHARS}: ${shown}`);
    }
    if (!s.caption) { issues.push(`${where}: no caption`); continue; }
    const pairs = [...s.caption.matchAll(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const pair = pairs[tier];
    if (pairs.length < 3) issues.push(`${where}: the caption does not give the size and line height at desktop, tablet and phone: "${s.caption}"`);
    else if (Math.abs(pair[0] - s.fontSize) > SPECIMEN_SLACK || Math.abs(pair[1] - s.lineHeight) > SPECIMEN_SLACK) {
      issues.push(`${where}: renders ${+s.fontSize.toFixed(2)}/${+s.lineHeight.toFixed(2)} at ${reading.width}px, the caption says ${pair.join('/')} for ${TIER_NAMES[tier]}`);
    }
    if (!new RegExp(`(?<![\\w])${s.name}\\b`).test(s.caption)) issues.push(`${where}: the caption does not name it`);
    if (!new RegExp(`\\b${s.weight}\\b`).test(s.caption)) issues.push(`${where}: the caption does not give its weight ${s.weight}`);
    if (Math.abs(s.letterSpacing) > 0.01) {
      const em = s.letterSpacing / s.fontSize;
      const ems = [...s.caption.matchAll(/(-?\d*\.?\d+)\s*em\b/g)].map((m) => Number(m[1]));
      const pxs = [...s.caption.matchAll(/(-?\d*\.?\d+)\s*px\b/g)].map((m) => Number(m[1]));
      if (!ems.some((v) => Math.abs(v - em) <= 0.0015) && !pxs.some((v) => Math.abs(v - s.letterSpacing) <= 0.05)) {
        issues.push(`${where}: the caption does not give its letter spacing ${+em.toFixed(3)}em`);
      }
    }
  }
  return [...new Set(issues)];
}

/** The reference blocks of the page at its current width; `expected` from pageReferenceFences */
export async function auditReference(page, { expected = [], scripted = true, tokens = REFERENCE_TOKENS } = {}) {
  return referenceIssues(await page.evaluate(readReference), { expected, scripted, tokens });
}

/**
 * A page with reference blocks opened without JavaScript: the chips, the hex values and the
 * specimen are in the server's HTML, and every appearance's table shows, one after another
 */
export async function auditReferenceUnscripted(browser, url, { expected = [], widths = [1280, 375], tokens = REFERENCE_TOKENS } = {}) {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const issues = [];
  await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(150);
    issues.push(...(await auditReference(page, { expected, scripted: false, tokens })).map((issue) => `${width}px without JavaScript: ${issue}`));
  }
  await context.close();
  return issues;
}

const waitForPort = (port, deadline) => new Promise((resolve, reject) => {
  const attempt = () => {
    const socket = net.connect(port, '127.0.0.1');
    socket.once('connect', () => { socket.end(); resolve(); });
    socket.once('error', () => {
      socket.destroy();
      if (Date.now() > deadline) reject(new Error(`nothing listens on port ${port}`));
      else setTimeout(attempt, 500);
    });
  };
  attempt();
});

async function startServer() {
  const port = 3000 + Math.floor(Math.random() * 1000);
  const server = spawn('npx', ['next', 'start', '-p', String(port)], { stdio: ['ignore', 'ignore', 'inherit'], detached: true });
  await waitForPort(port, Date.now() + 60_000);
  return { base: `http://127.0.0.1:${port}`, stop: () => { try { process.kill(-server.pid); } catch { /* already gone */ } } };
}

async function auditTarget(browser, base, target, theme, widths, first) {
  const themed = target.path.includes('{theme}');
  const context = await browser.newContext({ viewport: { width: widths[0], height: 900 }, reducedMotion: 'reduce', colorScheme: theme === 'dark' ? 'dark' : 'light' });
  // the site's own head script reads the stored theme before the first paint
  await context.addInitScript(({ theme, themed }) => {
    if (!themed) localStorage.setItem('theme', theme);
  }, { theme, themed });
  await context.route(/analytics\.ahrefs\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  const page = await context.newPage();
  const path = target.path.replace('{theme}', theme);
  const issues = [];
  page.on('pageerror', (error) => issues.push(`the page throws: ${error.message.slice(0, 160)}`));
  const preloads = [];
  page.on('console', (message) => {
    const preload = unusedPreload(message.text());
    if (preload) {
      preloads.push(preload);
      return;
    }
    const issue = consoleIssue(message.type(), message.text());
    if (issue) issues.push(issue);
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && response.url().startsWith(base)) issues.push(`HTTP ${response.status()}: ${new URL(response.url()).pathname}`);
  });
  try {
    // The blocks the page's Markdown places with `reference` fences: each must show on the page
    const referenceExpected = pageReferenceFences(path);
    let hasReference = referenceExpected.length > 0;
    await page.goto(base + path, { waitUntil: 'load', timeout: 60_000 });
    const loaded = Date.now();
    // Images and late requests, within limits: a lazy iframe that never loads (the dialog
    // thumbnails) keeps Playwright's network idle from ever arriving.
    await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    const drawnByWidth = new Map();
    for (const target of await page.evaluate(endlessAnimations)) issues.push(`an animation keeps running with reduced motion: ${target}`);
    const resize = async (width) => {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await page.waitForTimeout(150);
    };
    const checkDrawings = async (width, expected) => {
      const { readings, issues: found } = await auditBlueprints(page, { expected, width });
      issues.push(...found.map((issue) => `${width}px: ${issue}`));
      if (readings.length) drawnByWidth.set(width, readings);
    };
    for (const [i, width] of widths.entries()) {
      if (i > 0) await resize(width);
      for (const issue of await page.evaluate(layoutIssues)) issues.push(`${width}px: ${issue}`);
      hasReference ||= (await page.locator('[data-reference]').count()) > 0;
      if (hasReference) {
        for (const issue of await auditReference(page, { expected: i === 0 ? referenceExpected : [] })) issues.push(`${width}px: ${issue}`);
      }
      if (i === 0) {
        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        for (const v of axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')) {
          for (const node of v.nodes.slice(0, 5)) {
            const data = node.any[0]?.data;
            const ratio = v.id === 'color-contrast' && data ? ` ${data.contrastRatio}:1 ${data.fgColor} on ${data.bgColor}` : '';
            issues.push(`${width}px: axe ${v.id}${ratio}: ${node.target.join(' ')} ${node.html.replace(/\s+/g, ' ').slice(0, 100)}`);
          }
          if (v.nodes.length > 5) issues.push(`${width}px: axe ${v.id}: ${v.nodes.length - 5} more`);
        }
      }
      await checkDrawings(width, i === 0 ? BLUEPRINTS.get(path) : undefined);
      if (first && i === 0 && drawnByWidth.size) issues.push(...(await auditPrinted(page)).map((issue) => `${width}px: ${issue}`));
    }
    const drawings = new Set([...drawnByWidth.values()].flat().map((reading) => reading.name));
    const extra = drawings.size ? [SIDEBAR_WIDTH] : [];
    // Where things lie does not depend on the theme
    if (first) extra.push(...BETWEEN.filter((between) => between.drawings.some((name) => drawings.has(name))).map(({ width }) => width));
    for (const width of extra.filter((width) => !drawnByWidth.has(width))) {
      await resize(width);
      await checkDrawings(width);
    }
    // Late warnings (an unused preload) arrive a few seconds after the load event
    await page.waitForTimeout(Math.max(0, CONSOLE_SETTLE_MS - (Date.now() - loaded)));
    for (const url of await page.evaluate(stillUnused, preloads)) issues.push(`console warning: ${url} is preloaded but the page never uses it`);
    // None of these depends on the theme, so one theme is enough
    if (first) {
      const url = base + path;
      issues.push(...(await Promise.all([
        drawnByWidth.size ? auditUnscripted(browser, url, drawnByWidth) : [],
        drawnByWidth.size ? auditLargeText(browser, url, drawnByWidth) : [],
        hasReference ? auditReferenceUnscripted(browser, url, { expected: referenceExpected }) : [],
        SCRIPTING_SAMPLE.includes(path) ? auditUnknownScripting(browser, url) : [],
        SCRIPTING_SAMPLE.includes(path) ? auditLostScripts(browser, url) : [],
        DOWNLOAD_SAMPLE.includes(path) ? auditDownloads(browser, url) : [],
      ])).flat());
    }
  } catch (error) {
    issues.push(`the page does not load: ${String(error).split('\n')[0].slice(0, 160)}`);
  }
  await context.close();
  const kept = issues.filter((issue) => !ALLOWED.some((a) => path.startsWith(a.path) && issue.replace(/^\d+px: /, '').startsWith(a.issue)));
  return { path, theme, issues: [...new Set(kept)] };
}

/** Runs `jobs` on `concurrency` workers; `run` returns one result per job */
async function pool(jobs, concurrency, run, progress) {
  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      results.push(await run(job));
      if (progress && results.length % 50 === 0) console.log(`${results.length} of ${jobs.length}`);
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  return results;
}

async function main() {
  const widths = args.widths.split(',').map(Number);
  const themes = args.themes.split(',');
  const checks = new Set(args.checks.split(','));
  const concurrency = Number(args.concurrency);
  const server = args.start ? await startServer() : null;
  const base = (server?.base ?? args.base ?? 'http://localhost:3000').replace(/\/$/, '');
  try {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    const results = [];
    const started = Date.now();

    if (checks.has('layout')) {
      let targets;
      if (args.only) targets = args.only.split(',').map((path) => ({ path: /^\/blocks\/[a-z0-9-]+$/.test(path) && !/^\/blocks\/(pages|sections|cards|dialogs)$/.test(path) ? `${path}/preview/{theme}` : path }));
      else {
        const response = await fetch(`${base}/sitemap.xml`);
        if (!response.ok) throw new Error(`no sitemap at ${base}/sitemap.xml (HTTP ${response.status})`);
        targets = targetsFromSitemap(await response.text());
      }
      const jobs = targets.flatMap((target) => themes.map((theme, i) => [target, theme, i === 0]));
      console.log(`Auditing ${targets.length} pages in ${themes.join(' and ')} at ${widths.join(', ')}px`);
      results.push(...await pool(jobs, concurrency, ([target, theme, first]) => auditTarget(browser, base, target, theme, widths, first), true));
      console.log(`Layout pass: ${Math.round((Date.now() - started) / 1000)}s`);
    }

    if (checks.has('interaction')) {
      const interactionStarted = Date.now();
      const paths = args.only ? args.only.split(',') : INTERACTION_PAGES;
      console.log(`Pressing keys on ${paths.length} pages`);
      results.push(...await pool(paths, concurrency, async (path) => {
        const issues = await auditInteractions(browser, base, path);
        const kept = issues.filter((issue) => !ALLOWED.some((a) => path.startsWith(a.path) && issue.replace(/^\d+px( dark)?( Shift\+Tab)?: /, '').startsWith(a.issue)));
        return { path, theme: 'interaction', issues: kept };
      }));
      console.log(`Interaction pass: ${Math.round((Date.now() - interactionStarted) / 1000)}s`);
    }
    await browser.close();

    results.sort((a, b) => a.path.localeCompare(b.path) || a.theme.localeCompare(b.theme));
    if (args.report) fs.writeFileSync(args.report, JSON.stringify(results, null, 1));
    const failed = results.filter((r) => r.issues.length);
    for (const r of failed) {
      console.log(`\n${r.path} (${r.theme})`);
      for (const issue of r.issues) console.log(`  ${issue}`);
    }
    console.log(`\n${failed.length} of ${results.length} runs have issues.`);
    process.exitCode = failed.length ? 1 : 0;
  } finally {
    server?.stop();
  }
}

// Not awaited: the interaction pass imports this module again (the all-tokens check reads its token
// helpers), and an import waits until the module's top level has run, so an awaited main() made the
// check wait for the audit, which waited for the check. A failure still ends the run with its error.
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
