// The landing's theming section shows CSS to copy, so each line of it must do something with the prebuilt stylesheet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Module from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { themes, type ThemeKey } from '../../app/landing/data/themes';
import { serializeCssVars } from '../../app/landing/data/themeUtils';

// The section imports stylesheets, which Node cannot load: they read as empty modules here
(Module as unknown as { _extensions: Record<string, (m: { exports: unknown }) => void> })
  ._extensions['.css'] = (m) => { m.exports = {}; };

const CSS = readFileSync(require.resolve('@vaneui/ui/css'), 'utf8');
const SNIPPETS = (Object.keys(themes) as ThemeKey[]).map((key) => [key, serializeCssVars(themes[key].cssVars)] as const);
const setIn = (css: string) => [...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]);
const readIn = (css: string) => [...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]);

test('the CSS of an example theme sets variables the library reads, to values it finds without Tailwind', () => {
  const read = new Set(readIn(CSS));
  const declared = new Set(setIn(CSS));
  const wrong = SNIPPETS.flatMap(([key, css]) => {
    const set = setIn(css);
    assert.ok(set.length > 0, `${key} has CSS to show`);
    return [
      ...set.filter((name) => !read.has(name)).map((name) => `${key}: nothing reads ${name}`),
      ...readIn(css).filter((name) => !declared.has(name) && !set.includes(name)).map((name) => `${key}: ${name} has no value in the prebuilt stylesheet`),
    ];
  });
  assert.deepEqual(wrong, []);
});

test('the demo sets the variables where the CSS says, on an element around the card', async () => {
  const { Theming } = await import('../../app/landing/Theming');
  const html = renderToStaticMarkup(createElement(Theming));
  const card = html.match(/<\w+[^>]*class="[^"]*\bvane-card\b[^"]*"[^>]*>/g)!.at(-1)!;
  // The section opens on one theme: the one whose button is pressed
  const [, label] = html.match(/aria-pressed="true"[^>]*>(?:<[^>]+>)*([A-Z][a-z]+)/)!;
  const [, css] = SNIPPETS.find(([key]) => themes[key].label === label)!;
  for (const name of setIn(css)) {
    assert.ok(!card.includes(name), `the card itself sets ${name}: ${card.slice(0, 200)}`);
    assert.ok(html.slice(0, html.lastIndexOf(card)).includes(name), `nothing around the card sets ${name}`);
  }
});

test('the section says what ThemeProvider sets, and leaves the CSS variables to your own CSS', async () => {
  const { Theming } = await import('../../app/landing/Theming');
  const text = renderToStaticMarkup(createElement(Theming)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const claims = text.split(/(?<=[.:])\s/).filter((sentence) => /ThemeProvider/.test(sentence));
  assert.ok(claims.length > 0, 'the section says what ThemeProvider does');
  assert.deepEqual(claims.filter((sentence) => /CSS variables/.test(sentence)), []);
});
