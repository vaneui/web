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
 *   page never uses the file), or a request to the site fails.
 * The unit tests and the build cannot see any of these; they are what a phone or a dark page shows.
 *
 * Then the interaction pass (scripts/interaction-audit.mjs) presses keys on a sample of pages, one
 * of each template (INTERACTION_PAGES), or on the pages given with --only: focus under the sticky
 * header, focus rings that do not show, the table of contents, copy buttons, the code editor, the
 * current page in the menus, the gallery filter after Back, and a block preview without JavaScript.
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
import { INTERACTION_PAGES, auditInteractions } from './interaction-audit.mjs';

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
  {
    path: '/docs/overlay-components/popup',
    issue: 'axe aria-allowed-attr',
    reason: '@vaneui/ui PopupTrigger puts aria-expanded and aria-haspopup on an Input trigger, which a text field does not allow; remove this entry when the library leaves them off',
  },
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

async function auditTarget(browser, base, target, theme, widths) {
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
    for (const target of await page.evaluate(endlessAnimations)) issues.push(`an animation keeps running with reduced motion: ${target}`);
    for (const [i, width] of widths.entries()) {
      if (i > 0) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        await page.waitForTimeout(150);
      }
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
    }
    // Late warnings (an unused preload) arrive a few seconds after the load event
    await page.waitForTimeout(Math.max(0, CONSOLE_SETTLE_MS - (Date.now() - loaded)));
    for (const url of await page.evaluate(stillUnused, preloads)) issues.push(`console warning: ${url} is preloaded but the page never uses it`);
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
      const jobs = targets.flatMap((target) => themes.map((theme) => [target, theme]));
      console.log(`Auditing ${targets.length} pages in ${themes.join(' and ')} at ${widths.join(', ')}px`);
      results.push(...await pool(jobs, concurrency, ([target, theme]) => auditTarget(browser, base, target, theme, widths), true));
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
