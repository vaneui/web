// The example themes of the landing: their CSS, which a reader copies onto a wrapper, and the card shown under each.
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

async function load(file) {
  const tsx = await import('tsx/cjs/api');
  return tsx.require(path.join(here, '../..', file), import.meta.url);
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
  const { themes } = await load('app/landing/data/themes.ts');
  const { serializeCssVars } = await load('app/landing/data/themeUtils.ts');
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

/** Runs in the page: each text of an element, its color and the color behind it, as an 8-bit screen paints them */
const readTexts = (root) => {
  const ink = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  /** The colors on top of each other, the lowest first */
  const blend = (colors) => {
    ink.clearRect(0, 0, 1, 1);
    for (const color of colors) {
      ink.fillStyle = color;
      ink.fillRect(0, 0, 1, 1);
    }
    const [r, g, b] = ink.getImageData(0, 0, 1, 1).data;
    return { r: r / 255, g: g / 255, b: b / 255 };
  };
  const texts = [];
  const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const words = nodes.currentNode.data.trim();
    const el = nodes.currentNode.parentElement;
    if (!words || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const behind = ['white'];
    for (let p = el; p; p = p.parentElement) behind.splice(1, 0, getComputedStyle(p).backgroundColor);
    texts.push({ words, text: blend([...behind, getComputedStyle(el).color]), behind: blend(behind) });
  }
  return texts;
};

test('every text of the card under the theme picker reads at 4.5:1, in each theme, light and dark, at rest and hovered', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { themes } = await load('app/landing/data/themes.ts');
  const { Theming } = await load('app/landing/Theming.tsx');
  const { dog } = await load('app/landing/content.ts');
  const { contrastRatio } = await load('lib/color/color.ts');
  const { balanced } = themes;
  const page = await browser.newPage();
  const session = await page.context().newCDPSession(page);
  await session.send('DOM.enable');
  await session.send('CSS.enable');
  const card = page.locator('.vane-card:has(img)');
  const faint = [];
  for (const [key, theme] of Object.entries(themes)) {
    // The section opens with Balanced picked, so each theme takes its place for one render
    themes.balanced = theme;
    const section = renderToStaticMarkup(h(Theming));
    themes.balanced = balanced;
    for (const scheme of ['light', 'dark']) {
      await page.setContent(`<!doctype html><html data-theme="${scheme}"><head><style>${CSS} *, ::before, ::after { transition: none !important; }</style></head>
        <body style="background: var(--color-bg-primary)">${section}</body></html>`);
      const { root } = await session.send('DOM.getDocument');
      const { nodeIds } = await session.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '.vane-card:has(img) *' });
      for (const [state, forcedPseudoClasses] of [['at rest', []], ['hovered', ['hover']]]) {
        for (const nodeId of nodeIds) await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses });
        const texts = await card.evaluate(readTexts);
        assert.deepEqual(texts.map(({ words }) => words), [dog.name, dog.gender, dog.description, 'Adopt', 'Learn more'], `${key}: the texts of the card`);
        for (const { words, text, behind } of texts) {
          const ratio = contrastRatio(text, behind);
          if (ratio < 4.5) faint.push(`${key}, ${scheme}: "${words.slice(0, 30)}" ${state} is ${ratio.toFixed(2)}:1`);
        }
      }
    }
  }
  await page.close();
  assert.deepEqual(faint, []);
});
