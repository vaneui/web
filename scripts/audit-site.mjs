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
 *   on any page) says a size the component in it does not measure, has a label that is cut off,
 *   covered, too small, too faint or more than the sixth, lets focus or a screen reader into the
 *   component, has no caption with the sizes, or, with JavaScript off, does not show the component
 *   or has another height (readBlueprints and blueprintIssues list the rules). Drawings are checked
 *   at 1024px too.
 * The unit tests and the build cannot see any of these; they are what a phone or a dark page shows.
 *
 * Then the interaction pass (scripts/interaction-audit.mjs) presses keys on a sample of pages, one
 * of each template (INTERACTION_PAGES), or on the pages given with --only: focus under the sticky
 * header, focus rings that do not show, the table of contents, copy buttons, the code editor, the
 * current page in the menus, the gallery filter after Back, a block preview without JavaScript, and
 * the landing's zoom drawing with its Pause, Play and stop buttons.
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
import net from 'node:net';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { INTERACTION_PAGES, ZOOM_STOPS, auditInteractions, untilHydrated } from './interaction-audit.mjs';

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
/** What a plain word on a label must measure; any other word may measure what it names */
const WORD_MEASURES = {
  Height: /^height$/,
  Width: /^width$/,
  Padding: /^padding-/,
  Gap: /^gap$/,
  Corner: /^radius$/,
  'Line height': /^line-height$/,
  Text: /^font-size$/,
  Title: /^font-size$/,
};
/** Smallest text of a label, in px as painted */
const MIN_LABEL_FONT = 12;
/** Most labels a drawing shows */
const MAX_LABELS = 6;
/** A drawing has this long to draw its lines after the page loaded, and to redraw after a change */
const DRAW_TIMEOUT = 15_000;
const REDRAW_TIMEOUT = 3_000;
/** The narrowest screen that still shows the docs sidebar: drawings are checked there too, for they have little room */
const SIDEBAR_WIDTH = 1024;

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
      lines: [...figure.querySelectorAll('svg :is(path, line, polyline, polygon, rect, circle, ellipse)')]
        .filter((el) => !el.closest('[data-blueprint-subject], [data-blueprint-map], defs') && Math.max(el.getBoundingClientRect().width, el.getBoundingClientRect().height) > 1).length,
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
      const value = s.getPropertyValue(what);
      return value.endsWith('px') ? parseFloat(value) : null;
    };

    reading.scale = scale;
    reading.component = component ? { box: box(component), shown: shown(component) } : null;
    reading.exposed = !hiddenFromReaders(subject);
    reading.focusable = focusable;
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
 * @param {{ width?: number, whole?: boolean }} [options] `width`: the screen's. `whole`: the drawing
 *   shows the component as a whole (every drawing but the landing's close-ups)
 * @returns {string[]}
 */
export function blueprintIssues(r, { width = 0, whole = true } = {}) {
  const issues = [];
  const say = (issue) => issues.push(`blueprint ${r.name}: ${issue}`);
  const within = (a, b, slack) => a.left >= b.left - slack && a.right <= b.right + slack && a.top >= b.top - slack && a.bottom <= b.bottom + slack;
  const cover = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
  const round = (n) => Math.round(n * 100) / 100;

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
  if (r.name !== 'zoom' && !r.place) say('it is not between the page title and the content');
  if (r.exposed) say('the component in it is not a picture: a screen reader reads it (inert or aria-hidden)');
  if (r.focusable.length) say(`the component in it takes focus: ${r.focusable.join(', ')}`);
  if (whole && !within(r.component.box, r.box, 1)) say('the component runs out of the drawing');
  if (whole && width >= 1280 && !(r.scale > 1)) say(`the component is not enlarged (${round(r.scale)} times its size)`);
  if (r.name === 'zoom' && !(r.map && within(r.map, r.box, 1))) say('its small map does not show in the drawing');

  const component = DRAWN_COMPONENT[r.name] ?? r.page;
  const caption = r.caption?.text ?? '';
  if (!r.caption) say('it has no <figcaption>');
  else {
    if (!r.caption.read) say('its caption is hidden from screen readers');
    if (component && !caption.includes(component)) say(`its caption does not name the component, ${component}: "${caption.slice(0, 80)}"`);
    if (!r.sizes.some((size) => new RegExp(`\\b${size}\\b`).test(caption))) say(`its caption does not name the size (${r.sizes.join(', ')}): "${caption.slice(0, 80)}"`);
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
    if (WORD_MEASURES[label.word]?.test(label.measure) === false) say(`${id} measures ${label.measure}`);
    const value = Number(label.value);
    if (label.measured === null || !Number.isFinite(value) || Math.abs(value - label.measured) > 0.1) {
      say(`${id} says ${label.value}, the component measures ${label.measured === null ? 'nothing' : round(label.measured)}`);
    }
    if (whole ? !within(label.part, r.box, 1) : !cover(label.part, r.box)) say(`what ${id} measures is out of the drawing`);
    if (r.caption && !new RegExp(`${label.word} ${label.value.replaceAll('.', '\\.')}px(?![\\w.]*\\d)`).test(caption)) {
      say(`its caption does not say "${label.word} ${label.value}px"`);
    }
  }

  if (r.name === 'sizes') issues.push(...rulerIssues(r).map((issue) => `blueprint ${r.name}: ${issue}`));
  return issues;
}

/** The size ladder: the five sizes in order on one base line, next to a ruler that starts there */
function rulerIssues(r) {
  const steps = r.labels.filter((label) => label.part);
  const words = steps.map((label) => label.word);
  if (words.join() !== SIZE_NAMES.join()) return [`it shows the sizes ${words.join(', ') || 'none'}, not ${SIZE_NAMES.join(', ')}`];
  const issues = [];
  const middle = (box) => (box.top + box.bottom) / 2;
  const base = steps[0].part.bottom;
  if (steps.some((step) => Math.abs(step.part.bottom - base) > 1)) issues.push('the sizes do not stand on one base line');
  if (steps.some((step, i) => i && step.part.left < steps[i - 1].part.right)) issues.push('the sizes do not stand side by side');
  for (const number of ['0', '48']) if (!r.ticks.some((tick) => tick.value === number && tick.text === number)) issues.push(`the ruler has no ${number}`);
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
  const c = plain.component?.box;
  const inside = c ? Math.max(0, Math.min(c.right, plain.box.right) - Math.max(c.left, plain.box.left)) * Math.max(0, Math.min(c.bottom, plain.box.bottom) - Math.max(c.top, plain.box.top)) : 0;
  if (!plain.component?.shown || inside < (c.width * c.height) / 2) say('the component does not show in its box');
  return issues;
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

/**
 * Checks the drawings of the open page at its current width: on a page that has none nothing, unless
 * one is `expected`. The landing's drawing is checked at each of its stops, which reduced motion
 * makes it jump to; its box keeps its height at all of them.
 * @param {import('playwright').Page} page
 * @param {{ expected?: string, width?: number, drawTimeout?: number, redrawTimeout?: number }} [options]
 * @returns {Promise<{ readings: any[], issues: string[] }>}
 */
export async function auditBlueprints(page, { expected, width = 0, ...timeouts } = {}) {
  const names = await page.evaluate(() => [...document.querySelectorAll('[data-blueprint]')].map((el) => el.getAttribute('data-blueprint')));
  const issues = [];
  if (expected && names.filter((name) => name === expected).length !== 1) issues.push(`blueprint ${expected}: ${names.length ? `the page draws ${names.join(', ')}` : 'the page has no drawing'}`);
  if (!names.length) return { readings: [], issues };

  // A drawing may wait until it is on the screen
  await page.evaluate(() => document.querySelector('[data-blueprint]').scrollIntoView({ block: 'center', behavior: 'instant' }));
  // the zoom may still stand at a close-up from the width before; each of its stops comes next
  const { readings, issues: found } = await settledBlueprints(page, { whole: !names.includes('zoom'), width }, timeouts);
  issues.push(...found);
  const zoom = readings.find((r) => r.name === 'zoom');
  if (zoom) {
    const controls = page.locator('[data-blueprint-controls]');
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
      const at = await settledBlueprints(page, { whole: stop === ZOOM_STOPS[0], width }, timeouts);
      issues.push(...at.issues.map((issue) => `${issue} (at ${stop})`));
      const height = at.readings.find((r) => r.name === 'zoom').box.height;
      if (Math.abs(height - zoom.box.height) > 1) issues.push(`blueprint zoom: the drawing is ${Math.round(height)}px tall at ${stop}, ${Math.round(zoom.box.height)}px before`);
    }
  }
  await page.evaluate(() => { document.activeElement?.blur(); scrollTo({ top: 0, behavior: 'instant' }); });
  return { readings, issues: [...new Set(issues)] };
}

/** Opens a page without JavaScript and compares its drawings with the drawn ones, at each width */
async function auditUnscripted(browser, url, drawnByWidth) {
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

async function auditTarget(browser, base, target, theme, widths, unscripted) {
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
    }
    if (drawnByWidth.size && !drawnByWidth.has(SIDEBAR_WIDTH)) {
      await resize(SIDEBAR_WIDTH);
      await checkDrawings(SIDEBAR_WIDTH);
    }
    // Late warnings (an unused preload) arrive a few seconds after the load event
    await page.waitForTimeout(Math.max(0, CONSOLE_SETTLE_MS - (Date.now() - loaded)));
    for (const url of await page.evaluate(stillUnused, preloads)) issues.push(`console warning: ${url} is preloaded but the page never uses it`);
    // The box and the component do not depend on the theme, so one theme is enough
    if (unscripted && drawnByWidth.size) issues.push(...await auditUnscripted(browser, base + path, drawnByWidth));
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

if (import.meta.url === `file://${process.argv[1]}`) await main();
