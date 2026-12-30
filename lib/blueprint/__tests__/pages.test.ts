// app/blueprint/pages.tsx against the docs pages and the audit's list (BLUEPRINTS in scripts/audit-site.mjs).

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

/** Every component page opens with its drawing; only the Forms guide, which is no component, has none */
const DRAWN: Record<string, string[]> = {
  'basic-components': ['button', 'icon-button', 'navlink', 'badge', 'chip', 'code', 'kbd', 'icon', 'alert', 'spinner', 'progress', 'avatar', 'breadcrumb', 'mark', 'skeleton'],
  'form-components': ['input', 'checkbox', 'label', 'field', 'textarea', 'select', 'radio', 'segmented-control', 'switch'],
  'typography-components': ['text', 'page-title', 'section-title', 'title', 'list', 'blockquote', 'link'],
  'layout-components': ['card', 'row', 'col', 'stack', 'accordion', 'grid', 'img', 'table', 'container', 'section', 'divider'],
  'overlay-components': ['overlay', 'modal', 'popup', 'menu', 'tooltip'],
};
const LEFT_OUT: Record<string, string[]> = {
  'basic-components': [],
  'form-components': ['forms'],
  'typography-components': [],
  'layout-components': [],
  'overlay-components': [],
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

test('every page of a component in the docs metadata has a drawing', async () => {
  // A page with a componentKey documents a component; the Forms guide has none
  const { blueprintPages } = await import('../../../app/blueprint/pages');
  const drawn = new Set(Object.keys(blueprintPages));
  const without = docsSectionsMeta.flatMap((section) => section.pages
    .filter((page) => page.componentKey && !drawn.has(page.slug))
    .map((page) => `${section.slug}/${page.slug}`));
  assert.deepEqual(without, [], 'these component pages open without a drawing');
});

test('the data file draws exactly the pages asked for, and the size ladder on spacing and layout', async () => {
  const { blueprintPages, ladderPages } = await import('../../../app/blueprint/pages');
  assert.deepEqual(Object.keys(blueprintPages).toSorted(), SLUGS.toSorted());
  assert.deepEqual([...ladderPages], [LADDER]);
});

test('the drawings the audit lets stand off a line of their squares are drawings, each with its reason', async () => {
  const { OFF_LINES } = await import('../../../scripts/audit-site.mjs');
  const reasons = Object.entries(OFF_LINES);
  assert.ok(reasons.length > 0);
  assert.deepEqual(reasons.filter(([slug, reason]) => !SLUGS.includes(slug) || !reason), []);
  // the ones asked to fit on all sides are not among them
  const fitting = ['button', 'icon-button', 'navlink', 'badge', 'chip', 'avatar', 'icon', 'input', 'textarea', 'select', 'segmented-control', 'card', 'img'];
  assert.deepEqual(fitting.filter((slug) => Object.hasOwn(OFF_LINES, slug)), []);
});

/** What a component with no size of its own may mark in place of a size: no number, a fact the audit measures */
const DOES = new Set<string>(['covers', 'centers']);

test('each component page marks one to six sizes, or what a component with no size of its own does', async () => {
  const { blueprintPages } = await import('../../../app/blueprint/pages');
  const { NO_SIZE_OF_ITS_OWN } = await import('../../../scripts/audit-site.mjs');
  const counts = Object.entries(blueprintPages).map(([slug, page]) => [slug, page.marks.length] as const);
  assert.ok(counts.length > 0);
  assert.deepEqual(counts.filter(([, count]) => count < 1 || count > 6), []);
  // A component that has sizes marks at least one of them; only one with none of its own may mark only what it does
  const sizeless = Object.entries(blueprintPages)
    .filter(([slug, page]) => !Object.hasOwn(NO_SIZE_OF_ITS_OWN, slug) && page.marks.every((mark) => DOES.has(mark.measure)))
    .map(([slug]) => `${slug} marks what it does and no size`);
  assert.deepEqual(sizeless, []);
});

test('a component with no size of its own is drawn, with its reason, and its drawing marks what it does', async () => {
  const { blueprintPages } = await import('../../../app/blueprint/pages');
  const { NO_SIZE_OF_ITS_OWN } = await import('../../../scripts/audit-site.mjs');
  const reasons = Object.entries(NO_SIZE_OF_ITS_OWN as Record<string, string>);
  assert.ok(reasons.length > 0);
  assert.deepEqual(reasons.filter(([slug, reason]) => !SLUGS.includes(slug) || !reason), []);
  // The Overlay is as large as what it covers: the honest marks are that it covers that box and centers what it holds
  const does = (measure: string) => blueprintPages.overlay.marks
    .filter((mark) => mark.measure === measure && mark.of === '.vane-overlay' && mark.to)
    .map((mark) => mark.word);
  assert.deepEqual({ covers: does('covers'), centers: does('centers') }, { covers: ['Covers'], centers: ['Centers'] });
});

/** Sizes a drawing would show only because its example is built that way, not because the component has them */
const NOT_OURS: Record<string, string[]> = {
  row: ['Height'], // of the Buttons in it
  grid: ['Width'], // a share of the drawing's width
  img: ['Height', 'Width'], // written on the example
  textarea: ['Height'], // of the rows the example asks for
  table: ['Row'], // 36px and the line under it, which the page counts apart
  overlay: ['Width', 'Height'], // of the card it covers: it has no size of its own
};

test('no drawing marks a size its example sets', async () => {
  const { blueprintPages } = await import('../../../app/blueprint/pages');
  const marked = Object.entries(NOT_OURS).flatMap(([slug, words]) => blueprintPages[slug].marks
    .filter((mark) => words.includes(mark.word)).map((mark) => `${slug}: ${mark.word}`));
  assert.deepEqual(marked, []);
});

/** The components with a corner of their own: the ends of a pill are half its height, no size to mark */
const CORNERED = [
  'button', 'icon-button', 'navlink', 'chip', 'code', 'kbd', 'alert', 'skeleton',
  'input', 'checkbox', 'field', 'textarea', 'select', 'segmented-control',
  'card', 'accordion', 'img', 'modal', 'popup', 'menu', 'tooltip',
];

test('every component with a corner of its own has it marked, and no pill has', async () => {
  const { blueprintPages } = await import('../../../app/blueprint/pages');
  const corners = Object.entries(blueprintPages).flatMap(([slug, { marks }]) => marks.filter((mark) => mark.measure === 'radius').map((mark) => ({ slug, at: mark.corner ?? 'top-left' })));
  assert.deepEqual(corners.map(({ slug }) => slug).toSorted(), CORNERED.toSorted());
  const small = ['chip', 'code', 'kbd', 'tooltip'];
  assert.deepEqual(corners.filter(({ slug, at }) => small.includes(slug) && at !== 'top-left'), []);
});

test('a marked corner is a corner of the outline that is drawn', async () => {
  const { blueprintPages } = await import('../../../app/blueprint/pages');
  const elsewhere = Object.entries(blueprintPages).flatMap(([slug, { marks, edges = '' }]) => marks
    .filter((mark) => mark.measure === 'radius' && !edges.split(/,\s*/).includes(mark.of))
    .map((mark) => `${slug}: the corner of ${mark.of}, and the outline of ${edges || 'nothing'}`));
  assert.deepEqual(elsewhere, []);
});

test('the padding of a surface is hatched on all its sides, and that of a part inside it on the side that is measured', async () => {
  const { blueprintPages } = await import('../../../app/blueprint/pages');
  const around = Object.entries(blueprintPages).filter(([, { marks }]) => marks.some((mark) => mark.around)).map(([slug]) => slug);
  assert.deepEqual(around.toSorted(), ['alert', 'card', 'popup', 'section', 'stack']);
});

test('the pages still give the sizes the audit holds their drawings to', async () => {
  const { PAGE_SAYS } = await import('../../../scripts/audit-site.mjs');
  const missing = Object.entries(PAGE_SAYS).flatMap(([slug, claims]) => {
    const text = fs.readFileSync(path.join(__dirname, `../../../app/docs/data/basic-components/${slug}.md`), 'utf8');
    return claims.filter(({ says }) => !new RegExp(says).test(text)).map(({ word, says }) => `${slug}.md no longer says "${says}": change PAGE_SAYS for "${word}"`);
  });
  assert.deepEqual(missing, []);
});

test('the audit holds a drawing only to a size it marks or measures, and its page gives exactly', async () => {
  const { PAGE_SAYS, ROUGHLY } = await import('../../../scripts/audit-site.mjs');
  const { blueprintPages } = await import('../../../app/blueprint/pages');
  type Claim = { word: string; says: string; of?: string; measure?: string };
  const claimsOf = Object.entries(PAGE_SAYS as Record<string, Claim[]>);
  // The audit reads a claim from the label of its word, or from the part it names (`of`): else it is checked nowhere.
  const unmarked = claimsOf.flatMap(([slug, claims]) => claims
    .filter(({ word, of, measure }) => !(of && measure) && !blueprintPages[slug].marks.some((mark) => mark.word === word))
    .map(({ word }) => `${slug}: "${word}", which its drawing does not mark`));
  // A label gives the size to the tenth and the audit compares it as a number, so "about 18px" holds it to nothing
  const rough = claimsOf.flatMap(([slug, claims]) => {
    const text = fs.readFileSync(path.join(__dirname, `../../../app/docs/data/basic-components/${slug}.md`), 'utf8');
    return claims.flatMap(({ word, says }) => {
      const found = new RegExp(says, 'd').exec(text);
      if (!found?.indices?.[1]) return [];
      const before = text.slice(0, found.indices[1][0]);
      return (ROUGHLY as RegExp).test(before) ? [`${slug}: "${word}" is a size the page gives only roughly ("${before.slice(-20)}${found[1]}")`] : [];
    });
  });
  assert.deepEqual([...unmarked, ...rough], []);
});

test('the Kbd page gives the height and text size of the key it draws, in pixels', async () => {
  const { PAGE_SAYS } = await import('../../../scripts/audit-site.mjs');
  const kbd = (PAGE_SAYS as Record<string, { word: string; says: string; of?: string; measure?: string }[]>).kbd;
  // One sentence gives both, and the audit measures the key the drawing shows against it (18.4px in 14px text)
  assert.deepEqual(kbd.map(({ word, of, measure }) => ({ word, of, measure })), [
    { word: 'Text', of: undefined, measure: undefined },
    { word: 'Height', of: '.vane-kbd', measure: 'height' },
  ]);
  const text = fs.readFileSync(path.join(__dirname, '../../../app/docs/data/basic-components/kbd.md'), 'utf8');
  const said = kbd.map(({ says }) => new RegExp(says).exec(text)?.[1]);
  assert.ok(said.every(Boolean), 'kbd.md gives no sentence like "it is an 18.4px key with 12px text"');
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
