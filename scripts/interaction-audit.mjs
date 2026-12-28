/**
 * Keyboard, focus and navigation audit of the built site, in a real browser: what the layout pass
 * of audit-site.mjs cannot see, because it never presses a key or goes back a page.
 *
 * audit-site.mjs runs it after the layout pass, on INTERACTION_PAGES (or on the pages given with
 * --only). Each check skips a page that has nothing for it. A page fails when:
 * - keyboard: Tab forward from the top and Shift+Tab back from the footer, at 1280 and 375px, puts
 *   a focused control entirely under a sticky bar (the site header, the docs menu bar), focuses a
 *   control that is still transparent (a block that has not faded in; a radio or checkbox hidden
 *   inside the label that draws it counts at the label's opacity), or, at 1280px in light and
 *   dark, a focused control changes no pixels around it (a ring the color of its background), or
 *   Tab cannot get past a control (a native date or time input keeps it for each of its segments,
 *   which is not counted);
 * - toc: Enter on an "On this page" link leaves the next Tab in the table of contents instead of the
 *   section it jumped to;
 * - copy: a copy button announces nothing to a screen reader, or drops focus to the page;
 * - token-copy: the copy button of a token row of the visual token reference does not put
 *   `var(--color-...)` of its token on the clipboard, does not say "Copied" in a role="status" line,
 *   or loses keyboard focus, at 1280 and 375px;
 * - appearance-choice: the appearance chosen above the reference's token table is not in the URL,
 *   does not show its ten rows, is lost on Back from another page, or a link that names one opens
 *   on another;
 * - theme-toggle: the header's theme button changes the theme without exposing its state;
 * - editor: Tab stays in a code editor and nothing says how to leave it, or the way it names fails;
 * - phone-menu: at 375px the header menu does not mark the current section with aria-current;
 * - sidebar: the docs sidebar (1280px) or the phone docs menu (375px) opens with the current page
 *   out of view, or at 375px the sidebar is hidden and no "Menu" button opens it;
 * - gallery-filter: a category chosen in the blocks gallery is not in the URL, or Back from a block
 *   does not bring it back;
 * - code: a block page's code of more than 40 lines is not the code box a reader can use, at 1280px
 *   in light, 375px in dark and 320px in light. Collapsed (also until the page's scripts run) it
 *   shows its first 20 lines, fading out, and nothing of the rest: no height, nothing for a screen
 *   reader. Its "Show all 340 lines" / "Show less" button opens and closes it with Enter, Space and
 *   a click, says so (aria-expanded), keeps focus, stays on the screen while the code is, and reads
 *   at 4.5:1; opening does not move the first line, and closing leaves the reader at the code. Copy
 *   takes the whole file either way, a search in the browser opens the collapsed lines, and the page
 *   never scrolls sideways while the code box does. Printed, collapsed or open (also until the page's
 *   scripts run), it gives paper what a page without JavaScript shows: every line once and none faded
 *   out, no button and no empty bar where the button was; after printing the screen is as it was.
 *   Shorter code is only printed, at 1280px. What the check does not see on paper: a line longer than
 *   the sheet is wide, which ends at its edge, and the site's sticky header, which lies over a few
 *   lines when the page is printed from further down;
 * - no-js: with JavaScript off, a block page's preview is not a visible, loaded frame, or its long
 *   code does not show every line, or shows the button or the fade that would do nothing there;
 * - zoom: the landing's drawing that zooms into a card does not play by itself on the screen, moves
 *   off the screen, after Pause, after a stop was chosen or under reduced motion, does not mark its
 *   current stop, moves the card over squares that do not move and grow with it, or a button under it
 *   does nothing, loses focus, shows no ring or one without the site's accent color.
 *
 * Usage (from audit-site.mjs; it can run on its own too):
 *   node scripts/interaction-audit.mjs --base http://localhost:3000 --only /docs/basic-components/button
 */
import { parseArgs } from 'node:util';

/**
 * The pages the interaction pass opens in CI: one of each template, picked so every check has a
 * page with something to check (a long docs sidebar, dark code on a light page, an editor).
 */
export const INTERACTION_PAGES = [
  '/',
  '/docs/basic-components/button',
  '/docs/reference/changelog',
  // The visual token reference: token tables with copy buttons and the appearance choice
  '/docs/foundations/design-tokens',
  // Every token: the search, the group choice and the copy buttons of the all-tokens list
  '/docs/foundations/all-tokens',
  '/blocks/cards',
  '/blocks/pricing-plan',
  '/blocks/careers-page',
  '/tools/contrast-checker',
  '/tools/theme-generator',
  '/playground',
];

/**
 * The two ways a Chromium draws the letters of a web font. `exact`: each has its own width ("Getting help"
 * at 16px is 96.2px wide), as on a Mac or a screen with two px per px. `rounded`: the width of each is rounded
 * to a whole px (the same words are 100px wide), as on a Linux machine with one. Left alone the browser goes by
 * the machine, and a finding shows on one and not on the other: so whatever the audit or a test starts asks for
 * one of them, and browser-tests-ci.test.mjs holds them to it. All letters of the site come from web fonts; the
 * switch leaves the fonts of the system to the system.
 */
const LETTERS = { exact: '--font-render-hinting=none', rounded: '--font-render-hinting=full' };

/**
 * What to start Chromium with: `chromium.launch(browserWith('exact'))`. CHROMIUM_PATH points at another binary.
 * The edges of letters are gray on every machine: some draw them red and blue, which a check of colors reads as color.
 * @param {'exact' | 'rounded'} letters
 */
export function browserWith(letters) {
  if (!Object.hasOwn(LETTERS, letters)) throw new TypeError(`browserWith needs the kind of letters: ${Object.keys(LETTERS).join(' or ')}`);
  return { executablePath: process.env.CHROMIUM_PATH || undefined, args: [LETTERS[letters], '--disable-lcd-text'] };
}

/** Tab stops a walk visits at most, in case a page has no footer to stop at */
const MAX_STOPS = 400;
/** Ring checks per kind of control (same component, colors and surface): the rest look the same */
const RINGS_PER_KIND = 1;
/** Device pixels that must change around a control when it takes focus */
const MIN_RING_PIXELS = 40;
/** Below this opacity a focused control counts as see-through (a block that has not faded in) */
export const MIN_FOCUS_OPACITY = 0.5;

/**
 * The opacity a reader sees a focused control at: the product of the opacities of the element and
 * its ancestors, so a control in a block that is still fading in counts as faded. A native radio or
 * checkbox inside a <label> is drawn by that label, which shows its choice and its focus (a
 * SegmentedControlItem keeps its radio at opacity 0 over the segment), so it is seen at the
 * opacity of the label and the label's ancestors, not at its own. A text field is never drawn by
 * its label, and a hidden toggle with no label around it is not drawn at all: both keep their own.
 * @param {Array<{ tag: string, type?: string, opacity: number }>} layers the focused element
 *   first, then its ancestors up to <html>
 */
export function seenOpacity(layers) {
  let from = 0;
  const [el] = layers;
  if (el?.tag === 'INPUT' && /^(radio|checkbox)$/i.test(el.type ?? '')) {
    const label = layers.findIndex((layer) => layer.tag === 'LABEL');
    if (label > 0) from = label;
  }
  return layers.slice(from).reduce((product, layer) => product * layer.opacity, 1);
}

/**
 * The most Tab stops a native input whose value is typed in segments takes in Chromium: Tab moves
 * through its segments and then its picker button before it leaves the input, so focus stays on the
 * one element for that many presses. Measured in Chromium 158, forward and backward, empty and
 * filled, in en-US, de-DE, ja-JP and ar-EG. `time` and `datetime-local` gain a seconds segment with
 * step="1" and a milliseconds one with step="0.001"; a read-only input has no picker button.
 */
export const SEGMENTED_INPUT_STOPS = {
  date: 4, // month, day, year, picker
  time: 6, // hour, minute, second, millisecond, AM/PM, picker
  'datetime-local': 9, // month, day, year, hour, minute, second, millisecond, AM/PM, picker
  month: 3, // month, year, picker
  week: 3, // week, year, picker
};
/** Tab stops in a row a segmented input may hold focus for: the most measured, and room for two more */
const SEGMENTED_STOPS_ALLOWED = Math.max(...Object.values(SEGMENTED_INPUT_STOPS)) + 2;
/** Tab presses in a row that may leave focus on any other control before Tab counts as caught there */
const SAME_PRESSES_ALLOWED = 2;

/**
 * Whether Tab is caught on the focused control: it stayed on that control for `presses` Tab presses
 * in a row (presses after which focus was still on the element it was on before). A control Tab
 * stops at N times holds focus for N - 1 presses after Tab first reaches it, so a native date,
 * time, datetime-local, month or week input may hold it for each of its segments.
 * @param {{ tag: string, type?: string }} control the element's tagName and, for an input, its type
 * @param {number} presses
 */
export function keepsTab({ tag, type }, presses) {
  const segmented = /^input$/i.test(tag ?? '') && Object.hasOwn(SEGMENTED_INPUT_STOPS, String(type ?? '').toLowerCase());
  return presses > (segmented ? SEGMENTED_STOPS_ALLOWED - 1 : SAME_PRESSES_ALLOWED);
}

/** The last way out of a wait, by the clock (ms): longer than any machine needs that still gets on */
const LAST_RESORT = 60_000;

/**
 * Runs in the page: whether `done` holds before the page has had `ms` with nothing to do, or `limit` by the clock.
 * A task of background priority runs when no other waits, so not between two slices of a page React hydrates. (An
 * idle callback would say the same, but does not come while an animation runs without the main thread.)
 */
async function idleUntil(done, ms, limit) {
  const end = performance.now() + limit;
  for (let idle = 0; !done();) {
    const left = end - performance.now();
    if (idle >= ms || left <= 0) return false;
    const step = Math.min(20, ms - idle);
    await new Promise((resolve) => { setTimeout(resolve, step); });
    await scheduler.postTask(() => {}, { priority: 'background', signal: AbortSignal.timeout(left) }).catch(() => {});
    idle += step;
  }
  return true;
}

/**
 * Waits until `done` holds in the page, and tells whether it did. `ms` is time in which the page has nothing to
 * do, not time by the clock: a page on a slow machine hydrates, answers a press or draws later, and is busy until
 * then, so it gets the time it needs. One that has nothing left to do and is still not there will not come.
 * Not for a page without JavaScript, where no timer runs.
 * @param {import('playwright').Page} page
 * @param {number} ms
 * @param {(arg: any) => unknown} done runs in the page, and knows nothing from here but `arg`
 * @param {unknown} [arg] what JSON can hold
 * @returns {Promise<boolean>}
 */
export const within = (page, ms, done, arg = null) => page.evaluate(`(${idleUntil})(() => (${done})(${JSON.stringify(arg)}), ${ms}, ${LAST_RESORT})`);

/** Waits until the page has had `ms` with nothing to do */
export const rest = (page, ms) => within(page, ms, () => false);

const settle = (page, ms = 0) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  .then(() => (ms ? page.waitForTimeout(ms) : undefined));

/** The most a focused control is waited for to stop moving, in ms: a slide in and a busy page after load */
const STILL_WITHIN = 4_000;

/**
 * Waits until the focused control stands still: the transitions and animations that move it or a box around
 * it (a skip link sliding down) have ended, and its box is the same on two frames in a row. The time passes
 * in the page, so a page busy with long tasks gets it; an endless animation is waited for no longer than
 * STILL_WITHIN, as is a control that never stops. Returns whether it came to rest.
 * @param {import('playwright').Page} page
 * @param {number} [bound]
 * @returns {Promise<boolean>}
 */
export const untilStill = (page, bound = STILL_WITHIN) => page.evaluate(async (bound) => {
  const el = document.activeElement;
  if (!el || el === document.body) return true;
  const end = performance.now() + bound;
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const boxOf = () => {
    const r = el.getBoundingClientRect();
    return [r.left, r.top, r.right, r.bottom];
  };
  // Those that end: on the control or a box around it, running or about to start
  const moving = () => document.getAnimations().filter((animation) => {
    const target = animation.effect?.target;
    return target instanceof Element && target.contains(el) && /running|pending/.test(animation.playState)
      && Number.isFinite(animation.effect.getComputedTiming().endTime);
  });
  let before = null;
  let still = 0;
  while (performance.now() < end) {
    await frame();
    const now = boxOf();
    still = before && now.every((edge, i) => Math.abs(edge - before[i]) < 0.5) ? still + 1 : 0;
    before = now;
    if (still >= 2 && moving().length === 0) return true;
  }
  return false;
}, bound);

/**
 * Opens a page in a context of its own. With `blockScripts` no script file arrives, so the page
 * stays as the server sent it, which is what a reader sees until React has hydrated it. What the
 * page throws or logs as a warning or an error is added to `problems`.
 */
