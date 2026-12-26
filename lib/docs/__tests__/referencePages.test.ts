// The pages of stage 2 of the visual token reference: the Design Tokens page places the new blocks
// in its spacing, shape, elevation and motion sections in place of the value tables they replace
// (tables that hold no values may stay), a new Foundations page "All Tokens" comes right after it
// with the all-tokens list, and the Spacing and Layout, Shape, Elevation and Motion pages link to
// their section of Design Tokens and to All Tokens. Read from the page Markdown, includes expanded,
// as the page route reads it. Run with:
//   npx tsx --test lib/docs/__tests__/referencePages.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';

import { findReferenceFences } from '../../reference/blocks.mjs';
import { readPageMarkdown } from '../pageMarkdown';
import { docsSectionsMeta } from '../../../app/docs/docsMetadata';

const repoRoot = path.resolve(__dirname, '../../..');
const foundations = docsSectionsMeta.find((s) => s.slug === 'foundations')!;
const pageMd = (slug: string) => {
  const page = foundations.pages.find((p) => p.slug === slug);
  assert.ok(page, `no Foundations page ${slug}`);
  const md = readPageMarkdown(repoRoot, foundations, page);
  assert.ok(md, `the ${slug} page has no Markdown`);
  return md;
};

/** The text of one `## heading` section, up to the next `## ` heading */
function sectionOf(text: string, heading: string): string {
  const start = text.search(new RegExp(`^## ${heading}\\s*$`, 'm'));
  assert.notEqual(start, -1, `no "## ${heading}" section`);
  const rest = text.slice(start + 3);
  const end = rest.search(/^## /m);
  return text.slice(start, end === -1 ? undefined : start + 3 + end);
}
const blocksIn = (text: string) => findReferenceFences(text).map((f) => f.name);
/** Data rows of the Markdown tables in a text, outside code fences */
function tableRows(text: string): string[] {
  const rows: string[] = [];
  let fence: string | null = null;
  for (const line of text.split('\n')) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker) fence = fence === null ? marker[0] : (marker[0] === fence ? null : fence);
    else if (fence === null && /^\s*\|.*\|\s*$/.test(line) && !/^\s*\|[\s|:-]+\|\s*$/.test(line)) rows.push(line);
  }
  return rows;
}
/**
 * A table row that prints what a block now draws: three or more px values, a shadow, z-index or
 * motion token of tokens.json with a value, or a breakpoint with its width. The shadow inputs
 * (`--shadow-color`, `--shadow-alpha`) and a table that only names a token's use may stay.
 */
const valueRow = (row: string) => (row.match(/\d+(?:\.\d+)?\s*px\b/g) ?? []).length >= 3
  || /`--(shadow-(raised|overlay|dialog|ui-[\w-]+|layout-[\w-]+)|z-[\w-]+|transition-[\w-]+)`[^|]*\|[^|]*\d/.test(row)
  || /\|\s*`(mobile|tablet|desktop)`\s*\|\s*\d+\s*px/.test(row);

test('All Tokens is the Foundations page right after Design Tokens, with the all-tokens list and a short opening', () => {
  const slugs = foundations.pages.map((p) => p.slug);
  const at = slugs.indexOf('design-tokens');
  assert.notEqual(at, -1);
  const page = foundations.pages[at + 1];
  assert.ok(page, 'no page after Design Tokens');
  assert.equal(page.slug, 'all-tokens');
  assert.equal(page.name, 'All Tokens');
  assert.equal((page as { mdPath?: string }).mdPath, 'all-tokens.md');
  assert.ok(page.description.trim().length > 20, 'the page has a description');
  const md = pageMd('all-tokens');
  assert.deepEqual(blocksIn(md), ['all-tokens']);
  const opening = md.slice(0, md.search(/^\s*(`{3,}|~{3,})reference/m));
  assert.match(opening, /@vaneui\/ui\/tokens\.json/, 'the opening says the same data is in @vaneui/ui/tokens.json');
  assert.match(opening, /cop(y|ies)/i, 'the opening says how to copy a token');
});

test('Design Tokens places the new blocks in its spacing, shape, elevation and motion sections, and keeps the stage 1 blocks', () => {
  const md = pageMd('design-tokens');
  const all = blocksIn(md);
  for (const name of ['color-palette', 'color-roles', 'color-appearances', 'color-chart', 'color-other', 'type-specimen']) assert.ok(all.includes(name), `${name} is still on the page`);
  const want: Record<string, string[]> = {
    'Spacing and layout': ['spacing-scale', 'control-heights', 'breakpoints'],
    Shape: ['radius-scale'],
    Elevation: ['shadow-scale', 'z-layers'],
    Motion: ['motion-tokens'],
  };
  for (const [heading, names] of Object.entries(want)) {
    const here = blocksIn(sectionOf(md, heading));
    for (const name of names) assert.ok(here.includes(name), `## ${heading} places ${name} (it places ${here.join(', ') || 'no block'})`);
  }
  assert.ok(!all.includes('all-tokens'), 'the full list lives on its own page');
});

test('Design Tokens: the value tables the blocks replace are gone, tables that hold no values may stay', () => {
  const md = pageMd('design-tokens');
  for (const heading of ['Spacing and layout', 'Shape', 'Elevation', 'Motion']) {
    const left = tableRows(sectionOf(md, heading)).filter(valueRow);
    assert.deepEqual(left, [], `## ${heading} still has a value table a block now draws:\n${left.join('\n')}`);
  }
  assert.ok(tableRows(sectionOf(md, 'Shape')).some((row) => /`squircle`/.test(row)), 'the "Default shape by component" table may stay');
});

test('Spacing and Layout, Shape, Elevation and Motion link to their section of Design Tokens and to All Tokens', () => {
  const sections: Record<string, string> = { 'spacing-and-layout': 'spacing-and-layout', shape: 'shape', elevation: 'elevation', motion: 'motion' };
  for (const [slug, id] of Object.entries(sections)) {
    const md = pageMd(slug);
    assert.match(md, new RegExp(`\\]\\(/docs/foundations/design-tokens#${id}\\)`), `${slug} links to /docs/foundations/design-tokens#${id}`);
    assert.match(md, /\]\(\/docs\/foundations\/all-tokens(#[\w-]+)?\)/, `${slug} links to /docs/foundations/all-tokens`);
  }
});
