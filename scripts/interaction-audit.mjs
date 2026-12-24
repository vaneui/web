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
 * - theme-toggle: the header's theme button changes the theme without exposing its state;
 * - editor: Tab stays in a code editor and nothing says how to leave it, or the way it names fails;
 * - phone-menu: at 375px the header menu does not mark the current section with aria-current;
 * - sidebar: the docs sidebar (1280px) or the phone docs menu (375px) opens with the current page
 *   out of view, or at 375px the sidebar is hidden and no "Menu" button opens it;
 * - gallery-filter: a category chosen in the blocks gallery is not in the URL, or Back from a block
 *   does not bring it back;
 * - no-js: with JavaScript off, a block page's preview is not a visible, loaded frame;
 * - zoom: the landing's drawing that zooms into a card does not play by itself on the screen, moves
 *   off the screen, after Pause, after a stop was chosen or under reduced motion, does not mark its
 *   current stop, or a button under it does nothing, loses focus or shows no ring.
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
  '/blocks/cards',
  '/blocks/pricing-plan',
  '/tools/contrast-checker',
  '/tools/theme-generator',
  '/playground',
];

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

const settle = (page, ms = 0) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  .then(() => (ms ? page.waitForTimeout(ms) : undefined));

async function open(browser, base, path, { width = 1280, height = 800, theme = 'light', reducedMotion = 'no-preference', javaScriptEnabled = true, clipboard = false, init } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion, javaScriptEnabled, colorScheme: theme });
  await context.addInitScript((t) => localStorage.setItem('theme', t), theme);
  if (init) await context.addInitScript(init);
  await context.route(/analytics\.ahrefs\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  if (clipboard) await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'load', timeout: 60_000 });
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
  await page.evaluate(() => document.fonts?.ready);
  // A key pressed before React hydrates the header does nothing, which would read as a broken
  // control on a busy machine. React marks a hydrated element with a __reactProps$ key.
  if (javaScriptEnabled) {
    await page.waitForFunction(() => {
      const el = document.querySelector('header button');
      return !el || Object.keys(el).some((key) => key.startsWith('__reactProps$'));
    }, null, { timeout: 20_000 }).catch(() => {});
  }
  return page;
}

/**
 * Waits until React has hydrated the control (it carries a __reactProps$ key from then on), and
 * the effects that run after hydration have run: a key pressed or a place measured before that
 * tests the server markup, not the page. A locator that matches no element, or several, is a wrong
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
  await settle(locator.page(), 150);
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
      // A control that moves into view on focus (the skip link slides down) is measured where it stops
      await settle(page, 350);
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
  await page.locator('[role=menu] [role=menuitem]').first().waitFor({ timeout: 15_000 });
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
    await page.waitForFunction(() => {
      const nav = document.querySelector('nav[aria-label=Documentation]');
      const c = nav.querySelector('[aria-current]:not([aria-current=false])').getBoundingClientRect();
      const n = nav.getBoundingClientRect();
      return c.top >= Math.max(n.top, 0) - 1 && c.bottom <= Math.min(n.bottom, innerHeight) + 1;
    }, null, { timeout: 15_000 }).catch(() => {});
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
    await page.locator('[role=dialog] nav [aria-current]').first().waitFor({ timeout: 15_000 });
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

/** With JavaScript off, a block page still shows its preview: a visible frame with the block in it */
async function noScript(browser, base, path) {
  if (!/^\/blocks\/[a-z0-9-]+$/.test(path) || /^\/blocks\/(pages|sections|cards|dialogs)$/.test(path)) return [];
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
  await page.context().close();
  return issues;
}

/** The stops of the landing's zoom drawing, by the names on their buttons, in the order it visits them */
export const ZOOM_STOPS = ['Whole card', 'Corner', 'Padding', 'Text', 'Button'];

/**
 * Runs in the page: the zoom drawing now. `camera` is where the enlarged card sits in the drawing and
 * how large, so scrolling the page does not count as a move; `current` the stop buttons marked with
 * aria-current or aria-pressed.
 */
function zoomState(stops) {
  const figure = document.querySelector('[data-blueprint=zoom]');
  const subject = figure.querySelector('[data-blueprint-subject]').getBoundingClientRect();
  const box = figure.getBoundingClientRect();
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
  };
}