async function open(browser, base, path, { width = 1280, height = 800, theme = 'light', reducedMotion = 'no-preference', javaScriptEnabled = true, clipboard = false, blockScripts = false, init, problems = [] } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion, javaScriptEnabled, colorScheme: theme });
  await context.addInitScript((t) => localStorage.setItem('theme', t), theme);
  if (init) await context.addInitScript(init);
  await context.route(/analytics\.ahrefs\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  if (clipboard) await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  if (blockScripts) await context.route(/\.js(\?|$)/, (route) => route.abort());
  const page = await context.newPage();
  page.on('pageerror', (error) => problems.push(`the page throws: ${error.message.replace(/\s+/g, ' ').slice(0, 160)}`));
  page.on('console', (message) => {
    // A preload used late and a failed request are for the layout pass, which reads them right
    if (!/^(warning|error)$/.test(message.type()) || /^(Failed to load resource|The resource \S+ was preloaded)/.test(message.text())) return;
    problems.push(`console ${message.type()}: ${message.text().replace(/\s+/g, ' ').slice(0, 160)}`);
  });
  await page.goto(base + path, { waitUntil: 'load', timeout: 60_000 });
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
  await page.evaluate(() => document.fonts?.ready);
  // A key pressed before React hydrates the header does nothing, which would read as a broken
  // control on a busy machine. React marks a hydrated element with a __reactProps$ key.
  if (javaScriptEnabled && !blockScripts) {
    await page.waitForFunction(() => {
      const el = document.querySelector('header button');
      return !el || Object.keys(el).some((key) => key.startsWith('__reactProps$'));
    }, null, { timeout: 20_000 }).catch(() => {});
  }
  return page;
}

/**
 * Waits until React has hydrated the control (it carries a __reactProps$ key from then on), and
 * the page has done the work that follows, which takes seconds on a slow machine (the rest of the
 * hydration, the effects): a key pressed or a place measured before that tests the server markup,
 * not the page. A locator that matches no element, or several, is a wrong
 * selector, and is reported as that, not as a control React did not hydrate.
 */
export async function untilHydrated(locator, timeout = 30_000) {
  const count = await locator.count();
  if (count !== 1) throw new Error(`${count ? `${count} elements match` : 'no element matches'} ${locator}, not one control`);
  try {
    await locator.evaluate((el, ms) => new Promise((resolve, reject) => {
      const start = performance.now();
      const check = () => {
        if (Object.keys(el).some((key) => key.startsWith('__reactProps$'))) resolve();
        else if (performance.now() - start > ms) reject(new Error('timeout'));
        else setTimeout(check, 100);
      };
      check();
    }), timeout);
  } catch {
    throw new Error(`React did not hydrate the control within ${timeout / 1000}s`);
  }
  await rest(locator.page(), 150);
}

