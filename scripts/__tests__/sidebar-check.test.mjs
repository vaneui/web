// The sidebar check of the interaction audit (scripts/interaction-audit.mjs) in a real Chromium, on
// small docs pages served here, so it runs without a build of the site. At 375px the check opens
// the phone docs menu, a button named "Menu" in the bar above the page's content; a demo in the
// content can have a button with that name too (the Menu page shows
// `<Menu trigger={<Button>Menu</Button>}>`), and there the check stopped with "the check could not
// run: React did not hydrate the control". Needs Chromium (./chromium.mjs): skipped without one,
// except in CI.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { auditInteractions } from '../interaction-audit.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

/** Links of a docs nav, the one at `current` (counted from 1) marked as the current page */
const links = (count, current) => Array.from({ length: count }, (_, i) => (i + 1 === current
  ? '<a href="/docs/current" aria-current="page">Current page</a>'
  : `<a href="/docs/page-${i + 1}">Page ${i + 1}</a>`)).join('');

// The phone docs menu button: shown below 1024px, where the sidebar is hidden; it opens the docs
// nav in a dialog
const PHONE_MENU = '<button type="button" class="docs-menu" aria-haspopup="dialog" aria-expanded="false">Menu</button>';

// What the Menu page shows: a menu whose trigger is a button named "Menu", with a current item
const MENU_DEMO = `<div>
<button type="button" class="demo-menu" aria-haspopup="menu" aria-expanded="false">Menu</button>
<div role="menu" hidden><a role="menuitem" href="#pricing">Pricing</a><a role="menuitem" href="#changelog" aria-current="page">Changelog</a></div>
</div>`;

// A demo dialog opened by a button named "Menu" too: not the docs menu
const DIALOG_DEMO = '<button type="button" class="demo-dialog" aria-haspopup="dialog">Menu</button>';

/**
 * A docs page laid out as the site lays it out: a sidebar that is hidden below 1024px, and there a
 * phone docs menu button that opens the docs nav, 60 links long, in a full-screen dialog.
 * @param {object} options
 * @param {'bar' | 'header' | 'none'} [options.phoneMenu] where the phone docs menu button is: in a
 *   bar above the page's content (as on the site), in the header, or nowhere
 * @param {number} [options.dialogCurrent] the place of the current page in the dialog's nav
 * @param {string} options.content the page's content
 */
const docsPage = ({ phoneMenu = 'bar', dialogCurrent = 2, content }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sidebar check</title>
<link rel="icon" href="data:,">
<style>
  body { margin: 0; font: 16px/1.5 sans-serif; }
  a { display: block; padding: 8px 16px; }
  .docs { display: flex; }
  .docs-sidebar { flex: none; width: 16rem; }
  .docs-sidebar nav { max-height: 100vh; overflow-y: auto; }
  .docs-menu { display: none; }
  .docs-dialog { position: fixed; inset: 0; display: flex; flex-direction: column; background: white; }
  .docs-dialog nav { flex: 1; overflow-y: auto; }
  @media (max-width: 1023px) {
    .docs-sidebar { display: none; }
    .docs-menu { display: inline-block; }
  }
</style>
</head>
<body>
<header><a href="/">Home</a>${phoneMenu === 'header' ? PHONE_MENU : ''}</header>
<div class="docs">
<div class="docs-sidebar"><nav aria-label="Documentation">${links(8, 2)}</nav></div>
<main>
${phoneMenu === 'bar' ? `<div class="docs-bar">${PHONE_MENU}</div>` : ''}
<h1>Menu</h1>
${content}
</main>
</div>
<footer><a href="#end">Footer</a></footer>
<script>
  // Stands in for React's hydration: the audit waits for a __reactProps$ key on a control before it
  // presses it
  const hydrate = (root) => { for (const el of root.querySelectorAll('a, button')) el.__reactProps$test = {}; };
  hydrate(document);
  const openDialog = (label, html, className = '') => {
    const dialog = document.createElement('div');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-label', label);
    dialog.className = className;
    dialog.innerHTML = html;
    document.body.append(dialog);
    hydrate(dialog);
  };
  for (const button of document.querySelectorAll('.docs-menu')) {
    button.addEventListener('click', () => {
      button.setAttribute('aria-expanded', 'true');
      openDialog('Documentation menu', '<button type="button" aria-label="Close menu">Close</button><nav aria-label="Documentation">' + ${JSON.stringify(links(60, dialogCurrent))} + '</nav>', 'docs-dialog');
    });
  }
  for (const button of document.querySelectorAll('.demo-menu')) {
    button.addEventListener('click', () => {
      button.setAttribute('aria-expanded', 'true');
      button.nextElementSibling.hidden = false;
    });
  }
  for (const button of document.querySelectorAll('.demo-dialog')) {
    button.addEventListener('click', () => openDialog('Demo', '<p>A demo dialog</p>'));
  }
</script>
</body>
</html>`;

const PAGES = {
  // the Menu page: the bar's button, then demos in the content with buttons named "Menu"
  '/docs/menu': docsPage({ content: `<p>Menu holds actions.</p>${MENU_DEMO}${DIALOG_DEMO}` }),
  // the phone docs menu button in the header, a demo menu in the content
  '/docs/menu-in-header': docsPage({ phoneMenu: 'header', content: MENU_DEMO }),
  // the phone docs menu opens at the top of its list, with the current page far below
  '/docs/current-out-of-view': docsPage({ dialogCurrent: 55, content: MENU_DEMO }),
  // a phone hides the sidebar, and only a demo button is named "Menu"
  '/docs/no-phone-menu': docsPage({ phoneMenu: 'none', content: MENU_DEMO }),
};

let server;
let base;
let browser;
let unavailable = '';

before(async () => {
  server = http.createServer((req, res) => {
    const body = PAGES[new URL(req.url, 'http://localhost').pathname];
    res.writeHead(body ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' });
    res.end(body ?? '');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  ({ browser, unavailable } = await launchChromium());
});

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const sidebar = (issues) => issues.filter((issue) => issue.startsWith('sidebar:'));

test('a demo button named "Menu" in the page does not keep the check from opening the phone docs menu', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = await auditInteractions(browser, base, '/docs/menu');
  assert.deepEqual(sidebar(issues), []);
  // and every other check ran too, and found nothing on the page (a check that could not run is an
  // issue too)
  assert.deepEqual(issues, []);
});

test('the phone docs menu button is found in the header too, with a demo button named "Menu" in the page', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(sidebar(await auditInteractions(browser, base, '/docs/menu-in-header')), []);
});

test('next to a demo button named "Menu", a phone docs menu that opens with the current page out of view is still reported', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = sidebar(await auditInteractions(browser, base, '/docs/current-out-of-view'));
  assert.equal(issues.length, 1, issues.join('\n'));
  assert.match(issues[0], /^sidebar: 375px: the phone docs menu opens with the current page "Current page" out of view, at y \d+$/);
});

test('a docs page that hides its sidebar on a phone and has no phone docs menu is reported, not passed', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const issues = sidebar(await auditInteractions(browser, base, '/docs/no-phone-menu'));
  assert.equal(issues.length, 1, issues.join('\n'));
  assert.match(issues[0], /^sidebar: 375px: the docs sidebar is hidden and no button named "Menu" opens it/);
});
