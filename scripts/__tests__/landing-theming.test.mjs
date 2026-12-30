// A reader copies the CSS of an example theme onto a wrapper, so it must reach the components from there.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button, Card, Chip, Col, Divider, Input, Text, ThemeProvider, Title } from '@vaneui/ui';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const CSS = fs.readFileSync(require.resolve('@vaneui/ui/css'), 'utf8');

let browser;
let unavailable = '';
before(async () => {
  ({ browser, unavailable } = await launchChromium());
});
after(async () => {
  await browser?.close();
});

async function load(name) {
  const tsx = await import('tsx/cjs/api');
  return tsx.require(path.join(here, `../../app/landing/data/${name}.ts`), import.meta.url);
}

/** Every surface, text and control color an example theme may set, in the theme's own default props */
const sampler = (defaults) => renderToStaticMarkup(h(ThemeProvider, { themeDefaults: defaults },
  ...['primary', 'secondary', 'success'].map((appearance) => h(Card, { key: appearance, [appearance]: true },
    h(Title, { [appearance]: true }, 'Title'), h(Text, { [appearance]: true }, 'Text'), h(Divider, { [appearance]: true }), h(Chip, { [appearance]: true }, 'Chip'),
    h(Input, { [appearance]: true, 'aria-label': 'Name' }),
    h(Col, null, ...['outline', 'filled', 'ghost'].map((variant) => h(Button, { key: variant, [appearance]: true, [variant]: true }, 'Button')))))));

/** Runs in the page: how every element of the sampler is painted */
const paint = () => [...document.querySelectorAll('.theme-wrapper *')].map((el) => {
  const s = getComputedStyle(el);
  return [s.color, s.backgroundColor, s.borderTopColor, s.borderTopWidth, s.borderBottomColor, s.borderTopLeftRadius, s.boxShadow, s.width, s.height].join(' ');
}).join('\n');

test('every line of an example theme\'s CSS changes the components inside the wrapper it is written for', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { themes } = await load('themes');
  const { serializeCssVars } = await load('themeUtils');
  const page = await browser.newPage();
  const wrong = [];
  for (const [key, { defaults, cssVars }] of Object.entries(themes)) {
    const snippet = serializeCssVars(cssVars);
    await page.setContent(`<!doctype html><html data-theme="light"><head><style>${CSS} *, ::before, ::after { transition: none !important; }</style><style id="theme"></style></head>
      <body><div class="theme-wrapper">${sampler(defaults)}</div></body></html>`);
    const session = await page.context().newCDPSession(page);
    await session.send('DOM.enable');
    await session.send('CSS.enable');
    const { root } = await session.send('DOM.getDocument');
    const { nodeIds } = await session.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '.theme-wrapper button' });
    /** At rest, then with every button hovered and pressed */
    const painted = async (css) => {
      await page.evaluate((text) => { document.getElementById('theme').textContent = text; }, css);
      const states = [];
      for (const forcedPseudoClasses of [[], ['hover'], ['hover', 'active']]) {
        for (const nodeId of nodeIds) await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses });
        states.push(await page.evaluate(paint));
      }
      return states.join('\n\n');
    };
    const themed = await painted(snippet);
    for (const [line, name, value] of snippet.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      // Another value in its place, since a theme may repeat one the library has
      const other = /^\d/.test(value) ? value.replace(/^[\d.]+/, (n) => String(Number(n) * 3 + 1)) : 'rgb(0, 200, 120)';
      if ((await painted(snippet.replace(line, `${name}: ${other};`))) === themed) wrong.push(`${key}: ${line}`);
    }
  }
  await page.close();
  assert.deepEqual(wrong, [], 'lines that change nothing, whatever their value');
});