/** Runs in the page: the focused element, what it is called, and where it sits */
function focusState() {
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return { none: true };
  const name = `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
  const inFooter = Boolean(el.closest('footer'));
  const inHeader = Boolean(el.closest('header'));
  if (el.tagName === 'IFRAME') return { name, iframe: true, inFooter, inHeader };

  // The opacities around it, read in Node by seenOpacity: a control in a block that is still
  // fading in, or a hidden radio drawn by its label
  const layers = [];
  for (let p = el; p; p = p.parentElement) layers.push({ tag: p.tagName, type: p.type ?? '', opacity: Number(getComputedStyle(p).opacity) });

  // Bars that stay on screen while the page scrolls under them, other than the one holding focus
  // and the ones inside it (a sticky table head in a scroll box)
  window.__auditBars ??= [...document.querySelectorAll('body *')].filter((candidate) => /^(sticky|fixed)$/.test(getComputedStyle(candidate).position));
  const bars = [];
  for (const candidate of window.__auditBars) {
    const s = getComputedStyle(candidate);
    if (!candidate.isConnected || candidate.contains(el) || el.contains(candidate) || s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) < 0.05) continue;
    const r = candidate.getBoundingClientRect();
    if (r.width > 2 && r.height > 2) bars.push(r);
  }
  const box = el.getBoundingClientRect();
  const inOverlay = Boolean(el.closest('[role=dialog], [role=menu], [role=listbox], [popover]'));
  let obscured = false;
  if (!inOverlay && box.width > 0 && box.height > 0) {
    // Every sample point of the box's part on the screen is under a bar, or no part is on the
    // screen. The points spread over that part only: a box taller than the screen (a props table)
    // starts in view while most of it is below.
    const left = Math.max(box.left, 0);
    const right = Math.min(box.right, innerWidth);
    const top = Math.max(box.top, 0);
    const bottom = Math.min(box.bottom, innerHeight);
    obscured = true;
    if (right > left && bottom > top) {
      for (const fx of [0.1, 0.5, 0.9]) {
        for (const fy of [0.15, 0.5, 0.85]) {
          const x = left + (right - left) * fx;
          const y = top + (bottom - top) * fy;
          if (!bars.some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)) obscured = false;
        }
      }
    }
  }
  const editable = el.isContentEditable;
  // The same element as the stop before: Tab did not move
  const same = window.__auditPrevious === el;
  window.__auditPrevious = el;
  // What decides how a focus ring looks: the kind of control, its colors and the surface under it
  const painted = (color) => color && color !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(color);
  let surface = '';
  for (let p = el.parentElement; p && !surface; p = p.parentElement) {
    const bg = getComputedStyle(p).backgroundColor;
    if (painted(bg)) surface = bg;
  }
  const own = getComputedStyle(el).backgroundColor;
  const component = [...el.classList].find((c) => /^vane-[a-z-]+$/.test(c) && !/^vane-(text-run|squircle|field-focus|indicator-.*)$/.test(c)) ?? el.getAttribute('role') ?? '';
  return {
    name, layers, obscured, editable, inFooter, inHeader, inOverlay, same,
    // What keepsTab reads: a native date or time input takes one Tab stop per segment
    tag: el.tagName, type: typeof el.type === 'string' ? el.type : '',
    kind: `${el.tagName} ${component} ${el.dataset.appearance ?? ''} ${el.dataset.variant ?? ''} ${painted(own) ? own : ''} on ${surface}`,
    top: Math.round(box.top), bottom: Math.round(box.bottom),
  };
}

/** Device pixels that differ between two PNG screenshots of the same size, decoded in a blank page */
async function changedPixels(scratch, a, b) {
  return scratch.evaluate(async ([pa, pb]) => {
    const decode = async (data) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bitmap, 0, 0);
      return ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
    };
    const [da, db] = await Promise.all([decode(pa), decode(pb)]);
    let n = 0;
    for (let i = 0; i < da.length && i < db.length; i += 4) {
      if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 48) n++;
    }
    return n;
  }, [a.toString('base64'), b.toString('base64')]);
}

/**
 * Whether the focused control draws something around itself: focused and blurred screenshots of its
 * box and 6px around it differ. Only the part on the screen counts, at most 400px of it, which holds
 * the top edge of a ring around a tall box and a mark on a part in its middle (a slider's knob).
 */
async function ringShows(page, scratch, width, height) {
  // A screenshot with animations disabled runs a finite animation to its end, which can move the
  // control (the landing's split slider plays a hint when it scrolls into view), so the box is
  // measured after one
  await page.screenshot({ clip: { x: 0, y: 0, width: 1, height: 1 }, animations: 'disabled' });
  const box = await page.evaluate(() => document.activeElement.getBoundingClientRect().toJSON());
  const x = Math.max(0, box.x - 6);
  const y = Math.max(0, box.y - 6);
  const clip = { x, y, width: Math.min(box.x + box.width + 6, width) - x, height: Math.min(box.y + box.height + 6, height, y + 400) - y };
  if (clip.width < 4 || clip.height < 4) return true;
  const focused = await page.screenshot({ clip, animations: 'disabled' });
  await page.evaluate(() => { window.__auditFocus = document.activeElement; document.activeElement.blur(); });
  await settle(page);
  const blurred = await page.screenshot({ clip, animations: 'disabled' });
  await page.evaluate(() => window.__auditFocus.focus({ preventScroll: true }));
  await settle(page);
  return (await changedPixels(scratch, focused, blurred)) >= MIN_RING_PIXELS;
}

/**
 * Walks the page with Tab (forward, from the top) or Shift+Tab (back, from the footer). Every stop
 * is checked for the sticky bars and for opacity; with `rings`, also for a visible focus indicator.
 */
async function walk(browser, base, path, { width, theme = 'light', backward = false, rings = false }) {
  const height = 800;
  const page = await open(browser, base, path, { width, theme });
  const scratch = rings ? await page.context().newPage() : null;
  const issues = [];
  const tag = `${width}px${theme === 'dark' ? ' dark' : ''}${backward ? ' Shift+Tab' : ''}`;
  if (backward) {
    // From the start of the footer, backwards: the order a keyboard user takes back up the page
    const started = await page.evaluate(() => {
      const footer = document.querySelector('footer');
      if (!footer) return false;
      const start = document.createElement('span');
      start.tabIndex = -1;
      footer.prepend(start);
      start.focus();
      return true;
    });
    if (!started) { await page.context().close(); return issues; }
  } else {
    await page.mouse.move(0, 0);
  }

  const seenKinds = new Map();
  let stuck = 0;
  for (let i = 0; i < MAX_STOPS; i++) {
    const before = await page.evaluate(() => document.activeElement?.isContentEditable);
    // A code editor keeps Tab for indenting; Escape first is the way out it names
    if (before) await page.keyboard.press('Escape');
    await page.keyboard.press(backward ? 'Shift+Tab' : 'Tab');
    const at = await page.evaluate(focusState);
    if (at.none) {
      if (i === 0) continue;
      break;
    }
    if (backward ? at.inHeader : at.inFooter) break;
    if (at.iframe) continue;

    stuck = at.same ? stuck + 1 : 0;
    if (keepsTab(at, stuck)) {
      issues.push(`${tag}: keyboard: Tab does not get past ${at.name}`);
      break;
    }
    const opacity = seenOpacity(at.layers);
    if (opacity < MIN_FOCUS_OPACITY) issues.push(`${tag}: keyboard: ${at.name} takes focus at opacity ${opacity.toFixed(2)}`);
    if (at.obscured) {
      // A control that moves into view on focus (the skip link slides down) is measured where it stops, however
      // long a busy page makes it take
      await untilStill(page);
      const moved = await page.evaluate(focusState);
      if (moved.obscured) issues.push(`${tag}: keyboard: ${at.name} takes focus under the sticky header, at y ${moved.top}..${moved.bottom}`);
    }

    if (rings && !at.inOverlay) {
      const checked = seenKinds.get(at.kind) ?? 0;
      if (checked < RINGS_PER_KIND) {
        seenKinds.set(at.kind, checked + 1);
        await settle(page);
        // the stop may have scrolled; measure again after the scroll settled
        const now = await page.evaluate(focusState);
        if (!now.none && !now.iframe && !(await ringShows(page, scratch, width, height))) {
          issues.push(`${tag}: keyboard: ${at.name} shows no focus indicator`);
          seenKinds.set(at.kind, RINGS_PER_KIND);
        }
      }
    }
  }
  await page.context().close();
  return issues;
}

/** Enter on an "On this page" link: the next Tab goes into that section, not to the next link */
async function toc(browser, base, path) {
  const page = await open(browser, base, path);
  const hrefs = await page.evaluate(() => {
    const box = [...document.querySelectorAll('.lp-chrome')].find((el) => el.textContent.trim().startsWith('On this page'));
    return box ? [...box.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href')) : [];
  });
  const issues = [];
  // A section further down, so the jump scrolls
  const target = hrefs[Math.min(2, hrefs.length - 1)];
  if (target) {
    const link = page.locator(`.lp-chrome a[href="${target}"]`).last();
    await untilHydrated(link);
    await link.focus();
    await page.keyboard.press('Enter');
    await settle(page, 200);
    await page.keyboard.press('Tab');
    const result = await page.evaluate((id) => {
      const heading = document.getElementById(decodeURIComponent(id.slice(1)));
      const active = document.activeElement;
      const intoSection = Boolean(heading) && Boolean(heading.compareDocumentPosition(active) & Node.DOCUMENT_POSITION_FOLLOWING);
      const inToc = [...document.querySelectorAll('.lp-chrome')].some((el) => el.textContent.trim().startsWith('On this page') && el.contains(active));
      return { ok: intoSection && !inToc, active: `${active.tagName.toLowerCase()} "${(active.textContent || '').trim().slice(0, 30)}"` };
    }, target);
    if (!result.ok) issues.push(`toc: after Enter on "On this page" ${target}, Tab goes to ${result.active} instead of into the section`);
  }
  await page.context().close();
  return issues;
}

/** Copy buttons announce the copy in a live region and keep keyboard focus */
async function copy(browser, base, path) {
  const page = await open(browser, base, path, { clipboard: true });
  const issues = [];
  await page.evaluate(() => {
    window.__said = [];
    new MutationObserver((records) => {
      for (const record of records) {
        const el = record.target.nodeType === 1 ? record.target : record.target.parentElement;
        const live = el?.closest('[role=status], [role=alert], [aria-live]:not([aria-live=off])');
        if (live?.textContent.trim()) window.__said.push(live.textContent.trim());
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  // One button of each kind: a gallery thumbnail is inert, a picture of a block and not a control
  const candidates = await page.locator('main button:not([inert] *)').all();
  const kinds = new Set();
  for (const button of candidates) {
    const info = await button.evaluate((el) => ({
      name: (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' '),
      visible: el.checkVisibility({ visibilityProperty: true }),
    }));
    if (!info.visible || !/^copy\b|, copy$/i.test(info.name) || kinds.has(info.name)) continue;
    kinds.add(info.name);
    await untilHydrated(button);
    await page.evaluate(() => { window.__said = []; });
    await button.focus();
    await page.keyboard.press('Enter');
    // A copy that fetches first (Copy as Markdown) speaks later on a busy machine
    await page.waitForFunction(() => window.__said.length > 0, null, { timeout: 5_000 }).catch(() => {});
    const said = await page.evaluate(() => window.__said.length);
    const label = info.name.slice(0, 40);
    if (!said) issues.push(`copy: "${label}" copies without announcing it`);
    if (await page.evaluate(() => document.activeElement === document.body)) issues.push(`copy: "${label}" drops keyboard focus to the page`);
    if (kinds.size >= 4) break;
  }
  await page.context().close();
  return issues;
}

/**
 * The copy button of a token row (the visual token reference): Enter puts `var(--color-...)` of the
 * row's token on the clipboard, says "Copied" in a role="status" line and leaves focus on the
 * button, at 1280 and 375px. A few rows are pressed: the first, one in the middle and the last.
 */
export async function tokenCopy(browser, base, path) {
  const issues = [];
  for (const width of [1280, 375]) {
    const page = await open(browser, base, path, { width, clipboard: true });
    const buttons = page.locator('[data-token-row] button');
    const count = await buttons.count();
    if (!count) {
      await page.context().close();
      return issues;
    }
    await page.evaluate(() => {
      window.__said = [];
      new MutationObserver((records) => {
        for (const record of records) {
          const el = record.target.nodeType === 1 ? record.target : record.target.parentElement;
          const live = el?.closest('[role=status]');
          if (live?.textContent.trim()) window.__said.push(live.textContent.trim());
        }
      }).observe(document.body, { subtree: true, childList: true, characterData: true });
      const { clipboard } = navigator;
      const { writeText } = clipboard;
      clipboard.writeText = (text) => {
        window.__auditCopied = text;
        return writeText.call(clipboard, text);
      };
    });
    // The first, middle and last rows, and the first row named by its tokens.json path, which copies
    // its path (the ramp's steps, which came first, are named by their custom properties since 1.18)
    const pathRow = await buttons.evaluateAll((els) => els.findIndex((el) => !el.closest('[data-token-row]').dataset.tokenRow.startsWith('--')));
    for (const i of [...new Set([0, Math.floor(count / 2), count - 1, pathRow])].filter((n) => n >= 0)) {
      const button = buttons.nth(i);
      if (!(await button.evaluate((el) => el.checkVisibility({ visibilityProperty: true })))) continue;
      const token = await button.evaluate((el) => el.closest('[data-token-row]').dataset.tokenRow);
      const where = `token-copy: ${width}px: the copy button of ${token}`;
      await untilHydrated(button);
      const name = await button.evaluate((el) => (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' '));
      if (!/copy/i.test(name)) issues.push(`${where} is named "${name}", which does not say it copies`);
      await page.evaluate(() => { window.__said = []; window.__auditCopied = undefined; });
      await button.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => window.__auditCopied !== undefined && window.__said.length > 0, null, { timeout: REACTS_WITHIN }).catch(() => {});
      const after = await page.evaluate(() => ({
        copied: window.__auditCopied,
        said: window.__said,
        focus: document.activeElement?.closest('[data-token-row]')?.dataset.tokenRow ?? null,
        onButton: document.activeElement?.tagName === 'BUTTON',
      }));
      // A CSS name is copied as var(--name); a token with none (named by its tokens.json path) as its path
      const want = token.startsWith('--') ? `var(${token})` : token;
      if (after.copied === undefined) issues.push(`${where} copies nothing`);
      else if (after.copied.trim() !== want) issues.push(`${where} copies "${String(after.copied).slice(0, 60)}", not "${want}"`);
      if (!after.said.some((text) => /copied/i.test(text))) issues.push(`${where} does not say "Copied" in a status line${after.said.length ? ` (it says "${after.said[0].slice(0, 40)}")` : ''}`);
      if (!after.onButton || after.focus !== token) issues.push(`${where} loses keyboard focus`);
    }
    await page.context().close();
  }
  return issues;
}

/** The ten tokens of an appearance, as its table shows them */
const appearanceRows = (a) => [
  `text-${a}`, `bg-${a}`, `bg-hover-${a}`, `bg-active-${a}`, `bg-filled-${a}`, `bg-filled-hover-${a}`,
  `bg-filled-active-${a}`, `text-filled-${a}`, `border-${a}`, `focus-${a}`,
].map((name) => `--color-${name}`);
const APPEARANCES = ['primary', 'secondary', 'tertiary', 'accent', 'success', 'danger', 'warning', 'info'];

/**
 * Idle time (ms, see `within`) a reference block gets to show what its URL names once React has
 * hydrated it: it reads `location.search` only then, so the server markup shows no choice
 */
const SHOWS_URL_STATE_WITHIN = 15_000;

/** Runs in the page: whether the appearance block shows the ten rows of `want`, with its radio checked */
function appearanceShown({ want, rows }) {
  const block = document.querySelector('[data-reference="color-appearances"]');
  if (!block) return false;
  const shown = [...block.querySelectorAll('[data-token-row]')]
    .filter((r) => r.checkVisibility({ visibilityProperty: true })).map((r) => r.dataset.tokenRow);
  return block.querySelector('input[type=radio]:checked')?.value === want
    && shown.length === rows.length && rows.every((t) => shown.includes(t));
}

/**
 * The appearance chosen above the token table of the reference (`data-reference="color-appearances"`)
 * goes into the URL (`?appearance=accent`), shows that appearance's ten rows, survives Back from
 * another page, and a URL that names one opens on it
 */
export async function appearanceChoice(browser, base, path) {
  const page = await open(browser, base, path);
  const block = page.locator('[data-reference="color-appearances"]');
  if (!(await block.count())) {
    await page.context().close();
    return [];
  }
  const issues = [];
  /** The appearance whose ten rows the block shows, or what it shows instead */
  const state = (p) => p.evaluate(({ appearances, rows }) => {
    const shown = [...document.querySelectorAll('[data-reference="color-appearances"] [data-token-row]')]
      .filter((r) => r.checkVisibility({ visibilityProperty: true })).map((r) => r.dataset.tokenRow);
    const one = appearances.find((a) => rows[a].length === shown.length && rows[a].every((t) => shown.includes(t)));
    const checked = document.querySelector('[data-reference="color-appearances"] input[type=radio]:checked');
    return { appearance: one ?? null, shown: shown.length, checked: checked?.value ?? null, search: location.search };
  }, { appearances: APPEARANCES, rows: Object.fromEntries(APPEARANCES.map((a) => [a, appearanceRows(a)])) });

  const start = await state(page);
  if (!start.appearance) issues.push(`appearance-choice: the table shows ${start.shown} rows, not the ten of one appearance`);
  const target = start.appearance === 'accent' ? 'success' : 'accent';
  const radio = block.locator(`input[type=radio][value="${target}"]`);
  if ((await radio.count()) !== 1) {
    issues.push(`appearance-choice: no radio for ${target} above the table`);
    await page.context().close();
    return issues;
  }
  await untilHydrated(radio);
  const label = radio.locator('xpath=ancestor::label[1]');
  if (await label.count()) await label.click();
  else await radio.check();
  await page.waitForFunction((t) => new URLSearchParams(location.search).get('appearance') === t, target, { timeout: REACTS_WITHIN }).catch(() => {});
  await settle(page, 100);
  const chosen = await state(page);
  if (new URLSearchParams(chosen.search).get('appearance') !== target) issues.push(`appearance-choice: choosing ${target} does not put ?appearance=${target} in the URL (${chosen.search || 'no query'})`);
  if (chosen.appearance !== target) issues.push(`appearance-choice: choosing ${target} shows ${chosen.appearance ?? `${chosen.shown} rows`}, not its table`);

  await page.goto(new URL('/', base).href, { waitUntil: 'load', timeout: 60_000 });
  await page.goBack({ waitUntil: 'load' });
  await page.locator('[data-reference="color-appearances"]').waitFor({ timeout: 15_000 });
  // The block reads the URL once React has hydrated it: the server markup shows the default
  await untilHydrated(radio);
  await within(page, SHOWS_URL_STATE_WITHIN, appearanceShown, { want: target, rows: appearanceRows(target) });
  const back = await state(page);
  if (back.appearance !== target || back.checked !== target) issues.push(`appearance-choice: Back from another page shows ${back.appearance ?? `${back.shown} rows`} (${back.checked ?? 'nothing'} checked) instead of ${target}`);
  await page.context().close();

  const linked = await open(browser, base, `${path}${path.includes('?') ? '&' : '?'}appearance=info`);
  await untilHydrated(linked.locator('[data-reference="color-appearances"] input[type=radio]').first());
  await within(linked, SHOWS_URL_STATE_WITHIN, appearanceShown, { want: 'info', rows: appearanceRows('info') });
  const opened = await state(linked);
  if (opened.appearance !== 'info' || opened.checked !== 'info') issues.push(`appearance-choice: a link with ?appearance=info opens on ${opened.appearance ?? `${opened.shown} rows`} (${opened.checked ?? 'nothing'} checked)`);
  await linked.context().close();
  return issues;
}

/** Runs in the page: the rows of the all-tokens list, shown and hidden, with their text */
function allTokensState() {
  const root = document.querySelector('[data-reference="all-tokens"]');
  const rows = [...root.querySelectorAll('[data-token-row]')];
  const on = (r) => r.checkVisibility({ visibilityProperty: true });
  const field = root.querySelector('input[type=search], [role=searchbox]');
  /** The words of a row's group that are no row's: its label and its description */
  const groupTexts = new Map();
  const groupText = (row) => {
    const group = row.closest('[data-token-group]');
    if (!group) return '';
    if (!groupTexts.has(group)) {
      const walker = document.createTreeWalker(group, NodeFilter.SHOW_TEXT);
      let text = '';
      for (let node = walker.nextNode(); node; node = walker.nextNode()) if (!node.parentElement.closest('[data-token-row]')) text += ` ${node.textContent}`;
      groupTexts.set(group, text.replace(/\s+/g, ' ').trim().toLowerCase());
    }
    return groupTexts.get(group);
  };
  return {
    shown: rows.filter(on).map((r) => r.dataset.tokenRow),
    shownText: rows.filter(on).map((r) => r.textContent.toLowerCase()),
    shownGroupText: rows.filter(on).map(groupText),
    hidden: rows.filter((r) => !on(r)).map((r) => [r.dataset.tokenRow, r.textContent.toLowerCase(), groupText(r)]),
    field: field?.value ?? null,
    search: location.search,
  };
}

/**
 * Words a reader types into the All Tokens search for what a token does, with rows each must show
 * (by the name the list gives them) and the groups whose rows it may show besides those that hold
 * the word. A token's own text rarely says "padding" or "elevation": the search finds those by the
 * group's description and by words that mean the same.
 */
export const ALL_TOKENS_SYNONYMS = [
  { q: 'padding', rows: ['spacing.4'], groups: ['spacing'] },
  { q: 'gap', rows: ['spacing.4'], groups: ['spacing'] },
  { q: 'radius', rows: ['radius.surface.md', 'radius.control.md'], groups: ['radius'] },
  { q: 'corner', rows: ['radius.surface.md', 'radius.control.md'], groups: ['radius'] },
  { q: 'height', rows: ['controlHeight.md'], groups: ['height', 'typography'] },
  { q: 'button', rows: ['controlHeight.md'], groups: ['height', 'radius', 'spacing'] },
  { q: 'line height', rows: ['--lh-base', 'typography.text.md.base'], groups: ['typography'] },
  { q: 'shadow', rows: ['--shadow-raised'], groups: ['shadow'] },
  { q: 'elevation', rows: ['--shadow-raised', '--shadow-overlay', '--shadow-dialog'], groups: ['shadow'] },
  { q: 'card', rows: ['--shadow-raised', 'radius.surface.md'], groups: ['shadow', 'radius', 'spacing'] },
];

/**
 * Runs in the page: whether the all-tokens field holds `q` and the list has narrowed for it (a row
 * may show for its group's description or a word that means the same, so not every shown row holds it)
 */
function allTokensFiltered(q) {
  const root = document.querySelector('[data-reference="all-tokens"]');
  const field = root?.querySelector('input[type=search], [role=searchbox]');
  if (!field || field.value !== q) return false;
  const rows = [...root.querySelectorAll('[data-token-row]')];
  const on = (r) => r.checkVisibility({ visibilityProperty: true });
  return rows.some((r) => !on(r)) && rows.some(on);
}

/** Records what live regions say from now on, with how politely, in window.__said */
function listenToLiveRegions() {
  window.__said = [];
  const politeness = (el) => {
    const region = el?.closest('[aria-live], [role=status], [role=alert], [role=log]');
    if (!region) return null;
    const live = region.getAttribute('aria-live');
    if (live) return live;
    return region.getAttribute('role') === 'alert' ? 'assertive' : 'polite';
  };
  new MutationObserver((records) => {
    for (const record of records) {
      const el = record.target.nodeType === 1 ? record.target : record.target.parentElement;
      const how = politeness(el);
      if (how && how !== 'off') {
        const region = el.closest('[aria-live], [role=status], [role=alert], [role=log]');
        if (region.textContent.trim()) window.__said.push({ text: region.textContent.trim(), how });
      }
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
}

/**
 * The all-tokens list (`data-reference="all-tokens"`): typing in its search field filters the rows
 * by name, value and description as the reader types, and says how many show in a polite live
 * region; the group choice shows exactly one group's rows; both go into the URL (`?q=`, `?group=`),
 * survive Back from another page, and a link with them opens filtered
 */
export async function allTokensSearch(browser, base, path) {
  const page = await open(browser, base, path);
  const block = page.locator('[data-reference="all-tokens"]');
  if (!(await block.count())) {
    await page.context().close();
    return [];
  }
  const { REFERENCE_TOKENS, allTokenGroups, allTokenRows, tokenColor, tokenGroupOf, tokenLeaves } = await import('./audit-site.mjs');
  const issues = [];
  const field = block.locator('input[type=search], [role=searchbox]');
  if ((await field.count()) !== 1) {
    await page.context().close();
    return [`all-tokens: ${(await field.count()) ? 'more than one search field' : 'no search field'} above the list`];
  }
  await untilHydrated(field);
  const named = await field.evaluate((el) => Boolean(el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')));
  if (!named) issues.push('all-tokens: the search field has no label');
  const start = await page.evaluate(allTokensState);
  if (start.hidden.length) issues.push(`all-tokens: ${start.hidden.length} rows are hidden before the reader searches`);
  await page.evaluate(listenToLiveRegions);

  // A word of a description that its own row's name does not hold, and that few rows hold
  const rowsOf = allTokenRows(REFERENCE_TOKENS);
  const described = tokenLeaves(REFERENCE_TOKENS).find((leaf) => leaf.path === 'opacity.disabled');
  const describedName = described.css ?? described.path;
  const words = described.description.toLowerCase().match(/[a-z]{5,}/g).filter((w) => !describedName.toLowerCase().includes(w));
  const allText = tokenLeaves(REFERENCE_TOKENS).map((leaf) => `${leaf.css ?? leaf.path} ${leaf.description ?? ''}`.toLowerCase());
  const word = words.sort((a, b) => allText.filter((t) => t.includes(a)).length - allText.filter((t) => t.includes(b)).length)[0];
  // A step of the neutral ramp is found by the custom property the stylesheet declares for it
  // (a tuned one, --color-neutral-475, where the file has it)
  const ramp = tokenLeaves(REFERENCE_TOKENS).filter((leaf) => leaf.path.startsWith('palette.'));
  const rampStep = ramp.find((leaf) => leaf.path === 'palette.neutral.475') ?? ramp[0];
  const queries = [
    { by: 'name', q: 'duration-slow', rows: ['--transition-duration-slow'], groups: [] },
    { by: 'name', q: rampStep.css, rows: [rampStep.css], groups: [] },
    { by: 'value', q: tokenColor('light', '--color-chart-1', REFERENCE_TOKENS).hex, rows: ['--color-chart-1'], groups: [] },
    { by: 'description', q: word, rows: [describedName], groups: [] },
    ...ALL_TOKENS_SYNONYMS.map((s) => ({ by: 'word for what it does', ...s })),
  ];
  for (const { by, q, rows: want, groups: near } of queries) {
    await field.fill('');
    await page.evaluate(() => { window.__said = []; });
    await field.focus();
    await page.keyboard.type(q, { delay: 20 });
    // Until every row it must find shows and the list has hidden some
    await page.waitForFunction((names) => {
      const root = document.querySelector('[data-reference="all-tokens"]');
      const rows = [...root.querySelectorAll('[data-token-row]')];
      const on = (r) => r.checkVisibility({ visibilityProperty: true });
      return rows.some((r) => !on(r)) && names.every((name) => rows.some((r) => r.dataset.tokenRow === name && on(r)));
    }, want, { timeout: REACTS_WITHIN }).catch(() => {});
    await settle(page, 300);
    const now = await page.evaluate(allTokensState);
    const where = `all-tokens: typing "${q}" (a ${by})`;
    const lower = q.toLowerCase();
    const missing = want.filter((name) => !now.shown.includes(name));
    if (missing.length) issues.push(`${where} does not show ${missing.join(', ')}`);
    if (!now.hidden.length) issues.push(`${where} hides no row: the search does not narrow the list`);
    // A row may show for the query when it holds it, when its group's label or description does,
    // or when it is in a group the word stands for
    const stray = now.shown.filter((name, i) => !now.shownText[i].includes(lower) && !now.shownGroupText[i].includes(lower)
      && !near.includes(tokenGroupOf(rowsOf.get(name)?.[0] ?? '')));
    if (stray.length) issues.push(`${where} still shows ${stray.length} rows without it, such as ${stray[0]}`);
    const missed = now.hidden.filter(([, text, groupText]) => text.includes(lower) || groupText.includes(lower));
    if (missed.length) issues.push(`${where} hides ${missed.length} rows that hold it or whose group does, such as ${missed[0][0]}`);
    if (new URLSearchParams(now.search).get('q') !== q) issues.push(`${where} does not put ?q=${q} in the URL (${now.search || 'no query'})`);
    const said = await page.evaluate(() => window.__said);
    const count = new RegExp(`(^|\\D)${now.shown.length}(\\D|$)`);
    const told = said.filter((s) => count.test(s.text));
    if (!told.length) issues.push(`${where} does not say how many tokens show (${now.shown.length}) in a live region${said.length ? ` (it says "${said.at(-1).text.slice(0, 40)}")` : ''}`);
    else if (told.every((s) => s.how === 'assertive')) issues.push(`${where} says the count in an assertive live region, which interrupts the reader at every key`);
  }

  // The group choice: a select or a set of radios in the block, outside the search field
  await field.fill('');
  await settle(page, 300);
  const groups = allTokenGroups(REFERENCE_TOKENS);
  const groupOfRow = (name) => tokenGroupOf(rowsOf.get(name)?.[0] ?? '');
  const select = block.locator('select');
  const radios = block.locator('input[type=radio]');
  const options = (await select.count())
    ? await select.first().evaluate((el) => [...el.options].map((o) => o.value))
    : await radios.evaluateAll((els) => els.map((el) => el.value));
  if (options.length < 2) issues.push('all-tokens: no group choice above the list');
  let chosen = null;
  for (const value of [...new Set([options[1], options.at(-1)])].filter(Boolean)) {
    if (await select.count()) await select.first().selectOption(value);
    else {
      const radio = block.locator(`input[type=radio][value="${value}"]`).first();
      const label = radio.locator('xpath=ancestor::label[1]');
      if (await label.count()) await label.click(); else await radio.check();
    }
    await page.waitForFunction(() => new URLSearchParams(location.search).has('group'), null, { timeout: REACTS_WITHIN }).catch(() => {});
    await settle(page, 300);
    const now = await page.evaluate(allTokensState);
    const where = `all-tokens: choosing the group "${value}"`;
    const shownGroups = [...new Set(now.shown.map(groupOfRow))];
    if (shownGroups.length !== 1) issues.push(`${where} shows rows of ${shownGroups.length ? shownGroups.join(', ') : 'no group'}, not of one group`);
    else {
      const want = groups.get(shownGroups[0]);
      if (want.length !== now.shown.length) issues.push(`${where} shows ${now.shown.length} of the ${want.length} rows of ${shownGroups[0]}`);
    }
    if (!new URLSearchParams(now.search).get('group')) issues.push(`${where} does not put ?group= in the URL (${now.search || 'no query'})`);
    chosen = { value, state: now };
  }

  // Back from another page keeps the search and the group; a link with them opens filtered
  if (chosen?.state.shown.length) {
    const q = chosen.state.shown[0].slice(-6);
    await field.fill('');
    await field.focus();
    await page.keyboard.type(q, { delay: 20 });
    await page.waitForFunction((query) => new URLSearchParams(location.search).get('q') === query, q, { timeout: REACTS_WITHIN }).catch(() => {});
    await settle(page, 300);
    const before = await page.evaluate(allTokensState);
    await page.goto(new URL('/', base).href, { waitUntil: 'load', timeout: 60_000 });
    await page.goBack({ waitUntil: 'load' });
    await page.locator('[data-reference="all-tokens"]').waitFor({ timeout: 15_000 });
    // The list reads ?q= and ?group= once React has hydrated it: the server markup shows them all
    await untilHydrated(field);
    await within(page, SHOWS_URL_STATE_WITHIN, allTokensFiltered, q);
    const back = await page.evaluate(allTokensState);
    const params = new URLSearchParams(back.search);
    if (params.get('q') !== q || params.get('group') !== chosen.value) issues.push(`all-tokens: Back from another page loses the search or the group (${back.search || 'no query'})`);
    if (back.field !== q) issues.push(`all-tokens: Back from another page empties the search field (it holds "${back.field ?? ''}", not "${q}")`);
    if (back.shown.length !== before.shown.length || back.shown.some((name, i) => name !== before.shown[i])) issues.push(`all-tokens: Back from another page shows ${back.shown.length} rows, not the ${before.shown.length} it showed`);
  }
  await page.context().close();

  const linked = await open(browser, base, `${path}${path.includes('?') ? '&' : '?'}q=duration-slow`);
  await untilHydrated(linked.locator('[data-reference="all-tokens"]').locator('input[type=search], [role=searchbox]'));
  await within(linked, SHOWS_URL_STATE_WITHIN, allTokensFiltered, 'duration-slow');
  const opened = await linked.evaluate(allTokensState);
  if (opened.field !== 'duration-slow') issues.push(`all-tokens: a link with ?q=duration-slow opens with "${opened.field ?? ''}" in the search field`);
  if (!opened.shown.includes('--transition-duration-slow') || opened.shownText.some((text) => !text.includes('duration-slow'))) issues.push(`all-tokens: a link with ?q=duration-slow opens on ${opened.shown.length} rows, not the ones that hold it`);
  await linked.context().close();
  return issues;
}

/** Runs in the page: where everything in the motion block is drawn, to tell whether something moved */
function motionSnapshot() {
  return [...document.querySelectorAll('[data-reference="motion-tokens"] *')].map((el) => {
    const r = el.getBoundingClientRect();
    return `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)},${getComputedStyle(el).transform},${getComputedStyle(el).opacity}`;
  }).join('|');
}

/**
 * The motion block (`data-reference="motion-tokens"`): nothing in it moves on its own; each Play
 * button moves something and keeps keyboard focus, and each measured duration runs as long as it
 * says. With reduced motion a Play button is gone or says the motion is off, and moves nothing.
 */
export async function motionPlay(browser, base, path) {
  const issues = [];
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const page = await open(browser, base, path, { reducedMotion });
    const block = page.locator('[data-reference="motion-tokens"]');
    if (!(await block.count())) {
      await page.context().close();
      return issues;
    }
    const reduced = reducedMotion === 'reduce';
    const at = reduced ? 'with reduced motion' : 'with motion';
    const still = await page.evaluate(motionSnapshot);
    await page.waitForTimeout(700);
    if ((await page.evaluate(motionSnapshot)) !== still) issues.push(`motion-play: ${at}, something in the motion block moves before any button is pressed`);
    const buttons = block.getByRole('button', { name: /play/i });
    const count = await buttons.count();
    if (!count && !reduced) issues.push('motion-play: the motion block has no Play button');
    for (let i = 0; i < Math.min(count, 3); i++) {
      const button = buttons.nth(i);
      const name = await button.evaluate((el) => (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' '));
      if (reduced && !/\boff\b|reduced/i.test(name)) issues.push(`motion-play: with reduced motion the button "${name}" is there and does not say the motion is off`);
      await untilHydrated(button);
      const before = await page.evaluate(motionSnapshot);
      await button.focus();
      await page.keyboard.press('Enter');
      let moved = false;
      for (const end = Date.now() + 1_500; !moved && Date.now() < end;) {
        await page.waitForTimeout(40);
        moved = (await page.evaluate(motionSnapshot)) !== before;
      }
      if (reduced && moved) issues.push(`motion-play: with reduced motion pressing "${name}" moves something`);
      if (!reduced && !moved) issues.push(`motion-play: pressing "${name}" moves nothing`);
      if (!(await button.evaluate((el) => el === document.activeElement))) issues.push(`motion-play: ${at}, pressing "${name}" loses keyboard focus`);
      await page.waitForTimeout(400);
    }
    if (!reduced) {
      // With motion on, each duration the block draws runs as long as its value
      const durations = await block.evaluate((root) => [...root.querySelectorAll('[data-measure="duration"]')].map((el) => {
        const s = getComputedStyle(el);
        const css = (s.animationName && s.animationName !== 'none' ? s.animationDuration : s.transitionDuration).split(',')[0].trim();
        return { token: el.dataset.token, value: Number(el.dataset.value), ms: /ms$/.test(css) ? parseFloat(css) : parseFloat(css) * 1000 };
      }));
      for (const d of durations) if (Math.abs(d.ms - d.value) > 0.5) issues.push(`motion-play: ${d.token} moves in ${d.ms}ms, not its ${d.value}ms`);
    }
    await page.context().close();
  }
  return issues;
}

/** The theme button exposes whether the dark theme is on, and keeps that name when pressed */
async function themeToggle(browser, base, path) {
  const page = await open(browser, base, path);
  const button = page.locator('header button[aria-label*="theme" i]').first();
  if (!(await button.count())) { await page.context().close(); return []; }
  const state = () => button.evaluate((el) => ({ pressed: el.getAttribute('aria-pressed'), theme: document.documentElement.dataset.theme, name: el.getAttribute('aria-label') }));
  await untilHydrated(button);
  const before = await state();
  await button.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction((theme) => document.documentElement.dataset.theme !== theme, before.theme, { timeout: 5_000 }).catch(() => {});
  await settle(page);
  const after = await state();
  await page.context().close();
  if (before.theme === after.theme) return ['theme-toggle: Enter on the theme button does not change the theme'];
  if (before.pressed === null || after.pressed === null || before.pressed === after.pressed) {
    return [`theme-toggle: the theme button tells a screen reader nothing about the theme it switched to (aria-pressed ${before.pressed} then ${after.pressed})`];
  }
  return [];
}

/** Tab in a code editor either moves on, or the editor says how to leave, and that way works */
async function editor(browser, base, path) {
  const page = await open(browser, base, path);
  const content = page.locator('[contenteditable=true][role=textbox]').first();
  if (!(await content.count())) { await page.context().close(); return []; }
  await content.focus();
  const code = () => content.evaluate((el) => el.textContent);
  const original = await code();
  await page.keyboard.press('Tab');
  const issues = [];
  const stays = await page.evaluate(() => document.activeElement.isContentEditable);
  if (stays) {
    const hint = await page.evaluate(() => (document.activeElement.getAttribute('aria-describedby') ?? '')
      .split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' '));
    if (!/\besc/i.test(hint)) issues.push('editor: Tab stays in the code editor and nothing tells the user how to leave it');
    const visible = await page.evaluate((text) => [...document.querySelectorAll('main *')].some((el) => el.children.length === 0 && el.textContent.trim() === text.trim() && el.checkVisibility()), hint);
    if (hint && !visible) issues.push('editor: the way out of the code editor is only told to screen readers, not shown');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    if (await page.evaluate(() => document.activeElement.isContentEditable)) issues.push('editor: Escape, then Tab, does not leave the code editor');
  }
  if (stays && (await code()) === original) issues.push('editor: Tab neither indents nor leaves the code editor');
  await page.context().close();
  return issues;
}

/** At 375px the header menu marks the section of the page it is on */
async function phoneMenu(browser, base, path) {
  const page = await open(browser, base, path, { width: 375 });
  const trigger = page.locator('header button[aria-label="Open menu"]');
  if (!(await trigger.count())) { await page.context().close(); return []; }
  await untilHydrated(trigger);
  await trigger.click();
  if (!(await within(page, 15_000, () => document.querySelector('[role=menu] [role=menuitem]')?.checkVisibility()))) {
    await page.context().close();
    return ['phone-menu: "Open menu" opens no menu'];
  }
  const items = await page.evaluate(() => [...document.querySelectorAll('[role=menu] [role=menuitem]')]
    .map((item) => ({ href: item.getAttribute('href'), current: item.getAttribute('aria-current') })));
  await page.context().close();
  const pathname = new URL(base + path).pathname;
  const expected = items.map((i) => i.href).filter((href) => href && (pathname === href || pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];
  const marked = items.filter((i) => i.current && i.current !== 'false').map((i) => i.href);
  if (expected && (marked.length !== 1 || marked[0] !== expected)) {
    return [`phone-menu: the header menu marks ${marked.length ? marked.join(', ') : 'nothing'} as current instead of ${expected}`];
  }
  return [];
}

/** The docs sidebar (1280px) and the phone docs menu (375px) show the current page's link */
async function sidebar(browser, base, path) {
  const issues = [];
  let page = await open(browser, base, path, { width: 1280 });
  const current = page.locator('nav[aria-label=Documentation] [aria-current]:not([aria-current=false])').first();
  if (await current.count()) {
    await untilHydrated(current);
    // Effects run once the whole page has hydrated, which takes a while on a long docs page
    await within(page, 15_000, () => {
      const nav = document.querySelector('nav[aria-label=Documentation]');
      const c = nav.querySelector('[aria-current]:not([aria-current=false])').getBoundingClientRect();
      const n = nav.getBoundingClientRect();
      return c.top >= Math.max(n.top, 0) - 1 && c.bottom <= Math.min(n.bottom, innerHeight) + 1;
    });
  }
  const desk = await page.evaluate(() => {
    const nav = document.querySelector('nav[aria-label=Documentation]');
    const current = nav?.querySelector('[aria-current]:not([aria-current=false])');
    if (!nav || !current) return null;
    const n = nav.getBoundingClientRect();
    const c = current.getBoundingClientRect();
    const top = Math.max(n.top, 0);
    const bottom = Math.min(n.bottom, innerHeight);
    return { name: current.textContent.trim(), inView: c.top >= top - 1 && c.bottom <= bottom + 1, y: Math.round(c.top), scrollY: Math.round(scrollY) };
  });
  if (desk && !desk.inView) issues.push(`sidebar: 1280px: the current page "${desk.name}" is out of the sidebar's view, at y ${desk.y}`);
  if (desk && desk.scrollY !== 0) issues.push(`sidebar: 1280px: showing the current page scrolled the page itself to y ${desk.scrollY}`);
  await page.context().close();
  if (!desk) return issues;

  page = await open(browser, base, path, { width: 375 });
  // The phone docs menu: the button named "Menu" that opens a dialog, in the bar above the page's
  // content. A demo in the content can have a button named "Menu" too (the Menu page's trigger,
  // which opens a menu), and one that opens a demo dialog comes after the bar.
  const menu = page.getByRole('button', { name: 'Menu', exact: true }).and(page.locator('[aria-haspopup=dialog]')).first();
  if (!(await menu.count())) {
    if (!(await page.locator('nav[aria-label=Documentation]').first().isVisible())) {
      issues.push('sidebar: 375px: the docs sidebar is hidden and no button named "Menu" opens it in a dialog (aria-haspopup="dialog")');
    }
  } else {
    await untilHydrated(menu);
    await menu.click();
    if (!(await within(page, 15_000, () => document.querySelector('[role=dialog] nav [aria-current]')?.checkVisibility()))) {
      await page.context().close();
      return [...issues, 'sidebar: 375px: "Menu" opens no docs menu that marks the current page'];
    }
    await settle(page, 100);
    const phone = await page.evaluate(() => {
      const nav = document.querySelector('[role=dialog] nav');
      const current = nav.querySelector('[aria-current]:not([aria-current=false])');
      const n = nav.getBoundingClientRect();
      const c = current.getBoundingClientRect();
      return { name: current.textContent.trim(), inView: c.top >= Math.max(n.top, 0) - 1 && c.bottom <= Math.min(n.bottom, innerHeight) + 1, y: Math.round(c.top) };
    });
    if (!phone.inView) issues.push(`sidebar: 375px: the phone docs menu opens with the current page "${phone.name}" out of view, at y ${phone.y}`);
  }
  await page.context().close();
  return issues;
}