/** Runs in the page before its scripts: counts the animation frames it asks for, and keeps zoomState at hand */
const WATCH_ZOOM = {
  content: `(() => {
  const request = window.requestAnimationFrame.bind(window);
  window.__auditFrames = 0;
  window.requestAnimationFrame = (callback) => { window.__auditFrames++; return request(callback); };
  window.__auditZoom = ${zoomState};
})();`,
};

/**
 * The landing's zoom drawing: it plays by itself while it is on the screen and only then, Pause stops
 * it (in the middle of a move at once, at the stop it was on its way to) and Play starts it again, a
 * stop button goes to its stop and ends the loop, the current stop is
 * marked, a pressed button keeps focus and shows its ring, and under reduced motion nothing moves by
 * itself and a stop is reached in one jump. Skips a page without the drawing (the landing must have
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
  const changes = (page, from, timeout) => page.waitForFunction(([stops, from]) => window.__auditZoom(stops).current !== from, [ZOOM_STOPS, from], { timeout, polling: 50 })
    .then(() => true, () => false);
  /** What changed while nothing should: the stop, the camera, or a frame loop that runs on */
  const still = async (page, what) => {
    const before = await state(page);
    await page.waitForTimeout(watch);
    const after = await state(page);
    if (after.current !== before.current || after.camera !== before.camera) say(`${what} it moves on, from "${before.current}" to "${after.current}"`);
    else if ((after.frames - before.frames) / (watch / 1000) > 10) say(`${what} its frame loop runs on (${after.frames - before.frames} frames in ${watch / 1000}s)`);
  };
  /** Presses the focused button and follows the camera until it rests: the places it was seen at */
  const follow = async (page, stop) => {
    await button(page, stop).focus();
    // read before the key: a jump can be over before the watch below starts
    const { camera } = await state(page);
    const trail = page.evaluate(([stops, stop, limit, camera]) => new Promise((resolve) => {
      const get = window.__auditZoom;
      const places = [camera];
      const started = performance.now();
      let rest = 0;
      const timer = setInterval(() => {
        const now = get(stops);
        rest = now.camera === places.at(-1) ? rest + 1 : 0;
        if (!rest) places.push(now.camera);
        const arrived = now.drawn && now.current === stop && rest >= 5 && performance.now() - started > 300;
        if (!arrived && performance.now() - started < limit) return;
        clearInterval(timer);
        resolve({ places, arrived, ...now });
      }, 40);
    }), [ZOOM_STOPS, stop, move + 3000, camera]);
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

    // Each stop is a place of its own, and the camera travels there
    const places = new Set();
    for (const stop of ZOOM_STOPS) {
      const at = await follow(page, stop);
      if (halted.has(stop) && halted.get(stop) !== at.places.at(-1)) say(`after Pause in the middle of a move the camera is not at the stop "${stop}"`);
      if (at.current !== stop) say(`pressing "${stop}" marks ${at.current ? `"${at.current}"` : 'no stop'} as current`);
      else if (!at.arrived) say(`"${stop}" is not drawn after the camera moved there`);
      if (at.places.length === 2) say(`"${stop}" is reached in one jump`);
      if (at.playing) say(`pressing "${stop}" does not stop the loop`);
      if (at.focus !== stop) say(`"${stop}" does not keep focus when it is pressed`);
      places.add(at.places.at(-1));
    }
    if (places.size !== ZOOM_STOPS.length) say(`its ${ZOOM_STOPS.length} stops show only ${places.size} different views`);
    if (!(await ringShows(page, scratch, 1280, 800))) say(`"${ZOOM_STOPS.at(-1)}" shows no focus indicator`);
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
 *  ends (a frame that never comes on a busy machine) must not hold the audit, and the CI job, open. */
export const CHECK_TIMEOUT = 120_000;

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
  await run('theme-toggle', () => themeToggle(browser, base, path));
  await run('editor', () => editor(browser, base, path));
  await run('phone-menu', () => phoneMenu(browser, base, path));
  if (path.startsWith('/docs/')) await run('sidebar', () => sidebar(browser, base, path));
  if (path.startsWith('/blocks')) await run('gallery-filter', () => galleryFilter(browser, base, path));
  await run('no-js', () => noScript(browser, base, path));
  await run('zoom', () => zoomDrawing(browser, base, path));
  return [...new Set(issues)];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { chromium } = await import('playwright');
  const { values: args } = parseArgs({ options: { base: { type: 'string', default: 'http://localhost:3000' }, only: { type: 'string' } } });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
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
