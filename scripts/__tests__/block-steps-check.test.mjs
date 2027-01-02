// The audit of the steps above a block's code, on small pages that share only `data-block-step` with the site.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { auditBlockSteps } from '../audit-site.mjs';
import { longCode } from '../interaction-audit.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

const ALL = [
  '"use client";', '', 'import { useState } from "react";', 'import {', '  Card, Col,', '} from "@vaneui/ui";',
  'import { BarChart } from "@vaneui/charts";', 'import { Bell } from "lucide-react";', '',
  'export function Block() {', '  const [open] = useState(false);', '  return <Card className="w-8">{String(open)}<Bell /><BarChart /></Card>;', '}',
];
const PLAIN = ['import { Card } from "@vaneui/ui";', '', 'export function Block() {', '  return <Card>Hi</Card>;', '}'];

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const copyButton = (name, value, said = 'Copied') => `<button aria-label="${name}" data-value="${escape(value)}" data-said="${said}">copy</button><span role="status" class="sr"></span>`;
const sample = (lines) => `<pre tabindex="0"><code>${lines.map((line) => `<div class="token-line">${escape(line) || '\n'}</div>`).join('')}</code></pre>`;

/** A block page; `wrong` names what it does wrong */
function blockPage(all, wrong) {
  let code = all ? ALL : PLAIN;
  if (wrong.has('no-line')) code = ALL.slice(2);
  const packages = all ? ['@vaneui/ui', '@vaneui/charts', 'lucide-react'] : ['@vaneui/ui'];
  if (wrong.has('package-missing')) packages.pop();
  if (wrong.has('package-extra')) packages.push('@vaneui/md');
  const command = `npm install ${packages.join(' ')}`;
  const install = `<div data-block-step="install"${wrong.has('command-cut') ? ' class="cut"' : ''}><p>1. Install the packages.</p>
    <p class="command"><span>$&nbsp;</span>${command}</p>${copyButton('Copy install command', wrong.has('copies-prompt') ? `$ ${command}` : command, wrong.has('silent') ? '' : 'Copied')}</div>`;
  const styles = all && !wrong.has('no-styles')
    ? `<div data-block-step="styles"><p>2. Add this line to your main CSS file.</p>${sample([`@import "@vaneui/charts/${wrong.has('styles-name') ? 'styles' : 'css'}";`])}</div>` : '';
  const anchor = wrong.has('dead-link') ? 'option-9' : 'option-1';
  let note = all ? `This block needs the <a href="/docs/getting-started/installation#${anchor}">Tailwind CSS setup</a>.`
    : 'This block works with either <a href="/docs/getting-started/installation">setup of VaneUI</a>.';
  if (wrong.has('no-note')) note = 'See the <a href="/docs/getting-started/installation">installation guide</a>.';
  if (wrong.has('no-link')) note = 'This block needs the Tailwind CSS setup.';
  const tailwind = `<p data-block-step="tailwind"${wrong.has('script-only') ? ' hidden' : ''}>${note}</p>`;
  const file = `<div data-block-step="code">${copyButton('Copy', `${code.join('\n')}\n`)}${sample(code)}</div>`;
  const steps = wrong.has('order') ? [file, install, styles, tailwind] : [install, styles, tailwind, file];
  return `<main><h1>Block</h1><h2>Copy the code</h2>${steps.join('')}</main>`;
}

const html = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Steps</title><link rel="icon" href="data:,">
<style>
  body { margin: 0; padding: 16px; font: 14px/20px sans-serif; }
  p { margin: 0; overflow-wrap: anywhere; }
  pre { overflow-x: auto; }
  .cut .command { overflow: hidden; white-space: nowrap; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style></head><body>${body}<script>
  for (const button of document.querySelectorAll('button')) {
    button.__reactProps$test = {};
    button.onclick = () => navigator.clipboard.writeText(button.dataset.value).then(() => { button.nextElementSibling.textContent = button.dataset.said; });
  }
  for (const el of document.querySelectorAll('[hidden]')) el.hidden = false;
</script></body></html>`;

let server;
let base;
let browser;
let unavailable = '';

before(async () => {
  server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const wrong = new Set((url.searchParams.get('wrong') ?? '').split(','));
    const body = url.pathname === '/docs/getting-started/installation' ? '<main><h1>Installation</h1><h3 id="option-1">Option 1</h3></main>'
      : blockPage(!url.pathname.endsWith('plain'), wrong);
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(html(body));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  ({ browser, unavailable } = await launchChromium());
});

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

test('a page with every step and a page with only the command and the note pass', { timeout: 60_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await auditBlockSteps(browser, base, '/blocks/all'), []);
  assert.deepEqual(await auditBlockSteps(browser, base, '/blocks/plain'), []);
  // The line to import is a code sample of its own, and not a second copy of the file
  assert.deepEqual(await longCode(browser, base, '/blocks/all'), []);
});

test('each wrong step is reported', { timeout: 180_000 }, async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  for (const [wrong, pattern] of [
    ['order', /^1280px: the steps to use the code are code, install, styles, tailwind, not install, styles, tailwind, code$/],
    ['no-styles', /the steps to use the code are install, tailwind, code, not install, styles, tailwind, code/],
    ['script-only', /without JavaScript, the steps to use the code are install, styles, code, not/],
    ['package-missing', /the install command leaves out lucide-react/],
    ['package-extra', /the install command names @vaneui\/md, which the code does not import/],
    ['command-cut', /^320px: the install step is cut off: "npm install/],
    ['styles-name', /no line to import @vaneui\/charts\/css/],
    ['no-note', /the setup note says neither/],
    ['no-link', /the setup note does not link to the setup in the installation guide/],
    ['dead-link', /links to \/docs\/getting-started\/installation#option-9, which is not there/],
    ['no-line', /the code has a handler or a hook and starts with "import \{ useState \} from "react";", not "use client"/],
    ['copies-prompt', /the copy button of the install step copies "\$ npm install/],
    ['silent', /the copy button of the install step does not announce the copy/],
  ]) {
    const issues = await auditBlockSteps(browser, base, `/blocks/all?wrong=${wrong}`);
    assert.ok(issues.some((issue) => pattern.test(issue)), `${wrong}: nothing matches ${pattern}:\n${issues.join('\n') || '(no issues)'}`);
  }
});
