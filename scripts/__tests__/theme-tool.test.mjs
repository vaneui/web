// The theme generator says how VaneUI looks with a brand color, so its colors are read from painted buttons.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button } from '@vaneui/ui';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const CSS = fs.readFileSync(require.resolve('@vaneui/ui/css'), 'utf8');
/** The generator's presets, two bright brands with dark text on their fill, a gray and a near-black */
const BRANDS = ['#7c3aed', '#2563eb', '#0d9488', '#16a34a', '#d97706', '#ea580c', '#e11d48', '#475569', '#f97316', '#f43f5e', '#facc15', '#111827'];
const AA = 4.5;

/** A module of lib/color, loaded through tsx once Chromium is there: as CommonJS, for imports without an extension */
async function load(name) {
  const tsx = await import('tsx/cjs/api');
  return tsx.require(path.join(here, `../../lib/color/${name}.ts`), import.meta.url);
}

let browser;
let unavailable = '';
before(async () => {
  ({ browser, unavailable } = await launchChromium());
});
after(async () => {
  await browser?.close();
});

/**
 * A page of outline and filled accent buttons, one pair per theme, under the CSS that the generator exports.
 * @param {{ id: string, scheme: string, style: Record<string, string> }[]} themes
 */
async function buttonsPage(themes) {
  const button = (id, filled) => renderToStaticMarkup(createElement(Button, { accent: true, filled, id, style: { transition: 'none' } }, 'Save'));
  const cells = themes.map(({ id, scheme, style }) => {
    const css = Object.entries(style).map(([name, value]) => `${name}:${value}`).join(';');
    return `<div data-theme="${scheme}" style="${css};background:var(--color-bg-primary)">${button(`outline-${id}`, false)}${button(`filled-${id}`, true)}</div>`;
  });
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html><head><style>${CSS}</style></head><body>${cells.join('')}</body></html>`);
  const session = await page.context().newCDPSession(page);
  await session.send('DOM.enable');
  await session.send('CSS.enable');
  const { root } = await session.send('DOM.getDocument');
  /** The 8-bit background and text of `#id`, at rest, hovered or pressed */
  const paint = async (id, forcedPseudoClasses = []) => {
    const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector: `#${id}` });
    await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses });
    return page.locator(`#${id}`).evaluate((el) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const ink = canvas.getContext('2d', { willReadFrequently: true });
      const channels = (color) => {
        ink.clearRect(0, 0, 1, 1);
        ink.fillStyle = color;
        ink.fillRect(0, 0, 1, 1);
        const [r, g, b] = ink.getImageData(0, 0, 1, 1).data;
        return { r: r / 255, g: g / 255, b: b / 255 };
      };
      const s = getComputedStyle(el);
      return { bg: channels(s.backgroundColor), text: channels(s.color) };
    });
  };
  return { page, paint };
}

test('the hovered button is checked in the colors it is painted in', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { parseColor, contrastRatio } = await load('color');
  const { generateTheme, roleStyle } = await load('theme');
  const themes = BRANDS.flatMap((hex) => ['accessible', 'exact'].flatMap((mode) => ['light', 'dark'].map((scheme) => {
    const theme = generateTheme(parseColor(hex).oklch, { mode });
    return { id: `${hex.slice(1)}-${mode}-${scheme}`, scheme, style: roleStyle(theme, scheme), checks: theme.checks[scheme] };
  })));
  const { page, paint } = await buttonsPage(themes);
  const wrong = [];
  for (const { id, checks } of themes) {
    for (const [label, states] of [['Text on the filled button', []], ['Text on the hovered button', ['hover']]]) {
      const said = checks.find((c) => c.label === label);
      assert.ok(said, `${id}: no check "${label}"`);
      const painted = await paint(`filled-${id}`, states);
      const ratio = contrastRatio(painted.text, painted.bg);
      // Rounding to 8 bits can move a ratio near the limit by a tenth, and a mix in another space by a few percent
      const samePass = said.pass === ratio >= AA || Math.abs(ratio - AA) < 0.1;
      if (!samePass || Math.abs(said.ratio - ratio) > ratio * 0.04) {
        wrong.push(`${id}: "${label}" says ${said.ratio.toFixed(2)}:1, the button is painted at ${ratio.toFixed(2)}:1`);
      }
    }
  }
  await page.close();
  assert.deepEqual(wrong, []);
});

test('a pressed accent button goes one step past the hovered one, in light and in dark, as with the library\'s own colors', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { parseColor, rgbToOklch } = await load('color');
  const { generateTheme, roleStyle } = await load('theme');
  const themes = ['light', 'dark'].flatMap((scheme) => [
    { id: `library-${scheme}`, scheme, style: {} },
    ...BRANDS.map((hex) => ({ id: `${hex.slice(1)}-${scheme}`, scheme, style: roleStyle(generateTheme(parseColor(hex).oklch), scheme) })),
  ]);
  const { page, paint } = await buttonsPage(themes);
  const wrong = [];
  for (const { id, scheme } of themes) {
    for (const variant of ['outline', 'filled']) {
      const lightness = async (...states) => rgbToOklch((await paint(`${variant}-${id}`, states)).bg).l;
      const rest = await lightness();
      const hover = await lightness('hover');
      const press = await lightness('hover', 'active');
      // An outline button gets lighter under the pointer in dark, any other darker
      const way = variant === 'outline' && scheme === 'dark' ? 1 : -1;
      if ((hover - rest) * way < 0.01 || (press - hover) * way < 0.01) {
        wrong.push(`${variant} ${id}: lightness ${[rest, hover, press].map((l) => l.toFixed(3)).join(', ')} at rest, hovered, pressed`);
      }
    }
  }
  await page.close();
  assert.deepEqual(wrong, []);
});
