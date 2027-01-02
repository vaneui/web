/** Presses keys and goes back on the built site in Chromium. audit-site.mjs runs it, on INTERACTION_PAGES or --only. */
import { parseArgs } from 'node:util';

/** One page of each template, picked so that every check has a page with something to check. */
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
  // Its preview holds a form that a reader can send
  '/blocks/footer',
  '/tools/contrast-checker',
  '/tools/theme-generator',
  // A text editor: a draft kept in the browser, shortcuts and three kinds of output
  '/tools/markdown-editor',
  '/playground',
];

/** Letter widths round to whole px on some machines, so every browser here asks for one kind. */
const LETTERS = { exact: '--font-render-hinting=none', rounded: '--font-render-hinting=full' };

/**
 * CHROMIUM_PATH points at another binary. Letters get gray edges: some machines draw them red and blue.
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
 * The product of the opacities of the control and its ancestors. A radio in a label is drawn by the label.
 * @param {Array<{ tag: string, type?: string, opacity: number }>} layers the focused element first, then its ancestors up to <html>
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

/** Tab moves through the segments of a native date or time input, then its picker button (measured in Chromium 158). */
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
 * Whether focus stayed on one control for more presses of Tab than its segments explain.
 * @param {{ tag: string, type?: string }} control the element's tagName and, for an input, its type
 * @param {number} presses
 */
export function keepsTab({ tag, type }, presses) {
  const segmented = /^input$/i.test(tag ?? '') && Object.hasOwn(SEGMENTED_INPUT_STOPS, String(type ?? '').toLowerCase());
  return presses > (segmented ? SEGMENTED_STOPS_ALLOWED - 1 : SAME_PRESSES_ALLOWED);
}

/** The last way out of a wait, by the clock (ms): longer than any machine needs that still gets on */
const LAST_RESORT = 60_000;

/** Runs in the page. A background task runs when no other waits; an idle callback may not come during an animation. */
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
 * `ms` is time in which the page has nothing to do, so a slow machine gets the time it needs. Needs JavaScript.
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
 * Waits, in page time, until the focused control and the boxes around it stop moving; returns whether they did.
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

/** `blockScripts`: the page as the server sent it. `refuse`: requests that fail. `problems` takes its errors and warnings. */
async function open(browser, base, path, { width = 1280, height = 800, theme = 'light', reducedMotion = 'no-preference', javaScriptEnabled = true, clipboard = false, blockScripts = false, refuse, init, problems = [] } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion, javaScriptEnabled, colorScheme: theme });
  await context.addInitScript((t) => localStorage.setItem('theme', t), theme);
  if (init) await context.addInitScript(init);
  await context.route(/analytics\.ahrefs\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  if (clipboard) await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  if (blockScripts) await context.route(/\.js(\?|$)/, (route) => route.abort());
  if (refuse) await context.route(refuse, (route) => route.abort());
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
  // A key pressed before React hydrates does nothing. React marks a hydrated element with a __reactProps$ key.
  if (javaScriptEnabled && !blockScripts) {
    await page.waitForFunction(() => {
      const el = document.querySelector('header button');
      return !el || Object.keys(el).some((key) => key.startsWith('__reactProps$'));
    }, null, { timeout: 20_000 }).catch(() => {});
  }
  return page;
}

/** A key pressed before that tests the server markup. A locator that finds none or several is a wrong selector. */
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

  // Read in Node by seenOpacity.
  const layers = [];
  for (let p = el; p; p = p.parentElement) layers.push({ tag: p.tagName, type: p.type ?? '', opacity: Number(getComputedStyle(p).opacity) });

  // Bars that stay while the page scrolls, but for the one holding focus and those inside it.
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
    // The points spread over the part on the screen only: a box taller than the screen starts in view.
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