/** A category chosen in the blocks gallery goes into the URL, and Back from a block brings it back */
async function galleryFilter(browser, base, path) {
  const page = await open(browser, base, path);
  const group = page.locator('[role=group][aria-label="Filter by category"]');
  if (!(await group.count())) { await page.context().close(); return []; }
  const issues = [];
  const chips = group.locator('button');
  const chip = chips.nth(Math.min(2, (await chips.count()) - 1));
  const label = (await chip.textContent()).trim();
  await untilHydrated(chip);
  await chip.click();
  await settle(page, 100);
  const state = () => page.evaluate(() => ({
    y: Math.round(scrollY),
    search: location.search,
    pressed: document.querySelector('[aria-label="Filter by category"] [aria-pressed=true]')?.textContent.trim(),
    status: document.querySelector('main [role=status]')?.textContent.trim(),
  }));
  const chosen = await state();
  if (chosen.pressed !== label) issues.push(`gallery-filter: pressing "${label}" does not press it`);
  if (!chosen.search) issues.push(`gallery-filter: the category "${label}" is not in the URL`);
  // The last card shown, scrolled to, so Back has a place in the list to come back to
  const card = page.locator('main h2 a[href^="/blocks/"]').last();
  await card.scrollIntoViewIfNeeded();
  await settle(page, 200);
  const before = await state();
  const href = await card.getAttribute('href');
  await card.click();
  await page.waitForURL((url) => url.pathname === href, { timeout: 15_000 });
  await page.goBack();
  await page.waitForURL((url) => url.pathname === path, { timeout: 15_000 });
  await page.locator('[role=group][aria-label="Filter by category"]').waitFor();
  await settle(page, 300);
  const back = await state();
  if (back.pressed !== chosen.pressed || back.status !== chosen.status) {
    issues.push(`gallery-filter: Back from a block shows "${back.pressed}" (${back.status}) instead of "${chosen.pressed}" (${chosen.status})`);
  } else if (Math.abs(back.y - before.y) > 40) {
    issues.push(`gallery-filter: Back from a block scrolls the gallery to y ${back.y} instead of ${before.y}`);
  }
  await page.context().close();
  return issues;
}

