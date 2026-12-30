// A props table is wider than a phone: it scrolls in its own box, with every name and default whole.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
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

/** Runs in the page: how each table sits in its box, and which cells of its first three columns break a word */
function readTables() {
  const lines = (cell) => {
    const range = document.createRange();
    const tops = new Set();
    const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement.getBoundingClientRect().width <= 1) continue;
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) tops.add(Math.round(r.top));
    }
    return tops.size;
  };
  return {
    pageScrolls: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    tables: [...document.querySelectorAll('table')].map((table) => {
      const box = table.closest('[role=region]');
      const cells = [...table.rows].flatMap((row) => [...row.cells].slice(0, 3));
      return {
        label: box?.getAttribute('aria-label'),
        scrolls: box ? /auto|scroll/.test(getComputedStyle(box).overflowX) && box.scrollWidth > box.clientWidth : false,
        right: box ? Math.round(box.getBoundingClientRect().right) : null,
        broken: cells.filter((cell) => lines(cell) > 1).map((cell) => cell.textContent),
      };
    }),
  };
}

test('on a phone a props table scrolls in its own box, and breaks no prop, category or default', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const { require: load } = await import('tsx/cjs/api');
  const { DocsPropsTable } = load(path.join(here, '../../app/docs/DocsPropsTable.tsx'), import.meta.url);
  const markup = ['button.main', 'text', 'card.main']
    .map((node) => renderToStaticMarkup(createElement(DocsPropsTable, { node, title: `${node} props` }))).join('')
    .replaceAll('<details', '<details open');
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html><head><style>${CSS}</style></head><body style="margin:16px">${markup}</body></html>`);
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 800 });
    const { pageScrolls, tables } = await page.evaluate(readTables);
    assert.equal(tables.length, 6, 'two tables for each component');
    assert.ok(pageScrolls <= 0, `at ${width}px the page scrolls sideways by ${pageScrolls}px`);
    for (const table of tables) {
      assert.ok(table.scrolls, `at ${width}px "${table.label}" does not scroll in its own box`);
      assert.ok(table.right <= width, `at ${width}px "${table.label}" runs past the screen`);
      assert.deepEqual(table.broken, [], `at ${width}px "${table.label}" breaks these over two lines`);
    }
  }
  await page.close();
});
