// An `anatomy` fence draws a labelled picture of a component's named parts, in place of a code block:
//
//     ```anatomy
//     card
//     ```
//
// The body is one key: card, modal, field, menu, table or accordion. Every part name of the key is
// text a screen reader reads (a figure with a figcaption, or a list), and the key alone is never
// shown as code. The .md route and llms-full.txt print the parts as text, so a reader of the
// Markdown gets them too. How the picture looks in light and dark and that it fits a 320px screen
// are checked in a browser by scripts/audit-site.mjs (anatomyIssues). Run with (the registry
// stubbed below must exist, so build the examples first):
//   npm run build:examples && npx tsx --test lib/docs/__tests__/anatomy.test.ts

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import Module from 'node:module';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createElement, Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { docsDataDir } from '../includes.mjs';
import { renderPageMarkdown } from '../renderPageMarkdown';
import type { DocPageMeta, DocSectionMeta } from '../../../app/docs/docsMetadata';

/** The parts each key names, as the docs pages list them */
const PARTS: Record<string, string[]> = {
  card: ['CardHeader', 'CardBody', 'CardFooter'],
  modal: ['ModalHeader', 'ModalBody', 'ModalFooter', 'ModalCloseButton'],
  field: ['label', 'control', 'description', 'error'],
  menu: ['trigger', 'MenuLabel', 'MenuItem', 'Divider'],
  table: ['Caption', 'Thead', 'Tbody', 'Tfoot', 'Tr', 'Th', 'Td'],
  accordion: ['AccordionItem', 'summary row', 'content', 'chevron'],
};

// The page's live examples come from the registry the examples build writes; this page has none
const SLUG = 'anatomy-fixture';
function NoDemos({ fallback = null }: { id: string; fallback?: ReactNode }) {
  return createElement(Fragment, null, fallback);
}
const registryFile = require.resolve('../../../app/docs/.generated/examples/registry');
if (!require.cache[registryFile]) {
  const registry = new Module(registryFile);
  registry.filename = registryFile;
  registry.loaded = true;
  registry.exports = { pageDemos: { [SLUG]: NoDemos } };
  require.cache[registryFile] = registry;
}
/* eslint-disable @typescript-eslint/no-require-imports -- loaded after the registry stub above */
const { DocsMarkdown } = require('../../../app/docs/DocsMarkdown') as typeof import('../../../app/docs/DocsMarkdown');
/* eslint-enable @typescript-eslint/no-require-imports */

const renderPage = (md: string) => renderToStaticMarkup(createElement(DocsMarkdown, { md, slug: SLUG }));
const fence = (key: string, indent = '') => [`${indent}\`\`\`anatomy`, `${indent}${key}`, `${indent}\`\`\``].join('\n');

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const decode = (text: string) => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');

/** The markup of the first element whose opening tag matches `open`, with all it holds */
function elementAt(html: string, open: RegExp): string | null {
  const start = html.search(open);
  if (start < 0) return null;
  const token = /<\/?([a-zA-Z][\w-]*)\b[^>]*>/g;
  token.lastIndex = start;
  let depth = 0;
  for (let m = token.exec(html); m; m = token.exec(html)) {
    const [whole, name] = m;
    if (VOID.has(name.toLowerCase()) || whole.endsWith('/>')) continue;
    depth += whole.startsWith('</') ? -1 : 1;
    if (depth === 0) return html.slice(start, m.index + whole.length);
  }
  return null;
}

/**
 * The text a screen reader reads in a fragment, and what it hears inside list items: each text node
 * outside an element that is aria-hidden, hidden or inert
 */
function readable(fragment: string): { read: string; listed: string } {
  const stack: { name: string; hides: boolean; li: boolean }[] = [];
  let read = '';
  let listed = '';
  const token = /<\/?([a-zA-Z][\w-]*)\b([^>]*)>|([^<]+)/g;
  for (const [whole, name, attrs, text] of fragment.matchAll(token)) {
    if (text !== undefined) {
      if (stack.some((s) => s.hides)) continue;
      read += ` ${decode(text)}`;
      if (stack.some((s) => s.li)) listed += ` ${decode(text)}`;
      continue;
    }
    if (whole.startsWith('</')) { stack.pop(); continue; }
    if (VOID.has(name.toLowerCase()) || whole.endsWith('/>')) continue;
    const hides = /\baria-hidden="true"|\shidden(?:[\s=>]|$)|\sinert(?:[\s=>]|$)/.test(` ${attrs}`);
    stack.push({ name, hides, li: name.toLowerCase() === 'li' });
  }
  return { read: read.replace(/\s+/g, ' '), listed: listed.replace(/\s+/g, ' ') };
}

const names = (text: string, part: string) => new RegExp(`(^|[^\\w])${part}($|[^\\w])`, 'i').test(text);

test('an anatomy fence draws its component\'s parts as text a screen reader reads, for each of the six keys', () => {
  for (const [key, parts] of Object.entries(PARTS)) {
    const html = renderPage(['## Anatomy', '', fence(key), ''].join('\n'));
    const picture = elementAt(html, new RegExp(`<[a-z]+\\b[^>]*\\bdata-anatomy="${key}"`));
    assert.ok(picture, `${key}: no element with data-anatomy="${key}"`);
    const { read, listed } = readable(picture);
    const figure = /^<figure\b/.test(picture) || /<figure\b/.test(picture);
    const captioned = figure && /<figcaption\b/.test(picture);
    for (const part of parts) {
      assert.ok(names(read, part), `${key}: a screen reader does not read "${part}" in: ${read.slice(0, 300)}`);
      assert.ok(captioned || names(listed, part), `${key}: "${part}" is neither in a figure with a caption nor in a list item`);
    }
    // The picture stands in for the fence: no code block, and the key is no line of code
    assert.doesNotMatch(html, /<pre\b/, `${key}: the fence is drawn as a code block`);
  }
});

test('an anatomy fence in a list item draws the same picture', () => {
  const html = renderPage(['- The parts of a Card:', '', fence('card', '  '), ''].join('\n'));
  const picture = elementAt(html, /<[a-z]+\b[^>]*\bdata-anatomy="card"/);
  assert.ok(picture, 'no anatomy picture in the list item');
  for (const part of PARTS.card) assert.ok(names(readable(picture).read, part), part);
  assert.doesNotMatch(html, /<pre\b/);
});

test('an anatomy fence that names no component fails loudly, naming the key, instead of drawing an empty box', () => {
  assert.throws(() => renderPage(fence('cards')), /cards/);
});

// The page's Markdown (.md route, llms-full.txt) names the parts, as a `reference` fence prints its data
const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'docs-anatomy-')));
after(() => rmSync(root, { recursive: true, force: true }));
const file = path.join(docsDataDir(root), 'layout-components', 'card.md');
mkdirSync(path.dirname(file), { recursive: true });
writeFileSync(file, ['---', 'title: Card', '---', '', '## Anatomy', '', fence('card'), '', 'After.', ''].join('\n'));
const section = { slug: 'layout-components', name: 'Layout', pages: [] } as unknown as DocSectionMeta;
const page = { slug: 'card', name: 'Card', description: 'A surface.' } as unknown as DocPageMeta;

test('the page Markdown (.md route, llms-full.txt) names the parts of an anatomy fence instead of printing the key', () => {
  const md = renderPageMarkdown(root, section, page);
  assert.doesNotMatch(md, /```anatomy/, md);
  for (const part of PARTS.card) assert.ok(md.includes(part), `the Markdown does not name ${part}:\n${md}`);
  assert.ok(md.includes('After.'), 'the text after the fence is kept');
});