/** Whether the path is the page of one block, not a list of blocks */
const isBlockPage = (path) => /^\/blocks\/[a-z0-9-]+$/.test(path) && !/^\/blocks\/(pages|sections|cards|dialogs)$/.test(path);

/** Code of more lines than this starts collapsed on a block page (app/components/CodeBlock.tsx) */
const COLLAPSE_OVER_LINES = 40;
/** The lines collapsed code shows */
const COLLAPSED_LINES = 20;
/** A line of code that shows less than this share of its ink counts as faded out */
const FADED = 0.8;
/** The contrast of text a reader needs (WCAG AA) */
const MIN_TEXT_CONTRAST = 4.5;
/** How long a press, a copy or a search may take to show, on a busy machine (ms) */
const REACTS_WITHIN = 4_000;
/** The button that opens and closes the code; what it says exactly is checked apart */
const TOGGLE_NAME = /^show (all\b.*\blines|less)$/i;

/**
 * Runs in the page: the code of a block page and the button that opens it, as they are right now, on
 * the screen or, with the print styles on, on paper. null on a page without a code sample.
 */
function codeState() {
  const collapsedLines = 20; // COLLAPSED_LINES, which the page does not have
  const code = document.querySelector('main pre code');
  if (!code) return null;
  const lines = [...code.querySelectorAll('.token-line')];
  const rects = lines.map((line) => line.getBoundingClientRect());

  // Read: rendered, so a screen reader reads it. Cut: read, but outside a box that clips it.
  const read = [];
  let cut = 0;
  let lastBottom = -Infinity;
  const clips = [];
  for (let p = code; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowY !== 'visible') clips.push(p.getBoundingClientRect());
  lines.forEach((line, i) => {
    if (!line.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return;
    read.push(i);
    if (rects[i].height < 1 || clips.some((clip) => rects[i].bottom > clip.bottom + 1 || rects[i].top < clip.top - 1)) cut++;
    else lastBottom = Math.max(lastBottom, rects[i].bottom);
  });

  // The part of the screen under the sticky header, and what a reader sees of the code there
  const header = document.querySelector('header');
  const top = header && /^(sticky|fixed)$/.test(getComputedStyle(header).position) ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  const onScreen = read.filter((i) => rects[i].height >= 1 && rects[i].top >= top - 1 && rects[i].bottom <= innerHeight + 1);

  const nameOf = (el) => (el.getAttribute('aria-label') ?? el.textContent).trim().replace(/\s+/g, ' ');
  const isDrawn = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const buttons = [...document.querySelectorAll('main button, main [role=button]')].filter((el) => /^show (all\b.*\blines|less)$/i.test(nameOf(el)));
  const button = buttons.find(isDrawn);
  // The biggest box that holds the button and nothing else. It lies over the code while that is open,
  // so it must not stay behind where the button is not drawn.
  let bar = button ?? buttons[0];
  while (bar && bar.parentElement.textContent.trim() === bar.textContent.trim()) bar = bar.parentElement;
  let toggle = null;
  if (button) {
    const r = button.getBoundingClientRect();
    const controlled = document.getElementById(button.getAttribute('aria-controls'));
    // On the screen, and nothing (the sticky header) lies over its middle or its edges
    const points = [[0.5, 0.5], [0.05, 0.5], [0.95, 0.5], [0.5, 0.15], [0.5, 0.85]].map(([x, y]) => [r.left + r.width * x, r.top + r.height * y]);
    toggle = {
      name: nameOf(button),
      expanded: button.getAttribute('aria-expanded'),
      controlsRest: Boolean(controlled) && lines.every((line, i) => controlled.contains(line) === (i >= collapsedLines)),
      focused: document.activeElement === button,
      onScreen: r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= document.documentElement.clientWidth + 1
        && points.every(([x, y]) => button.contains(document.elementFromPoint(x, y))),
      x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2),
      // The space between the last line a reader sees and the button, in lines
      gap: (r.top - lastBottom) / (rects[0].height || 20),
    };
  }
  return {
    text: lines.map((line) => line.textContent.replace(/\n$/, '')),
    total: lines.length, read, cut, toggle,
    // Lines of code drawn outside the code box: a copy of the file, since a block page has one sample
    elsewhere: [...document.querySelectorAll('main .token-line')].filter((line) => !code.contains(line) && isDrawn(line)).length,
    bar: bar && isDrawn(bar) ? Math.round(bar.getBoundingClientRect().height) : 0,
    firstTop: rects[0]?.top ?? 0,
    codeOnScreen: onScreen.length > 0,
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
}

/** Waits until the code box stands still (a smooth scroll, an animated height), 2s at most */
async function codeStill(page) {
  const deadline = Date.now() + 2_000;
  let last = '';
  for (let same = 0; same < 3 && Date.now() < deadline;) {
    const now = await page.evaluate(() => {
      const box = document.querySelector('main pre code').getBoundingClientRect();
      return `${box.top} ${box.height} ${scrollY}`;
    });
    same = now === last ? same + 1 : 0;
    last = now;
    await page.waitForTimeout(25);
  }
}

/** Puts line `number` of the code in the middle of the screen */
const scrollToLine = (page, number) => page.evaluate((i) => document.querySelectorAll('main pre code .token-line')[i]
  .scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }), number - 1);

/**
 * Reads a PNG screenshot in a blank page. `ink`: the biggest difference in lightness (0 to 255)
 * along one row of pixels, so a background that fades from top to bottom counts for nothing.
 * `contrast`: the WCAG ratio of `color`, drawn at `opacity`, on the picture's most common color.
 */