/** Whether focused and blurred screenshots of it differ, over at most 400px of the part on the screen. */
async function ringShows(page, scratch, width, height) {
  // This screenshot runs animations to their end, which can move the control, so the box is measured after it.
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

/** Tab from the top, or Shift+Tab from the footer. With `rings` each stop must also show its focus. */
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
      // A control that moves into view on focus (a skip link) is measured where it stops, however long a busy page takes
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

/** The "On this page" list of a docs page. A match is its title's parent, which holds the links too. */
export const onPageNavigation = (page) => page.getByText('On this page', { exact: true }).locator('..').filter({ has: page.locator('a[href^="#"]') }).first();

/** The on-page navigation is the last Tab stop of the main content, wherever the markup has it. */
export async function tocOrder(browser, base, path) {
  const page = await open(browser, base, path);
  const issues = [];
  const nav = onPageNavigation(page);
  if (await nav.isVisible()) {
    const stopIsInNav = async (from, key) => {
      await from.focus();
      await page.keyboard.press(key);
      return nav.evaluate((el) => el.contains(document.activeElement));
    };
    if (await stopIsInNav(page.locator('main'), 'Tab')) issues.push('toc: 1280px: Tab reaches the on-page navigation before the first link of the text');
    if (!(await stopIsInNav(page.locator('footer a').first(), 'Shift+Tab'))) issues.push('toc: 1280px: Tab does not reach the on-page navigation after the text');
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

/** Enter copies `var(--color-...)` or the path, says "Copied" in a role="status" line and keeps focus. */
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
    // The first, middle and last rows, and the first row named by its tokens.json path, which copies its path.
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

/** Idle time (see `within`): a block reads `location.search` only once it is hydrated. */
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

/** The choice goes into the URL, shows its ten rows, survives Back, and a URL that names one opens on it. */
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

/** Searches of All Tokens for what a token does, the rows each must show, and the groups whose rows it may show too */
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

/** Runs in the page: whether the all-tokens field holds `q` and the list has narrowed for it */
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

/** Search and group filter the rows, say how many show, go into the URL, survive Back and open from a link. */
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

  // A word of the text a row prints, which its name does not hold and few other rows do
  const rowsOf = allTokenRows(REFERENCE_TOKENS);
  const described = tokenLeaves(REFERENCE_TOKENS).find((leaf) => leaf.path === 'opacity.disabled');
  const describedName = described.css ?? described.path;
  const printed = (start.shownText[start.shown.indexOf(describedName)] ?? '').replace(describedName.toLowerCase(), ' ');
  const words = (printed.match(/[a-z]{5,}/g) ?? []).filter((w) => !describedName.toLowerCase().includes(w));
  const word = words.sort((a, b) => start.shownText.filter((t) => t.includes(a)).length - start.shownText.filter((t) => t.includes(b)).length)[0];
  if (!word) issues.push(`all-tokens: ${describedName} has no text that says what it is for`);
  // A step of the neutral ramp is found by its custom property (a tuned one, --color-neutral-475, where it exists).
  const ramp = tokenLeaves(REFERENCE_TOKENS).filter((leaf) => leaf.path.startsWith('palette.'));
  const rampStep = ramp.find((leaf) => leaf.path === 'palette.neutral.475') ?? ramp[0];
  const queries = [
    { by: 'name', q: 'duration-slow', rows: ['--transition-duration-slow'], groups: [] },
    { by: 'name', q: rampStep.css, rows: [rampStep.css], groups: [] },
    { by: 'value', q: tokenColor('light', '--color-chart-1', REFERENCE_TOKENS).hex, rows: ['--color-chart-1'], groups: [] },
    ...(word ? [{ by: 'description', q: word, rows: [describedName], groups: [] }] : []),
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
    // A row may show when it holds the query, when its group's label or description does, or its group's word stands for it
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

/** Nothing moves on its own. Play moves something, keeps focus and takes the time it says. */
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
  // The "Menu" button that opens a dialog, in the bar above the content: a demo may have a button of that name too.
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
export const isBlockPage = (path) => /^\/blocks\/[a-z0-9-]+$/.test(path) && !/^\/blocks\/(pages|sections|cards|dialogs)$/.test(path);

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

/** Runs in the page: its code and the button that opens it, on the screen or as printed. null without a code sample. */
function codeState() {
  const collapsedLines = 20; // COLLAPSED_LINES, which the page does not have
  const code = document.querySelector(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code');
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
  // The biggest box that holds only the button. It lies over open code, so it must not stay behind without the button.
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
    // Lines of code drawn outside the code box: a copy of the file, since only the steps above it may hold a sample
    elsewhere: [...document.querySelectorAll('main .token-line')]
      .filter((line) => !code.contains(line) && !line.closest('[data-block-step]:not([data-block-step=code])') && isDrawn(line)).length,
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
      const box = document.querySelector(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code').getBoundingClientRect();
      return `${box.top} ${box.height} ${scrollY}`;
    });
    same = now === last ? same + 1 : 0;
    last = now;
    await page.waitForTimeout(25);
  }
}

/** Puts line `number` of the code in the middle of the screen */
const scrollToLine = (page, number) => page.evaluate((i) => document.querySelectorAll(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code .token-line')[i]
  .scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }), number - 1);

/** `ink`: the biggest difference in lightness along one row. `contrast`: the WCAG ratio of `color`. */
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

/** The first line's text is drawn in the place of each line and compared, so colors, font and blanks do not matter. */
async function fadedLines(page, scratch, numbers) {
  const ink = async (number) => {
    await scrollToLine(page, number);
    const clip = await page.evaluate((i) => {
      const lines = document.querySelectorAll(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code .token-line');
      window.__auditLine = [...lines[i].childNodes];
      if (i > 0) lines[i].replaceChildren(...[...lines[0].childNodes].map((node) => node.cloneNode(true)));
      const r = lines[i].getBoundingClientRect();
      const box = lines[i].closest('pre').parentElement.getBoundingClientRect();
      return { x: r.left, y: r.top, width: Math.min(r.right, box.right, innerWidth, r.left + 600) - r.left, height: r.height };
    }, number - 1);
    const picture = await page.screenshot({ clip, animations: 'disabled' });
    await page.evaluate((i) => document.querySelectorAll(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code .token-line')[i].replaceChildren(...window.__auditLine), number - 1);
    return (await readPicture(scratch, picture)).ink;
  };
  const full = await ink(1);
  const faded = [];
  for (const number of numbers) if (await ink(number) < full * FADED) faded.push(number);
  return faded;
}

/** Read with print styles, without a PDF, so a line that a page break cuts is not seen. */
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

/** How long code starts, opens, closes and prints. The layout pass opens the preview, so this is its only check. */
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

  // Until React has hydrated the page, a reader sees the same collapsed code.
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
      const shown = [...document.querySelectorAll(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code .token-line')].filter((line) => line.checkVisibility({ visibilityProperty: true })).length;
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
      const code = document.querySelector(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code');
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
      for (let p = document.querySelector(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code'); p; p = p.parentElement) p.scrollLeft = 0;
    });
  };

  const checkContrast = async (when) => {
    const ratio = await toggleContrast(page, scratch);
    if (ratio < MIN_TEXT_CONTRAST) report(when, `the button's label has a contrast of ${ratio.toFixed(2)}:1`);
  };

  /** False when the screen is not as it was after that. Focus is left out: only this way of printing loses it. */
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

  /** Ctrl+F and a text fragment use the same search of the browser. The word is one that only a hidden line has. */
  const checkSearch = async () => {
    const target = await page.evaluate((from) => {
      const lines = [...document.querySelectorAll(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code .token-line')].map((line) => line.textContent);
      const texts = [...lines];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) if (!walker.currentNode.parentElement.closest(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code, script, style, noscript')) texts.push(walker.currentNode.textContent);
      const all = texts.join('\n').toLowerCase();
      for (let i = lines.length - 1; i >= from; i--) {
        const word = (lines[i].match(/(?<![\w$-])[A-Za-z]{5,}(?![\w$-])/g) ?? []).find((w) => all.split(w.toLowerCase()).length === 2);
        if (word) return { word, line: i };
      }
      return null;
    }, COLLAPSED_LINES);
    if (!target) return; // every word of the hidden lines is somewhere else on the page too
    await page.evaluate((word) => { location.href = `#:~:text=${word}`; }, target.word);
    await page.waitForFunction((i) => document.querySelectorAll(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code .token-line')[i].checkVisibility(), target.line, { timeout: REACTS_WITHIN }).catch(() => {});
    await codeStill(page);
    const now = await state();
    if (!now.read.includes(target.line)) {
      report('collapsed', `line ${target.line + 1} is hidden from the browser's search (for "${target.word}")`);
      return;
    }
    const when = "after the browser's search opens it";
    checkState(now, true, when);
    const inView = await page.evaluate((i) => {
      const r = document.querySelectorAll(':is([data-block-step=code], main:not(:has([data-block-step=code]))) pre code .token-line')[i].getBoundingClientRect();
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

/** Without JavaScript the preview shows, and all of the code, with no toggle and no fade. */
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

/** Runs in the page. The first two layers of `background-image` must be the lines across and down, of one size. */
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

/** Runs in the page. `camera` is the card's place in the drawing, so scrolling the page does not count as a move. */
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
 * The drawing plays only on the screen, stops, goes to a chosen stop and keeps focus. In real time, about 30s.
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
  /** Where the camera was seen until it rests, and the time from the press until it was last seen to move. */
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

    // 100ms after Pause the camera stands at its stop. Timed in the page: a press from here comes at no known moment.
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

/** A main-content button that copies, as the reader hears it: "Copy", "Copy link", "import { Button } from …, copy" */
const COPIES = /^copy\b|, copy$/i;
/** Copy buttons of different names a check presses on one page */
const COPY_KINDS = 4;

/** The first copy button of each name on the page */
async function copyButtons(page) {
  const kinds = new Map();
  // A gallery thumbnail is inert, a picture of a block and not a control
  for (const button of await page.locator('main button:not([inert] *)').all()) {
    const { name, visible } = await button.evaluate((el) => ({
      name: (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' '),
      visible: el.checkVisibility({ visibilityProperty: true }),
    }));
    if (visible && COPIES.test(name) && !kinds.has(name)) kinds.set(name, button);
    if (kinds.size >= COPY_KINDS) break;
  }
  return kinds;
}

/** Runs before the page: the browser refuses every copy, as when the reader denies the permission */
function refuseClipboard() {
  const refuse = () => Promise.reject(new DOMException('Write permission denied.', 'NotAllowedError'));
  Object.assign(Clipboard.prototype, { writeText: refuse, write: refuse });
}

/** A copy the browser refuses is said in a live region, is not called "Copied", and throws nothing */
export async function refusedCopy(browser, base, path) {
  const problems = [];
  const page = await open(browser, base, path, { init: refuseClipboard, problems });
  const issues = [];
  await page.evaluate(listenToLiveRegions);
  for (const [name, button] of await copyButtons(page)) {
    const where = `copy-refused: "${name.slice(0, 40)}"`;
    await untilHydrated(button);
    const thrown = problems.length;
    await page.evaluate(() => { window.__said = []; });
    await button.focus();
    await page.keyboard.press('Enter');
    await within(page, REACTS_WITHIN, () => window.__said.length > 0);
    const said = await page.evaluate(() => window.__said.map(({ text }) => text));
    if (problems.slice(thrown).some((problem) => problem.startsWith('the page throws'))) issues.push(`${where} throws when the browser refuses the copy`);
    if (!said.length) issues.push(`${where} says nothing when the browser refuses the copy`);
    else if (said.some((text) => /\bcopied\b/i.test(text) && !/\b(not|nothing|no|failed)\b|n't/i.test(text))) issues.push(`${where} says "${said[0].slice(0, 40)}" though the browser refused the copy`);
  }
  await page.context().close();
  return issues;
}

/** Runs before the page: every copy works at once, without a permission or a press */
function acceptClipboard() {
  Clipboard.prototype.writeText = () => Promise.resolve();
}

/** Runs in the page: how long the button says "Copied" after one press, and after a second one pressed meanwhile (ms) */
async function pressTwice(el) {
  const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
  const says = () => /\bcopied\b/i.test([el.textContent, el.getAttribute('aria-label'), el.title].join(' '));
  const until = async (want) => {
    for (const end = performance.now() + 8_000; says() !== want;) {
      if (performance.now() > end) return false;
      await pause(20);
    }
    return true;
  };
  el.click();
  if (!(await until(true))) return null;
  const start = performance.now();
  if (!(await until(false))) return null;
  const once = performance.now() - start;
  el.click();
  await until(true);
  await pause(once / 2);
  el.click();
  const second = performance.now();
  let last = second;
  while (performance.now() - second < once * 1.5) {
    if (says()) last = performance.now();
    await pause(20);
  }
  return { once: Math.round(once), again: Math.round(last - second) };
}

/** A second copy while the button still says "Copied" keeps it saying so for its whole time */
export async function secondCopy(browser, base, path) {
  const page = await open(browser, base, path, { init: acceptClipboard });
  const issues = [];
  for (const [name, button] of await copyButtons(page)) {
    await untilHydrated(button);
    const said = await button.evaluate(pressTwice);
    if (said && said.again < said.once * 0.7) {
      issues.push(`copy-again: "${name.slice(0, 40)}" pressed again says "Copied" for ${said.again}ms, not the ${said.once}ms of one press`);
    }
  }
  await page.context().close();
  return issues;
}

/** Runs in the page: the links whose click with a key held down is kept from the browser, by that key */
function keptClicks() {
  const kept = { Ctrl: [], Cmd: [], Shift: [], Alt: [] };
  const key = { Ctrl: 'ctrlKey', Cmd: 'metaKey', Shift: 'shiftKey', Alt: 'altKey' };
  let prevented;
  // Last in line: it reads what the page did, then keeps the browser from leaving it
  const read = (event) => {
    prevented = event.defaultPrevented;
    event.preventDefault();
  };
  window.addEventListener('click', read);
  for (const link of document.querySelectorAll('a[href]')) {
    if (!link.checkVisibility({ visibilityProperty: true })) continue;
    for (const held of Object.keys(kept)) {
      prevented = false;
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, [key[held]]: true }));
      if (prevented) kept[held].push(link.textContent.trim().replace(/\s+/g, ' ').slice(0, 40) || link.getAttribute('aria-label') || link.getAttribute('href'));
    }
  }
  window.removeEventListener('click', read);
  return kept;
}

/** Ctrl, Cmd, Shift and Alt on a link are the browser's: a new tab, a new window, a download */
export async function newTabClicks(browser, base, path) {
  const page = await open(browser, base, path);
  await rest(page, 500);
  const kept = await page.evaluate(keptClicks);
  await page.context().close();
  const held = Object.entries(kept).filter(([, links]) => links.length);
  if (!held.length) return [];
  const [, links] = held.sort(([, a], [, b]) => b.length - a.length)[0];
  return [`new-tab: ${held.map(([name]) => name).join(', ')} held down on "${links[0]}"${links.length > 1 ? ` and ${links.length - 1} more links` : ''} does not open it as the browser would`];
}

/** Says that something could not be loaded, in words a page may choose */
const LOAD_FAILED = /could not|couldn.t|cannot|can.t|unable|failed|not load|error|offline/i;

/** A search that cannot load says so on the screen and in a live region */
export async function searchFails(browser, base, path) {
  const page = await open(browser, base, path, { refuse: /\/search-index\.json(\?|$)/ });
  const button = page.locator('header button[aria-haspopup=dialog]').filter({ hasText: /search/i }).first();
  if (!(await button.count())) { await page.context().close(); return []; }
  await untilHydrated(button);
  await button.click();
  const shows = await within(page, 15_000, (failed) => {
    const dialog = document.querySelector('[role=dialog]');
    return Boolean(dialog) && new RegExp(failed, 'i').test(dialog.innerText);
  }, LOAD_FAILED.source);
  const said = await page.evaluate(() => [...document.querySelectorAll('[role=dialog] :is([role=status], [role=alert], [aria-live=polite], [aria-live=assertive])')]
    .map((el) => el.textContent.trim()).filter(Boolean));
  await page.context().close();
  if (!shows) return ['search-offline: the search dialog does not say that its index could not be loaded'];
  if (!said.some((text) => LOAD_FAILED.test(text))) return [`search-offline: the search dialog shows that its index could not be loaded, and its status line ${said.length ? `says "${said[0].slice(0, 40)}"` : 'is empty'}`];
  return [];
}

/** The text field of an editor page: a plain one, or a code editor */
const editorField = (page) => page.locator('main textarea, main [contenteditable=true][role=textbox]').first();
const fieldText = (field) => field.evaluate((el) => (el.isContentEditable ? el.innerText.replace(/\n$/, '') : el.value));

/** Replaces the whole text as a reader does: select all, then type or delete */
async function replaceText(page, field, text) {
  await field.focus();
  await page.keyboard.press('ControlOrMeta+a');
  if (text) await page.keyboard.insertText(text);
  else await page.keyboard.press('Delete');
}

/** Longer than any editor waits before it keeps the draft (ms) */
const SAVED_WITHIN = 1_500;

/** An editor that brings back a draft after a reload brings back an emptied one too, not its sample */
export async function emptiedDraft(browser, base, path) {
  const page = await open(browser, base, path);
  const field = editorField(page);
  if (!(await field.count())) { await page.context().close(); return []; }
  const afterReload = async (text) => {
    await replaceText(page, field, text);
    await rest(page, SAVED_WITHIN);
    await page.reload({ waitUntil: 'load', timeout: 60_000 });
    await field.waitFor({ timeout: 15_000 });
    await rest(page, SAVED_WITHIN);
    return fieldText(field);
  };
  await rest(page, 500);
  const draft = 'My own draft';
  const kept = (await afterReload(draft)) === draft;
  const left = kept ? await afterReload('') : '';
  await page.context().close();
  return left.trim() ? [`draft: an emptied editor comes back after a reload with ${left.length} characters it did not hold ("${left.trim().replace(/\s+/g, ' ').slice(0, 30)}…")`] : [];
}

/** Snippets that fail while they render, or right after, with and without a message to show */
export const FAILING_SNIPPETS = [
  'throw new Error("boom");',
  'throw new Error();',
  "throw '';",
  'throw null;',
  'React.useEffect(() => { throw new Error(); }, []); return <p>x</p>;',
];

/** A live editor whose snippet fails says so, and keeps its editor and its way back, also on the next visit */
export async function failingSnippet(browser, base, path, snippets = FAILING_SNIPPETS) {
  const issues = [];
  for (const snippet of snippets) {
    const page = await open(browser, base, path);
    const editor = page.locator('main [contenteditable=true][role=textbox]').first();
    // The first one: a snippet may draw a Reset of its own
    const reset = page.getByRole('main').getByRole('button', { name: /^reset$/i }).first();
    if (!(await editor.count()) || !(await reset.count())) { await page.context().close(); return issues; }
    await untilHydrated(reset);
    const start = await fieldText(editor);
    const state = async (when) => {
      const told = await within(page, REACTS_WITHIN, () => {
        const main = document.querySelector('main');
        if (!main) return false;
        const outside = [...main.querySelectorAll('*')].filter((el) => !el.closest('[contenteditable=true]') && !el.children.length);
        return outside.some((el) => /\berror\b/i.test(el.textContent) && el.checkVisibility({ visibilityProperty: true }));
      });
      const stays = await editor.count() > 0;
      if (!stays) issues.push(`snippet: ${when}, \`${snippet}\` takes the editor away${(await page.locator('main').count()) ? '' : ' with the whole page'}`);
      else if (!told) issues.push(`snippet: ${when}, nothing says that \`${snippet}\` failed`);
      return stays;
    };
    await replaceText(page, editor, snippet);
    if (await state('while typing')) {
      await rest(page, SAVED_WITHIN);
      await page.reload({ waitUntil: 'load', timeout: 60_000 });
      await rest(page, SAVED_WITHIN);
      if ((await reset.count()) && (await editor.count())) {
        await reset.click();
        if (!(await within(page, REACTS_WITHIN, (text) => document.querySelector('main [contenteditable=true]')?.innerText.replace(/\n$/, '') === text, start))) {
          issues.push(`snippet: after a reload with \`${snippet}\` Reset does not bring the first snippet back`);
        }
      } else issues.push(`snippet: after a reload with \`${snippet}\` the editor is gone, and Reset with it`);
    }
    await page.context().close();
  }
  return issues;
}

/** Runs before the page: the reader is on a Mac */
function onMac() {
  Object.defineProperty(Navigator.prototype, 'platform', { get: () => 'MacIntel' });
  Object.defineProperty(Navigator.prototype, 'userAgent', { get: () => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36' });
}

/** On a Mac a text editor names Cmd in its shortcuts, takes Cmd and leaves Ctrl to the text field */
export async function macShortcuts(browser, base, path) {
  const page = await open(browser, base, path, { init: onMac });
  const field = page.locator('main textarea').first();
  const names = () => page.evaluate(() => [...document.querySelectorAll('main button')].flatMap((el) => [el.getAttribute('aria-label'), el.title]).filter(Boolean));
  const shortcut = /\(.*(?:ctrl|control|cmd|command|⌘|⌃).*\)/i;
  await rest(page, 500);
  const named = (await names()).filter((name) => shortcut.test(name));
  if (!(await field.count()) || !named.length) { await page.context().close(); return []; }
  const issues = [];
  const wrong = [...new Set(named.filter((name) => /ctrl|control|⌃/i.test(name)))];
  if (wrong.length) issues.push(`mac-keys: on a Mac the editor's buttons name Ctrl: ${wrong.slice(0, 3).join(', ')}`);

  const press = async (keys) => {
    await field.fill('one word');
    await field.focus();
    await field.evaluate((el) => el.setSelectionRange(4, 8));
    await page.keyboard.press(keys);
    await settle(page, 200);
    return fieldText(field);
  };
  const ctrl = await press('Control+k');
  if (ctrl !== 'one word') issues.push(`mac-keys: on a Mac Ctrl+K, which belongs to the text field, turns "one word" into "${ctrl.slice(0, 40)}"`);
  if (!(await press('Meta+k')).includes('[word]')) issues.push('mac-keys: on a Mac Cmd+K makes no link of the selected word');
  const dialogs = page.locator('[role=dialog]').filter({ visible: true });
  if (await dialogs.count()) issues.push('mac-keys: on a Mac Cmd+K in the editor also opens the site search');

  // Whatever the page asks before it replaces the draft tells how to undo it, too
  const samples = page.getByText('Start from', { exact: true }).locator('..').getByRole('button');
  if (await samples.count() && !(await dialogs.count())) {
    await samples.last().click();
    const asked = await dialogs.first().innerText({ timeout: REACTS_WITHIN }).catch(() => '');
    if (/ctrl/i.test(asked)) issues.push('mac-keys: on a Mac the dialog before the draft is replaced names Ctrl+Z');
  }
  await page.context().close();
  return issues;
}

/** Text whose marks, or whose tag values, nest deeper than a call stack holds */
export const DEEP_TEXTS = {
  'emphasis marks': `${'*'.repeat(5_000)}a${'*'.repeat(5_000)}`,
  'tag values': `{% note a=${'['.repeat(5_000)}${']'.repeat(5_000)} /%}`,
};

/** Text nested thousands of levels deep keeps the page: each output shows what it can or says why not */
export async function deepText(browser, base, path) {
  const issues = [];
  for (const [what, text] of Object.entries(DEEP_TEXTS)) {
    const problems = [];
    const page = await open(browser, base, path, { problems });
    const field = page.locator('main textarea').first();
    const outputs = page.locator('main').getByRole('group', { name: 'Output', exact: true }).getByRole('button');
    if (!(await field.count()) || !(await outputs.count())) { await page.context().close(); return issues; }
    await untilHydrated(field);
    const threw = () => problems.some((problem) => problem.startsWith('the page throws'));
    await field.fill(text);
    await settle(page, 300);
    for (const label of await outputs.allTextContents()) {
      const button = outputs.filter({ hasText: new RegExp(`^${label.trim().replace(/[.*+?^${}()|[\]\\<>]/g, '\\$&')}$`) }).first();
      await button.click();
      await settle(page, 500);
      if (!(await field.count()) || threw()) {
        issues.push(`deep-text: 5,000 nested ${what} on the ${label.trim()} output ${(await field.count()) ? 'throw' : 'take the whole editor away'}`);
        break;
      }
    }
    const downloads = page.locator('main').getByRole('button', { name: /download/i });
    for (let i = 0; i < await downloads.count(); i++) {
      const name = (await downloads.nth(i).textContent()).trim();
      const thrown = problems.length;
      await downloads.nth(i).click();
      await settle(page, 300);
      if (problems.slice(thrown).some((problem) => problem.startsWith('the page throws'))) issues.push(`deep-text: "${name}" throws for 5,000 nested ${what}`);
    }
    await page.context().close();
  }
  return issues;
}

/** A form sent inside a block's preview leaves the block there, and its width can still be changed */
export async function previewForm(browser, base, path) {
  if (!isBlockPage(path)) return [];
  const page = await open(browser, base, path);
  const element = page.locator('main iframe[title*="preview" i]').first();
  if (!(await element.count())) { await page.context().close(); return []; }
  await element.scrollIntoViewIfNeeded();
  const frame = await (await element.elementHandle()).contentFrame();
  await frame.waitForLoadState('load');
  const form = frame.locator('form').first();
  if (!(await form.count())) { await page.context().close(); return []; }
  const issues = [];
  const there = () => frame.evaluate(() => location.pathname + location.search).catch(() => 'nowhere');
  const before = await there();
  await frame.waitForFunction(() => document.readyState === 'complete');
  await form.evaluate((el) => {
    el.noValidate = true;
    el.requestSubmit();
  });
  await page.waitForTimeout(500);
  await frame.waitForLoadState('load');
  const after = await there();
  if (after !== before) issues.push(`preview-form: sending the block's form loads ${after.slice(0, 60)} into its preview`);

  const widths = page.locator('main').getByRole('group', { name: 'Preview width' }).getByRole('button', { name: /\d+ ?px$/ });
  const wide = await element.evaluate((el) => el.clientWidth);
  for (const button of await widths.all()) {
    const width = Number((await button.getAttribute('aria-label')).match(/(\d+) ?px$/)[1]);
    if (Math.abs(width - wide) < 100) continue;
    await untilHydrated(button);
    await button.click();
    // The frame is as tall as its page at the new width
    const fits = await within(page, REACTS_WITHIN, (want) => {
      const el = document.querySelector('main iframe[title*="preview" i]');
      const doc = el.contentDocument.documentElement;
      return Math.abs(el.clientWidth - want) <= 2 && el.clientHeight >= doc.scrollHeight - 1;
    }, width);
    if (!fits) issues.push(`preview-form: after the block's form is sent, the ${width}px width no longer fits the preview to the block`);
    break;
  }
  await page.context().close();
  return issues;
}

/** A wait that never ends must not hold the CI job open. The longest checks take half a minute on a usual machine. */
export const CHECK_TIMEOUT = 300_000;

/**
 * A check that throws or runs past `timeout` comes back as one issue, and its browser contexts are closed.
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

/** A link to a heading further down shows the whole heading, below the bars that stick to the top */
export async function linkedHeading(browser, base, path) {
  const issues = [];
  for (const width of [1280, 375]) {
    const page = await open(browser, base, path, { width });
    const id = await page.evaluate(() => [...document.querySelectorAll('main :is(h2, h3) a[id]')].find((a) => a.getBoundingClientRect().top > 2 * innerHeight)?.id);
    if (id) {
      await page.evaluate((hash) => { location.hash = hash; }, id);
      await settle(page, 200);
      const cover = await page.evaluate((target) => {
        const heading = document.getElementById(target).closest('h2, h3'), box = heading.getBoundingClientRect();
        const top = document.elementFromPoint(box.left + 2, box.top + 1);
        return top && (heading.contains(top) || top.contains(heading)) ? null : `${top?.tagName.toLowerCase() ?? 'nothing'} "${(top?.textContent ?? '').trim().slice(0, 30)}"`;
      }, id);
      if (cover) issues.push(`toc: ${width}px: a link to #${id} leaves the heading under ${cover}`);
    }
    await page.context().close();
  }
  return issues;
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
  if (path.startsWith('/docs/')) await run('toc-order', () => tocOrder(browser, base, path));
  if (path.startsWith('/docs/')) await run('linked-heading', () => linkedHeading(browser, base, path));
  await run('copy', () => copy(browser, base, path));
  await run('copy-refused', () => refusedCopy(browser, base, path));
  await run('copy-again', () => secondCopy(browser, base, path));
  await run('token-copy', () => tokenCopy(browser, base, path));
  await run('appearance-choice', () => appearanceChoice(browser, base, path));
  await run('all-tokens', () => allTokensSearch(browser, base, path));
  await run('motion-play', () => motionPlay(browser, base, path));
  await run('theme-toggle', () => themeToggle(browser, base, path));
  await run('new-tab', () => newTabClicks(browser, base, path));
  await run('search-offline', () => searchFails(browser, base, path));
  await run('editor', () => editor(browser, base, path));
  await run('draft', () => emptiedDraft(browser, base, path));
  await run('snippet', () => failingSnippet(browser, base, path));
  await run('mac-keys', () => macShortcuts(browser, base, path));
  await run('deep-text', () => deepText(browser, base, path));
  await run('phone-menu', () => phoneMenu(browser, base, path));
  if (path.startsWith('/docs/')) await run('sidebar', () => sidebar(browser, base, path));
  if (path.startsWith('/blocks')) await run('gallery-filter', () => galleryFilter(browser, base, path));
  await run('preview-form', () => previewForm(browser, base, path));
  await run('code', () => longCode(browser, base, path));
  await run('no-js', () => noScript(browser, base, path));
  await run('zoom', () => zoomDrawing(browser, base, path));
  return [...new Set(issues)];
}

/** The pass on its own: `node scripts/interaction-audit.mjs --base http://localhost:3000 --only /playground` */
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

// Not awaited: audit-site.mjs imports this module, and an import waits until its top level has run.
if (import.meta.url === `file://${process.argv[1]}`) {
  runAlone().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
