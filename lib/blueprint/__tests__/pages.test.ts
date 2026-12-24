// Which pages show a blueprint drawing: the data file (app/blueprint/pages.tsx) against the docs
// pages, the audit's list (BLUEPRINTS in scripts/audit-site.mjs) and what a reader downloads; and
// the landing's sections, where the zoom drawing is one. What a drawing shows, its sizes and its
// labels, is measured in a browser by scripts/audit-site.mjs.
// Run with:
//   npx tsx --test lib/blueprint/__tests__/pages.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import Module from 'node:module';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppRouterContext, type AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { PathnameContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import { docsSectionsMeta } from '../../../app/docs/docsMetadata';

// Stylesheets read as empty modules in Node; the app's modules are imported inside the tests, after this
(Module as unknown as { _extensions: Record<string, (m: { exports: unknown }) => void> })
  ._extensions['.css'] = (m) => { m.exports = {}; };

/** The component pages with a drawing, and the ones of the same categories without one on purpose */
const DRAWN: Record<string, string[]> = {
  'basic-components': ['button', 'icon-button', 'navlink', 'badge', 'chip', 'code', 'kbd', 'icon', 'alert', 'spinner', 'progress', 'avatar', 'breadcrumb'],
  'form-components': ['input', 'checkbox', 'label', 'field', 'textarea', 'select', 'radio', 'segmented-control', 'switch'],
  'typography-components': ['text', 'page-title', 'section-title', 'title', 'list', 'blockquote'],
  'layout-components': ['card', 'row', 'col', 'stack', 'accordion', 'grid', 'img', 'table'],
};
const LEFT_OUT: Record<string, string[]> = {
  'basic-components': ['mark', 'skeleton'],
  'form-components': ['forms'],
  'typography-components': ['link'],
  'layout-components': ['container', 'section', 'divider'],
  'overlay-components': ['overlay', 'modal', 'popup', 'menu', 'tooltip'],
};
const SLUGS = Object.values(DRAWN).flat();
/** The page with the five Button sizes on one ruler */
const LADDER = 'spacing-and-layout';

const pagesOf = (category: string) => docsSectionsMeta.find((section) => section.slug === category)!.pages.map((page) => page.slug);

test('every component page either has a drawing or is left out on purpose', () => {
  for (const category of Object.keys(LEFT_OUT)) {
    assert.deepEqual(pagesOf(category).toSorted(), [...(DRAWN[category] ?? []), ...LEFT_OUT[category]].toSorted(), category);
  }
  assert.ok(pagesOf('foundations').includes(LADDER));
});

test('the data file draws exactly the pages asked for, and the size ladder on spacing and layout', async () => {
  const { blueprintPages, ladderPages } = await import('../../../app/blueprint/pages');
  assert.deepEqual(Object.keys(blueprintPages).toSorted(), SLUGS.toSorted());
  assert.deepEqual([...ladderPages], [LADDER]);
});

test('each component page marks one to six sizes', async () => {
  const { blueprintPages } = await import('../../../app/blueprint/pages');
  const counts = Object.entries(blueprintPages).map(([slug, page]) => [slug, page.marks.length] as const);
  assert.ok(counts.length > 0);
  assert.deepEqual(counts.filter(([, count]) => count < 1 || count > 6), []);
});

test('the audit expects a drawing on the same pages, and on the landing', async () => {
  const { BLUEPRINTS } = await import('../../../scripts/audit-site.mjs');
  const expected = [
    ['/', 'zoom'],
    [`/docs/foundations/${LADDER}`, 'sizes'],
    ...Object.entries(DRAWN).flatMap(([category, slugs]) => slugs.map((slug) => [`/docs/${category}/${slug}`, slug])),
  ];
  assert.deepEqual([...BLUEPRINTS].toSorted(), expected.toSorted());
});

/* ---------- what a reader downloads ---------- */

const ROOT = path.resolve(__dirname, '../../..');
const PAGES = path.join(ROOT, 'app/blueprint/pages.tsx');

const sources = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const file = path.join(dir, entry.name);
  if (entry.isDirectory()) return entry.name.startsWith('.') || entry.name === '__tests__' ? [] : sources(file);
  return /\.tsx?$/.test(entry.name) ? [file] : [];
});

/** The project's own modules a file imports when it loads (not `import type`, and not `import()`, which loads later) */
function imported(file: string): string[] {
  const source = fs.readFileSync(file, 'utf8');
  return [...source.matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\sfrom\s*)?['"](\.[^'"]+)['"]/gm)].flatMap(([, specifier]) => {
    const target = path.resolve(path.dirname(file), specifier);
    return ['', '.ts', '.tsx', '/index.ts', '/index.tsx'].map((ending) => target + ending).filter((found) => fs.existsSync(found) && fs.statSync(found).isFile()).slice(0, 1);
  });
}

test('a docs page does not download the drawings of the other pages: no client component loads the data file', () => {
  assert.ok(fs.existsSync(PAGES), 'app/blueprint/pages.tsx does not exist');
  const isClient = (file: string) => /^\s*(?:\/\/[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*['"]use client['"]/.test(fs.readFileSync(file, 'utf8'));
  assert.equal(isClient(PAGES), false, 'app/blueprint/pages.tsx is a client component');
  // Everything a client component imports is sent to the browser with it
  const wayTo = (starts: string[]) => {
    const cameFrom = new Map<string, string>(starts.map((file) => [file, '']));
    for (const [file] of cameFrom) for (const next of imported(file)) if (!cameFrom.has(next)) cameFrom.set(next, file);
    const way: string[] = [];
    for (let file = cameFrom.has(PAGES) ? PAGES : ''; file; file = cameFrom.get(file) ?? '') way.unshift(path.relative(ROOT, file));
    return way;
  };
  assert.deepEqual(wayTo(sources(path.join(ROOT, 'app')).filter(isClient)), [], 'a client component sends every drawing to the browser');
  // and the data file is used, by the docs page on the server
  assert.ok(wayTo([path.join(ROOT, 'app/docs/[category]/[slug]/page.tsx')]).length > 0, 'the docs page does not load app/blueprint/pages.tsx');
});

/* ---------- the landing ---------- */

test('the landing shows the details between the principles and theming, and its sections count from 01 to 06', async () => {
  const { Landing } = await import('../../../app/landing/Landing');
  const router = { push() {}, replace() {}, back() {}, forward() {}, refresh() {}, prefetch() {} } as unknown as AppRouterInstance;
  const html = renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router },
    createElement(PathnameContext.Provider, { value: '/' }, createElement(Landing))));
  // The text of the page, a line for each run between two tags
  const lines = html.replace(/<(style|script)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '\n').split('\n').map((line) => line.trim()).filter(Boolean);
  assert.deepEqual(lines.filter((line) => /^\[\d\d\]/.test(line)), ['[01] Components', '[02] Principles', '[03] Details', '[04] Theming', '[05] AI agents', '[06] Get started']);
  assert.ok(lines.includes('The small details are already decided'), 'the title of the details section');
  assert.ok(lines.includes('Corners, padding and line heights come with the size you pick, so a card, its text and its buttons line up without extra styles.'), 'the text of the details section');
  // The drawing is in that section, and its card is there before any script runs
  const drawing = html.indexOf('data-blueprint="zoom"');
  assert.ok(drawing > html.indexOf('[03] Details') && drawing < html.indexOf('[04] Theming'), 'the zoom drawing is not in the details section');
  assert.match(html.slice(drawing, html.indexOf('[04] Theming')), /class="vane-card[\s"]/);
});