async function readPicture(scratch, png, { color = 'black', opacity = 1 } = {}) {
  return scratch.evaluate(async ([data, color, opacity]) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0);
    const pixels = ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
    const counts = new Map();
    let ink = 0;
    for (let y = 0; y < bitmap.height; y++) {
      let min = 255;
      let max = 0;
      for (let x = 0; x < bitmap.width; x++) {
        const i = (y * bitmap.width + x) * 4;
        const rgb = `${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`;
        const light = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
        min = Math.min(min, light);
        max = Math.max(max, light);
        counts.set(rgb, (counts.get(rgb) ?? 0) + 1);
      }
      ink = Math.max(ink, max - min);
    }
    const background = [...counts].sort((a, b) => b[1] - a[1])[0][0];
    ctx.fillStyle = `rgb(${background})`;
    ctx.fillRect(0, 0, 1, 1);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const luminance = (rgb) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const [dark, light] = [[...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3), background.split(',').map(Number)].map(luminance).sort((a, b) => a - b);
    return { ink, contrast: (light + 0.05) / (dark + 0.05) };
  }, [png.toString('base64'), color, opacity]);
}

/**
 * The lines among `numbers` that are faded out. The text of the first line is drawn in the place of
 * each and compared with the first line itself, so a blank or a gray line, the colors of the code
 * and the font do not matter; the line gets its own text back.
 */
async function fadedLines(page, scratch, numbers) {
  const ink = async (number) => {
    await scrollToLine(page, number);
    const clip = await page.evaluate((i) => {
      const lines = document.querySelectorAll('main pre code .token-line');
      window.__auditLine = [...lines[i].childNodes];
      if (i > 0) lines[i].replaceChildren(...[...lines[0].childNodes].map((node) => node.cloneNode(true)));
      const r = lines[i].getBoundingClientRect();
      const box = lines[i].closest('pre').parentElement.getBoundingClientRect();
      return { x: r.left, y: r.top, width: Math.min(r.right, box.right, innerWidth, r.left + 600) - r.left, height: r.height };
    }, number - 1);
    const picture = await page.screenshot({ clip, animations: 'disabled' });
    await page.evaluate((i) => document.querySelectorAll('main pre code .token-line')[i].replaceChildren(...window.__auditLine), number - 1);
    return (await readPicture(scratch, picture)).ink;
  };
  const full = await ink(1);
  const faded = [];
  for (const number of numbers) if (await ink(number) < full * FADED) faded.push(number);
  return faded;
}

/**
 * Prints the page as it is and returns what is wrong with its code on paper. As in a browser's own
 * print, beforeprint fires while the page still has its screen styles and afterprint once it has
 * them back. The page takes its print styles, but no PDF is made: `page.pdf()` runs in headless
 * Chromium only, and the text of a PDF takes a parser of its own to read. What a PDF would add is the
 * page breaks. Chromium can cut a line off at one (the print classes of the frame in CodeBlock.tsx keep
 * it whole), and this check does not see that.
 */
async function printedCode(page, scratch) {
  const y = await page.evaluate(() => {
    dispatchEvent(new Event('beforeprint'));
    return scrollY;
  });
  await page.emulateMedia({ media: 'print' });
  await settle(page);
  const paper = await page.evaluate(codeState);
  const issues = [];
  const shown = paper.read.length - paper.cut + paper.elsewhere;
  if (shown !== paper.total) issues.push(`paper gets ${shown} lines of code, not the ${paper.total} of the file once each`);
  if (paper.toggle) issues.push(`"${paper.toggle.name}" is on paper, where nobody can press it`);
  else if (paper.bar) issues.push(`the empty bar of the button is on paper, ${paper.bar}px tall`);
  // The last line that is always there and the last of all: a fade lies over the end of either part
  const ends = [Math.min(COLLAPSED_LINES, paper.total), paper.total].filter((line, i, all) => paper.read.includes(line - 1) && all.indexOf(line) === i);
  if (!paper.cut) for (const line of await fadedLines(page, scratch, ends)) issues.push(`line ${line} is faded out on paper`);
  await page.emulateMedia({ media: null });
  await settle(page);
  // A browser's own print does not scroll the page; the pictures above did
  await page.evaluate((top) => {
    scrollTo({ top, behavior: 'instant' });
    dispatchEvent(new Event('afterprint'));
  }, y);
  await settle(page);
  return issues;
}

/** The contrast of the toggle's label with what is painted behind it */
async function toggleContrast(page, scratch) {
  await page.mouse.move(0, 0);
  const label = await page.getByRole('button', { name: TOGGLE_NAME }).evaluate((button) => {
    button.scrollIntoView({ block: 'nearest' });
    const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
    let text = walker.nextNode();
    while (text && !text.textContent.trim()) text = walker.nextNode();
    const range = document.createRange();
    range.selectNodeContents(button);
    const r = range.getBoundingClientRect();
    let opacity = 1;
    for (let p = text.parentElement; p; p = p.parentElement) opacity *= Number(getComputedStyle(p).opacity);
    return { color: getComputedStyle(text.parentElement).color, opacity, clip: { x: r.x, y: r.y, width: r.width, height: r.height } };
  });
  await settle(page, 250); // the button's own color transition after a press or a hover
  return (await readPicture(scratch, await page.screenshot({ clip: label.clip, animations: 'disabled' }), label)).contrast;
}

/**
 * The code box of a block page whose code is long: how it starts, opening and closing it, and what
 * paper gets of it. The layout pass opens the block's preview in place of this page, so this is where
 * the code box is seen on a phone and in dark. A page whose code is short has no toggle: it is only
 * printed.
 */
export async function longCode(browser, base, path) {
  if (!isBlockPage(path)) return [];
  const issues = [];
  const scratch = await browser.newPage();
  let collapses = false;
  for (const { width, theme } of [{ width: 1280, theme: 'light' }, { width: 375, theme: 'dark' }, { width: 320, theme: 'light' }]) {
    const problems = [];
    const page = await open(browser, base, path, { width, theme, clipboard: true, problems });
    const start = await page.evaluate(codeState);
    const long = Boolean(start) && start.total > COLLAPSE_OVER_LINES;
    let found = [];
    if (!start) found = ['the block page shows no code'];
    else if (long) found = await exerciseLongCode(page, scratch, start);
    else found = (await printedCode(page, scratch)).map((issue) => `printed, ${issue}`);
    await page.context().close();
    issues.push(...[...found, ...problems].map((issue) => `${width}px${theme === 'dark' ? ' dark' : ''}: code: ${issue}`));
    collapses = long && Boolean(start.toggle);
    if (!collapses) break; // the same at every width
  }

  // What a reader sees until React has hydrated the page: the same collapsed code, so hundreds of
  // lines do not fold away under someone who is already reading
  if (collapses) {
    const page = await open(browser, base, path, { blockScripts: true });
    const early = await page.evaluate(codeState);
    const shown = early ? early.read.length - early.cut : 0;
    if (shown !== COLLAPSED_LINES) issues.push(`1280px: code: until the page's scripts run, ${shown} of ${early?.total ?? 0} lines show, not the first ${COLLAPSED_LINES}`);
    // A script that failed to load must not cost the reader the printed file either
    if (early) for (const issue of await printedCode(page, scratch)) issues.push(`1280px: code: printed before the page's scripts run, ${issue}`);
    await page.context().close();
  }
  await scratch.context().close();
  return issues;
}

/** Uses the code box of an open page as a reader does, and returns what is wrong with it */
async function exerciseLongCode(page, scratch, start) {
  const { total } = start;
  const allLabel = `Show all ${total} lines`;
  if (!start.toggle) return [`${start.read.length} of ${total} lines show, and there is no "${allLabel}" button`];
  const toggle = page.getByRole('button', { name: TOGGLE_NAME });
  await untilHydrated(toggle);

  // Each problem once, with the first moment it shows: a button that loses focus loses it on every press
  const found = new Map();
  const report = (when, what) => {
    const kind = what.replace(/-?\d+(\.\d+)?/g, '#');
    if (!found.has(kind)) found.set(kind, `${when}, ${what}`);
  };
  const state = () => page.evaluate(codeState);
  // What Copy hands to the clipboard, read here: pages audited at the same time share the clipboard
  await page.evaluate(() => {
    const { clipboard } = navigator;
    const { writeText } = clipboard;
    clipboard.writeText = (text) => {
      window.__auditCopied = text;
      return writeText.call(clipboard, text);
    };
  });

  /** What must hold whenever the code is collapsed, and whenever it is open */
  const checkState = (now, open, when) => {
    const shown = now.read.length - now.cut;
    if (open && shown !== total) report(when, `${shown} of ${total} lines show`);
    if (!open && (shown !== COLLAPSED_LINES || now.read.length !== shown || now.read.some((line, i) => line !== i))) {
      report(when, `${shown} lines show and a screen reader reads ${now.read.length}, not the first ${COLLAPSED_LINES} of ${total}`);
    }
    if (now.sideways > 1) report(when, `the page scrolls sideways by ${now.sideways}px`);
    if (!now.toggle) {
      report(when, 'the button is gone');
      return;
    }
    const label = open ? 'Show less' : allLabel;
    if (now.toggle.name !== label) report(when, `the button says "${now.toggle.name}", not "${label}"`);
    if (now.toggle.expanded !== String(open)) report(when, `the button's aria-expanded is ${now.toggle.expanded}`);
    if (!now.toggle.controlsRest) report(when, `the button's aria-controls does not name the element that holds the lines after the ${COLLAPSED_LINES}th`);
  };

  /** Presses the button where the page is; false when that does not open or close the code */
  const press = async (how, open, where = '') => {
    const what = how === 'click' ? 'a click' : how;
    const when = `after ${what} ${open ? 'opens' : 'closes'} it${where}`;
    if (how !== 'click') await toggle.evaluate((el) => el.focus({ preventScroll: true }));
    const old = await state();
    if (how === 'click') await page.mouse.click(old.toggle.x, old.toggle.y);
    else await page.keyboard.press(how);
    const done = await page.waitForFunction(([open, lines]) => {
      const shown = [...document.querySelectorAll('main pre code .token-line')].filter((line) => line.checkVisibility({ visibilityProperty: true })).length;
      return open ? shown > lines : shown <= lines;
    }, [open, COLLAPSED_LINES], { timeout: REACTS_WITHIN }).then(() => true, () => false);
    if (!done) {
      report(`${open ? 'collapsed' : 'open'}${where}`, `${what} on "${old.toggle.name}" does not ${open ? 'open' : 'close'} the code`);
      return false;
    }
    await settle(page);
    await codeStill(page);
    let now = await state();
    if (!now.toggle?.focused || !now.toggle.onScreen) {
      // A page that scrolls or moves focus a moment later has not finished yet
      await page.waitForTimeout(500);
      now = await state();
    }
    checkState(now, open, when);
    if (!now.toggle) return false;
    if (!now.toggle.focused) report(when, 'the button has lost focus');
    if (!now.toggle.onScreen) report(when, `the button is off the screen or covered, at y ${now.toggle.y}`);
    if (open && Math.abs(now.firstTop - old.firstTop) > 1) report(when, `the first line moves by ${Math.round(now.firstTop - old.firstTop)}px`);
    if (!open && !now.codeOnScreen) report(when, 'no line of the code is on the screen');
    return true;
  };

  /** Copy takes every line of the file */
  const checkCopy = async (when) => {
    await page.evaluate(() => { window.__auditCopied = ''; });
    await page.locator('main button', { hasText: /^\s*cop(y|ied!?)\s*$/i }).last().evaluate((el) => el.click());
    await page.waitForFunction(() => window.__auditCopied, null, { timeout: REACTS_WITHIN }).catch(() => {});
    const copied = (await page.evaluate(() => window.__auditCopied)).trim().split(/\r?\n/);
    if (copied.join('\n') !== start.text.join('\n')) report(when, `Copy takes ${copied.filter((line, i) => line === start.text[i]).length} of the ${total} lines`);
  };

  /** The code box scrolls sideways to the end of its longest line, and the button stays */
  const checkSideways = async (when) => {
    await scrollToLine(page, COLLAPSED_LINES);
    const past = await page.evaluate(() => {
      const code = document.querySelector('main pre code');
      let box = code;
      while (box && !/^(auto|scroll)$/.test(getComputedStyle(box).overflowX)) box = box.parentElement;
      if (box) box.scrollLeft = 1e6;
      const edge = Math.min(box?.getBoundingClientRect().right ?? Infinity, innerWidth);
      const range = document.createRange();
      return Math.max(...[...code.querySelectorAll('.token-line')].filter((line) => line.checkVisibility()).map((line) => {
        range.selectNodeContents(line);
        return range.getBoundingClientRect().right - edge;
      }));
    });
    if (past > 1) report(when, `the longest line ends ${Math.round(past)}px past the code box, scrolled all the way`);
    if (!(await state()).toggle?.onScreen) report(when, 'the button does not stay on the screen while the code scrolls sideways');
    await page.evaluate(() => {
      for (let p = document.querySelector('main pre code'); p; p = p.parentElement) p.scrollLeft = 0;
    });
  };

  const checkContrast = async (when) => {
    const ratio = await toggleContrast(page, scratch);
    if (ratio < MIN_TEXT_CONTRAST) report(when, `the button's label has a contrast of ${ratio.toFixed(2)}:1`);
  };

  /** Prints the code as it is; false when the screen is not as it was after that. Focus is left out: a
   *  button that the print styles hide loses it here, but keeps it in a print of the browser's own. */
  const print = async (open) => {
    const how = open ? 'open' : 'collapsed';
    const before = await state();
    for (const issue of await printedCode(page, scratch)) report(`printed ${how}`, issue);
    const now = await state();
    checkState(now, open, `after printing it ${how}`);
    const moved = Math.round(now.firstTop - before.firstTop);
    if (moved) report(`after printing it ${how}`, `the first line is ${moved}px from where it was`);
    return !moved && now.read.length === before.read.length && now.toggle?.name === before.toggle?.name;
  };

  /** Ctrl+F and a link to a text on the page both use the browser's own search, which a text
   *  fragment runs without a find bar. The word it looks for is one that only a hidden line has. */
  const checkSearch = async () => {
    const target = await page.evaluate((from) => {
      const lines = [...document.querySelectorAll('main pre code .token-line')].map((line) => line.textContent);
      const texts = [...lines];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) if (!walker.currentNode.parentElement.closest('main pre code, script, style, noscript')) texts.push(walker.currentNode.textContent);
      const all = texts.join('\n').toLowerCase();
      for (let i = lines.length - 1; i >= from; i--) {
        const word = (lines[i].match(/(?<![\w$-])[A-Za-z]{5,}(?![\w$-])/g) ?? []).find((w) => all.split(w.toLowerCase()).length === 2);
        if (word) return { word, line: i };
      }
      return null;
    }, COLLAPSED_LINES);
    if (!target) return; // every word of the hidden lines is somewhere else on the page too
    await page.evaluate((word) => { location.href = `#:~:text=${word}`; }, target.word);
    await page.waitForFunction((i) => document.querySelectorAll('main pre code .token-line')[i].checkVisibility(), target.line, { timeout: REACTS_WITHIN }).catch(() => {});
    await codeStill(page);
    const now = await state();
    if (!now.read.includes(target.line)) {
      report('collapsed', `line ${target.line + 1} is hidden from the browser's search (for "${target.word}")`);
      return;
    }
    const when = "after the browser's search opens it";
    checkState(now, true, when);
    const inView = await page.evaluate((i) => {
      const r = document.querySelectorAll('main pre code .token-line')[i].getBoundingClientRect();
      return r.top >= 0 && r.bottom <= innerHeight;
    }, target.line);
    if (!inView) report(when, `line ${target.line + 1} with "${target.word}" is not on the screen`);
    if (!now.toggle?.onScreen) report(when, 'the button is not on the screen');
    else await press('Enter', false, ' after a search');
  };

  await scrollToLine(page, COLLAPSED_LINES);
  const collapsed = await state();
  checkState(collapsed, false, 'at the start');
  if (!collapsed.toggle.onScreen) report('at the start', `the button is not on the screen with line ${COLLAPSED_LINES}, at y ${collapsed.toggle.y}`);
  if (collapsed.toggle.gap < -0.1) report('at the start', 'the button covers the last lines instead of standing under them');
  if (collapsed.toggle.gap > 4) report('at the start', `the hidden lines keep their height: ${Math.round(collapsed.toggle.gap)} empty lines above the button`);
  if (!found.size) {
    await checkCopy('collapsed');
    await checkSideways('collapsed');
    await checkContrast('collapsed');
    if (!(await fadedLines(page, scratch, [COLLAPSED_LINES])).length) report('collapsed', `line ${COLLAPSED_LINES} does not fade out, so nothing shows that the code goes on`);

    // Open it, read on to the middle and close it there; then from its last line; then right away
    await scrollToLine(page, COLLAPSED_LINES);
    let works = await print(false) && await press('Enter', true);
    if (works) {
      await checkCopy('open');
      await checkSideways('open');
      await checkContrast('open');
      for (const line of await fadedLines(page, scratch, [COLLAPSED_LINES, total])) report('open', `line ${line} is faded out`);
      const middle = Math.round(total / 2);
      await scrollToLine(page, middle);
      if (!(await print(true))) works = false;
      else if ((await state()).toggle?.onScreen) works = await press('Space', false, ` at line ${middle}`);
      else {
        report('open', `the button is not on the screen at line ${middle}, so closing it takes a scroll to the end`);
        works = false;
      }
    }
    for (const [opens, closes, line, where] of [['click', 'click', total, ` at line ${total}`], ['Space', 'Enter', null, ' right away']]) {
      if (!works) break;
      await scrollToLine(page, COLLAPSED_LINES);
      works = await press(opens, true);
      if (works && line) await scrollToLine(page, line);
      works &&= await press(closes, false, where);
    }
    if (works) await checkSearch();
  }
  return [...found.values()];
}

/**
 * With JavaScript off, a block page still shows its preview, a visible frame with the block in it,
 * and all of its code, with no toggle (it could not open anything) and no fade
 */
export async function noScript(browser, base, path) {
  if (!isBlockPage(path)) return [];
  const page = await open(browser, base, path, { javaScriptEnabled: false });
  const frame = page.locator('main iframe').first();
  const issues = [];
  if (!(await frame.count())) {
    issues.push('no-js: the block page has no preview frame without JavaScript');
  } else {
    await page.waitForFunction(() => {
      const f = document.querySelector('main iframe');
      return f?.contentDocument?.readyState === 'complete' && f.contentDocument.URL !== 'about:blank';
    }, null, { timeout: 15_000 }).catch(() => {});
    const result = await frame.evaluate((f) => {
      const r = f.getBoundingClientRect();
      const root = f.contentDocument?.querySelector('[data-block-root]');
      return {
        src: f.getAttribute('src'),
        visible: f.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && r.width > 100 && r.height > 100,
        block: Boolean(root && root.getBoundingClientRect().height > 0),
      };
    });
    if (!result.src) issues.push('no-js: the block preview frame has no src without JavaScript');
    if (!result.visible) issues.push('no-js: the block preview frame is hidden without JavaScript');
    if (result.src && !result.block) issues.push('no-js: the block preview frame does not show the block without JavaScript');
  }
  const code = await page.evaluate(codeState);
  if (code && code.total > COLLAPSE_OVER_LINES) {
    if (code.read.length !== code.total || code.cut) issues.push(`no-js: ${code.read.length - code.cut} of the ${code.total} lines of code show without JavaScript`);
    if (code.toggle) issues.push(`no-js: "${code.toggle.name}" shows without JavaScript, where it does nothing`);
    if (code.read.length === code.total) {
      const scratch = await browser.newPage();
      for (const line of await fadedLines(page, scratch, [COLLAPSED_LINES, code.total])) issues.push(`no-js: line ${line} of the code is faded out without JavaScript`);
      await scratch.context().close();
    }
  }
  await page.context().close();
  return issues;
}

/** The stops of the landing's zoom drawing, by the names on their buttons, in the order it visits them */
export const ZOOM_STOPS = ['Whole card', 'Corner', 'Padding', 'Text', 'Button'];

/**
 * Runs in the page: the squares of a blueprint drawing's paper as the browser computes them, null for a
 * paper without squares. This is what the site has to keep to for the audit to see them:
 * - one element paints them: the `<figure data-blueprint>`, an element in it outside the component, or
 *   its parent, with no transform;
 * - the first two layers of its `background-image` are the lines across and down, each a `linear-gradient`
 *   that starts with 1px of the line's color;
 * - both layers have the same `background-size`, one square, and the same `background-position` in px,
 *   a crossing, where a line across and a line down start.
 * `left` and `top` are that crossing on the screen, `x` and `y` the same from the paper's own corner.
 */
export function squaresOf(figure) {
  const inFigure = [...figure.querySelectorAll('*')].filter((el) => el instanceof HTMLElement && !el.closest('[data-blueprint-subject]'));
  for (const paper of [figure, ...inFigure, figure.parentElement]) {
    const style = getComputedStyle(paper);
    const [across, down] = style.backgroundImage.match(/(?<!-)linear-gradient\((?:[^()]|\([^()]*\))*\)/g) ?? [];
    const color = /^linear-gradient\((?:[\d.]+deg, |to \w+, )?(.+?) 1px, /.exec(across)?.[1];
    const see = Number(/(?:\/ |^rgba\((?:[^,]+, ){3})([\d.]+)\)$/.exec(color)?.[1] ?? 1) > 0 && paper.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    if (!down || !color || !see) continue;
    const layers = [style.backgroundSize, style.backgroundPosition].map((all) => all.split(', '));
    const [[width, height], [x, y]] = layers.map(([first]) => first.split(' ').map((n) => (n.endsWith('px') ? parseFloat(n) : NaN)));
    const { left, top } = paper.getBoundingClientRect();
    return {
      size: width,
      even: width === height && layers.every((all) => all.length === 1 || all[0] === all[1]),
      x, y, left: left + paper.clientLeft + x, top: top + paper.clientTop + y, color,
    };
  }
  return null;
}

/** An edge of the component lies on a line of the squares up to this far from the line's middle, in px of the screen */
export const ON_LINE = 1.05;
/** How far an edge is from the middle of the nearest line, for one that is `far` px from the start of any of them */
export const offLine = (far, size) => Math.abs(far - 0.5 - Math.round((far - 0.5) / size) * size);

/** The chroma of a color in OKLab, from its sRGB channels (0 to 255): 0 for a gray, 0.21 for the site's blue */
export function chromaOf(rgb) {
  const [r, g, b] = rgb.map((c) => c / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const [l, m, s] = [[0.4122, 0.5363, 0.0514], [0.2119, 0.6807, 0.1074], [0.0883, 0.2817, 0.63]].map(([x, y, z]) => Math.cbrt((x * r + y * g + z * b) / (x + y + z)));
  return Math.hypot(1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s);
}
/** The least chroma of the site's accent, in light and dark */
export const ACCENT_CHROMA = 0.1;

/**
 * Runs in the page: the zoom drawing now. `camera` is where the enlarged card sits in the drawing and
 * how large, so scrolling the page does not count as a move; `current` the stop buttons marked with
 * aria-current or aria-pressed; `squares` where the card's corner is from a crossing of its paper, and
 * how many squares wide the card is.
 */
function zoomState(stops) {
  const figure = document.querySelector('[data-blueprint=zoom]');
  const subject = figure.querySelector('[data-blueprint-subject]').getBoundingClientRect();
  const card = figure.querySelector('[data-blueprint-subject] [class*="vane-"]').getBoundingClientRect();
  const box = figure.getBoundingClientRect();
  const squares = window.__auditSquares(figure);
  const nameOf = (el) => (el.getAttribute('aria-label') ?? el.textContent).trim().replace(/\s+/g, ' ');
  const buttons = [...document.querySelectorAll('[data-blueprint-controls] button')];
  const on = (value) => value !== null && value !== 'false';
  const play = buttons.find((el) => /^(play|pause)\b/i.test(nameOf(el)));
  return {
    camera: [subject.left - box.left, subject.top - box.top, subject.width].map((n) => Math.round(n * 10) / 10).join(' '),
    current: buttons.filter((el) => stops.includes(nameOf(el)) && (on(el.getAttribute('aria-current')) || el.getAttribute('aria-pressed') === 'true')).map(nameOf).join(', '),
    drawn: figure.hasAttribute('data-drawn'),
    playing: play ? /^pause/i.test(nameOf(play)) : null,
    // What tells a screen reader that the button changed
    said: play ? `${play.getAttribute('aria-pressed')} ${[...document.querySelectorAll('[data-blueprint-controls] [role=status]')].map((el) => el.textContent.trim()).join(' ')}` : '',
    focus: nameOf(document.activeElement),
    frames: window.__auditFrames ?? 0,
    squares: squares && { size: squares.size, far: [card.left - squares.left, card.top - squares.top], wide: card.width / squares.size },
  };
}

/** Runs in the page: the color of the focused control's outline, in sRGB, once it has faded in */
function ringColor() {
  for (const fade of document.activeElement.getAnimations()) fade.finish();
  const canvas = document.createElement('canvas').getContext('2d');
  canvas.fillStyle = getComputedStyle(document.activeElement).outlineColor;
  canvas.fillRect(0, 0, 1, 1);
  return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
}

/** Runs in the page before its scripts: counts the animation frames it asks for, and keeps zoomState at hand */
const WATCH_ZOOM = {
  content: `(() => {
  const request = window.requestAnimationFrame.bind(window);
  window.__auditFrames = 0;
  window.requestAnimationFrame = (callback) => { window.__auditFrames++; return request(callback); };
  window.__auditSquares = ${squaresOf};
  window.__auditZoom = ${zoomState};
})();`,
};

/**
 * The landing's zoom drawing: it plays by itself while it is on the screen and only then, Pause stops
 * it (in the middle of a move at once, at the stop it was on its way to) and Play starts it again, a
 * stop button goes to its stop and ends the loop, with the squares of the paper moving and growing under the
 * card, the current stop is marked, a pressed button keeps focus and shows its ring in the site's accent,
 * and under reduced motion nothing moves by itself and a stop is reached in one jump. Skips a page without the drawing (the landing must have
 * one). It watches in real time, for about half a minute.
 * @param {{ move?: number, hold?: number }} [timing] how long the camera moves and holds, in ms
 */
export async function zoomDrawing(browser, base, path, { move = 1500, hold = 2600 } = {}) {
  const issues = [];
  const say = (issue) => issues.push(`zoom: ${issue}`);
  const cycle = move + hold;
  /** Longer than one stop: a drawing that plays has changed its stop by then */
  const watch = cycle + 500;
  const state = (page) => page.evaluate((stops) => window.__auditZoom(stops), ZOOM_STOPS);
  const button = (page, name) => page.locator('[data-blueprint-controls]').getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });
  const show = (page) => page.evaluate(() => document.querySelector('[data-blueprint=zoom]').scrollIntoView({ block: 'center', behavior: 'instant' }));
  const changes = (page, from, ms) => within(page, ms, ([stops, from]) => window.__auditZoom(stops).current !== from, [ZOOM_STOPS, from]);
  /** What changed while nothing should: the stop, the camera, or a frame loop that runs on */
  const still = async (page, what) => {
    const before = await state(page);
    await page.waitForTimeout(watch);
    const after = await state(page);
    if (after.current !== before.current || after.camera !== before.camera) say(`${what} it moves on, from "${before.current}" to "${after.current}"`);
    else if ((after.frames - before.frames) / (watch / 1000) > 10) say(`${what} its frame loop runs on (${after.frames - before.frames} frames in ${watch / 1000}s)`);
  };
  /**
   * Presses the focused button and follows the camera until it rests: the places it was seen at, and the time from
   * before the stop was marked until it was last seen to move
   */
  const follow = async (page, stop) => {
    await button(page, stop).focus();
    // read before the key: a jump can be over before the watch below starts
    const before = await page.evaluate((stops) => [window.__auditZoom(stops).camera, performance.now()], ZOOM_STOPS);
    const trail = page.evaluate(([stops, stop, limit, [camera, read]]) => new Promise((resolve) => {
      const get = window.__auditZoom;
      const places = [camera];
      const squares = [];
      const started = performance.now();
      let rest = 0;
      // The limit counts looks, which come later on a slow machine, not the clock
      let looks = 0;
      let unmarked = read;
      let took = 0;
      const timer = setInterval(() => {
        const now = get(stops);
        squares.push(now.squares);
        rest = now.camera === places.at(-1) ? rest + 1 : 0;
        if (!rest) {
          places.push(now.camera);
          took = performance.now() - unmarked;
        }
        if (now.current !== stop) unmarked = performance.now();
        const arrived = now.drawn && now.current === stop && rest >= 5 && performance.now() - started > 300;
        if (!arrived && ++looks * 40 < limit) return;
        clearInterval(timer);
        resolve({ places, took, arrived, ...now, squares });
      }, 40);
    }), [ZOOM_STOPS, stop, move + 3000, before]);
    await page.keyboard.press('Enter');
    return trail;
  };

  const plays = async () => {
    const page = await open(browser, base, path, { init: WATCH_ZOOM });
    if (!(await page.locator('[data-blueprint=zoom]').count())) {
      await page.context().close();
      if (path === '/') say('the landing has no zoom drawing');
      return;
    }
    const missing = [];
    for (const name of [...ZOOM_STOPS, /^(play|pause)\b/i]) if ((await button(page, name).count()) !== 1) missing.push(typeof name === 'string' ? `"${name}"` : 'Pause or Play');
    if (missing.length) {
      say(`no button ${missing.join(', ')} under the drawing`);
      await page.context().close();
      return;
    }
    const playPause = button(page, /^(play|pause)\b/i);
    await untilHydrated(playPause);
    const scratch = await page.context().newPage();
    await page.bringToFront();

    // On the screen it goes from the first stop to the next by itself
    await show(page);
    const first = await state(page);
    if (first.current !== ZOOM_STOPS[0]) say(`it comes on the screen at "${first.current || 'no marked stop'}", not at the first stop, "${ZOOM_STOPS[0]}"`);
    if (first.playing === false) say('it plays by itself, and its button says Play');
    if (!(await changes(page, first.current, watch + 2_000))) say('it does not play by itself on the screen');

    // Off the screen it rests, and it goes on when it comes back
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(move + 200);
    await still(page, 'off the screen');
    await show(page);

    await playPause.focus();
    const playing = await state(page);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(move + 200);
    const paused = await state(page);
    if (paused.playing !== false) say('Pause does not turn its button into Play');
    if (paused.said === playing.said) say('Pause tells a screen reader nothing (aria-pressed, or a role="status" line)');
    await still(page, 'after Pause');
    await page.keyboard.press('Enter');
    if (!(await changes(page, paused.current, watch + 2_000))) say('Play does not start it again');
    if (!/^(play|pause)\b/i.test((await state(page)).focus)) say('the Pause button does not keep focus');

    // In the middle of a move: 100ms after Pause the camera stands at the stop it was on its way to.
    // Timed in the page, for a press from here comes at no known moment of the move
    const halt = await page.evaluate(([stops, rest, move, limit]) => new Promise((resolve) => {
      const get = window.__auditZoom;
      const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
      const started = performance.now();
      let camera = null;
      const timer = setInterval(async () => {
        const now = get(stops);
        if (now.drawn) rest = now.current;
        const moves = !now.drawn && camera !== null && now.camera !== camera;
        camera = now.camera;
        if (!moves && performance.now() - started < limit) return;
        clearInterval(timer);
        // one that never moves is reported below
        if (!moves) return void resolve(null);
        await wait(move * 0.3);
        [...document.querySelectorAll('[data-blueprint-controls] button')].find((el) => /^pause\b/i.test((el.getAttribute('aria-label') ?? el.textContent).trim()))?.click();
        await wait(100);
        const soon = get(stops);
        await wait(move + 200);
        resolve({ to: stops[(stops.indexOf(rest) + 1) % stops.length], soon, later: get(stops) });
      }, 40);
    }), [ZOOM_STOPS, paused.current, move, 2 * watch]);
    /** Where Pause left the camera, by the stop it should be at */
    const halted = new Map();
    if (halt) {
      const { to, soon, later } = halt;
      const after = 'after Pause in the middle of a move';
      if (soon.camera !== later.camera) say(`${after} the camera is still on its way`);
      else if (!soon.drawn) say(`${after} the camera stands without lines`);
      else if (soon.current !== to) say(`${after} it marks ${soon.current ? `"${soon.current}"` : 'no stop'} as current, not "${to}"`);
      else halted.set(to, soon.camera);
      await page.keyboard.press('Enter');
    }

    // Each stop is a place of its own, and the camera travels there with the paper under the card
    const places = new Set();
    const squares = [];
    for (const stop of ZOOM_STOPS) {
      const at = await follow(page, stop);
      if (halted.has(stop) && halted.get(stop) !== at.places.at(-1)) say(`after Pause in the middle of a move the camera is not at the stop "${stop}"`);
      if (at.current !== stop) say(`pressing "${stop}" marks ${at.current ? `"${at.current}"` : 'no stop'} as current`);
      else if (!at.arrived) say(`"${stop}" is not drawn after the camera moved there`);
      // A slow machine may have no time to show the way, but the camera is not there sooner than its move takes
      if (at.places.length === 2 && at.took < move) say(`"${stop}" is reached in one jump`);
      if (at.playing) say(`pressing "${stop}" does not stop the loop`);
      if (at.focus !== stop) say(`"${stop}" does not keep focus when it is pressed`);
      places.add(at.places.at(-1));
      squares.push(...at.squares);
    }
    if (squares.includes(null)) say('its paper has no squares');
    else {
      const off = Math.max(...squares.flatMap(({ size, far }) => far.map((n) => offLine(n, size))));
      const wide = squares.map((now) => now.wide);
      if (!(off <= ON_LINE)) say(`on the way from stop to stop the card's corner is up to ${Math.round(off)}px from a crossing of the squares`);
      if (!(Math.max(...wide) - Math.min(...wide) < 0.1)) say(`on the way from stop to stop the squares do not grow with the card: it is ${Math.round(Math.min(...wide))} to ${Math.round(Math.max(...wide))} of them wide`);
    }
    if (places.size !== ZOOM_STOPS.length) say(`its ${ZOOM_STOPS.length} stops show only ${places.size} different views`);
    if (!(await ringShows(page, scratch, 1280, 800))) say(`"${ZOOM_STOPS.at(-1)}" shows no focus indicator`);
    else if (chromaOf(await page.evaluate(ringColor)) < ACCENT_CHROMA) say(`the focus ring of "${ZOOM_STOPS.at(-1)}" is not in the site's accent color`);
    await still(page, 'after a stop was chosen');
    await page.context().close();
  };

  const rests = async () => {
    const page = await open(browser, base, path, { width: 375, reducedMotion: 'reduce', init: WATCH_ZOOM });
    if (!(await page.locator('[data-blueprint=zoom]').count()) || (await button(page, ZOOM_STOPS[1]).count()) !== 1) {
      await page.context().close();
      return;
    }
    const stop = button(page, ZOOM_STOPS[1]);
    await untilHydrated(stop);
    const scratch = await page.context().newPage();
    await page.bringToFront();
    await show(page);
    await stop.scrollIntoViewIfNeeded();
    await settle(page, 300);
    if ((await state(page)).playing) say('with reduced motion its button says Pause before it plays');
    await still(page, 'with reduced motion');
    const plain = await stop.screenshot({ animations: 'disabled' });
    const at = await follow(page, ZOOM_STOPS[1]);
    if (at.current !== ZOOM_STOPS[1] || at.places.length < 2) say(`with reduced motion "${ZOOM_STOPS[1]}" does not go to its stop`);
    if (at.places.length > 2) say(`with reduced motion "${ZOOM_STOPS[1]}" moves the camera instead of jumping`);
    // The current stop looks like it, without its focus ring
    await page.evaluate(() => document.activeElement.blur());
    await settle(page, 300);
    const marked = await stop.screenshot({ animations: 'disabled' });
    if ((await changedPixels(scratch, plain, marked)) < MIN_RING_PIXELS) say('the current stop looks like the others');
    await page.context().close();
  };

  await Promise.all([plays(), rests()]);
  return issues;
}

/** A check that has not finished by then is reported and its pages are closed: one wait that never
 *  ends (a frame that never comes on a busy machine) must not hold the audit, and the CI job, open.
 *  The longest checks take half a minute, and more than two on a machine 12 times as slow. */
export const CHECK_TIMEOUT = 300_000;

/**
 * Runs one check and returns its issues. A check that throws, or runs past `timeout`, comes back
 * as one issue; the browser contexts it opened are closed.
 * @param {{ contexts(): Array<{ close(): Promise<void> }> }} browser
 * @param {string} name
 * @param {() => Promise<string[]>} fn
 */
export async function runCheck(browser, name, fn, timeout = CHECK_TIMEOUT) {
  const before = new Set(browser.contexts());
  let timer;
  try {
    const timedOut = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`it did not finish in ${timeout / 1000}s`)), timeout);
    });
    return await Promise.race([fn(), timedOut]);
  } catch (error) {
    for (const context of browser.contexts()) {
      if (!before.has(context)) await context.close().catch(() => {});
    }
    return [`${name}: the check could not run: ${String(error).split('\n')[0].slice(0, 160)}`];
  } finally {
    clearTimeout(timer);
  }
}

/** All checks for one page; each returns nothing on a page without the thing it checks */
export async function auditInteractions(browser, base, path) {
  const issues = [];
  const run = async (name, fn) => {
    issues.push(...await runCheck(browser, name, fn));
  };
  await run('keyboard', () => walk(browser, base, path, { width: 1280, rings: true }));
  await run('keyboard', () => walk(browser, base, path, { width: 1280, theme: 'dark', rings: true }));
  await run('keyboard', () => walk(browser, base, path, { width: 1280, backward: true }));
  await run('keyboard', () => walk(browser, base, path, { width: 375 }));
  await run('keyboard', () => walk(browser, base, path, { width: 375, backward: true }));
  if (path.startsWith('/docs/')) await run('toc', () => toc(browser, base, path));
  await run('copy', () => copy(browser, base, path));
  await run('token-copy', () => tokenCopy(browser, base, path));
  await run('appearance-choice', () => appearanceChoice(browser, base, path));
  await run('all-tokens', () => allTokensSearch(browser, base, path));
  await run('motion-play', () => motionPlay(browser, base, path));
  await run('theme-toggle', () => themeToggle(browser, base, path));
  await run('editor', () => editor(browser, base, path));
  await run('phone-menu', () => phoneMenu(browser, base, path));
  if (path.startsWith('/docs/')) await run('sidebar', () => sidebar(browser, base, path));
  if (path.startsWith('/blocks')) await run('gallery-filter', () => galleryFilter(browser, base, path));
  await run('code', () => longCode(browser, base, path));
  await run('no-js', () => noScript(browser, base, path));
  await run('zoom', () => zoomDrawing(browser, base, path));
  return [...new Set(issues)];
}

/** The pass on its own (Usage at the top) */
async function runAlone() {
  const { chromium } = await import('playwright');
  const { values: args } = parseArgs({ options: { base: { type: 'string', default: 'http://localhost:3000' }, only: { type: 'string' } } });
  const browser = await chromium.launch(browserWith('exact'));
  let failed = 0;
  for (const path of args.only ? args.only.split(',') : INTERACTION_PAGES) {
    const issues = await auditInteractions(browser, args.base.replace(/\/$/, ''), path);
    if (issues.length) failed++;
    console.log(`\n${path}${issues.length ? '' : ': fine'}`);
    for (const issue of issues) console.log(`  ${issue}`);
  }
  await browser.close();
  process.exitCode = failed ? 1 : 0;
}

// Not awaited, as in audit-site.mjs: the all-tokens check imports audit-site.mjs, which imports this
// module, and that import waits until this module's top level has run
if (import.meta.url === `file://${process.argv[1]}`) {
  runAlone().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
