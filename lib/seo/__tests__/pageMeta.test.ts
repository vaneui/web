// Meta descriptions and the page outline: each page keeps its description short enough for a
// search result, and live demos add no second <h1> to a docs page. Run with:
//   npx tsx --test lib/seo/__tests__/pageMeta.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'path';

import { docsSectionsMeta } from '../../../app/docs/docsMetadata';
import { TOOLS } from '../../../app/tools/tools';
import { BLOCKS } from '../../../app/blocks/blocks';
import { readPageMarkdown } from '../../docs/pageMarkdown';
import { extractFences } from '../../docs/extractFences';

const ROOT = resolve(__dirname, '../../..');
// Search results cut a description at about 160 characters
const MAX_DESCRIPTION = 160;

test('every page description fits in a search result', () => {
  const long = [
    ...docsSectionsMeta.flatMap((section) => section.pages.map((page) => [`docs/${section.slug}/${page.slug}`, page.description])),
    ...TOOLS.map((tool) => [`tools/${tool.slug}`, tool.description]),
    ...BLOCKS.map((block) => [`blocks/${block.slug}`, block.description]),
  ].filter(([, description]) => description.length > MAX_DESCRIPTION)
    .map(([path, description]) => `${path}: ${description.length}`);
  // Vite, Markdown, Table, Grid and Skeleton ran from 168 to 182 characters
  assert.deepEqual(long, []);
});

test('no live demo on a docs page renders an <h1>: the page title is the only one', () => {
  const h1 = /\btag=\{?\s*["'`]h1["'`]|<h1[\s>]/;
  const found: string[] = [];
  for (const section of docsSectionsMeta) {
    for (const page of section.pages) {
      const md = readPageMarkdown(ROOT, section, page);
      if (!md) continue;
      for (const fence of extractFences(md).fences) {
        // `hide` fences are type-checked only, and inline ones are code samples
        if (fence.kind === 'demo' && h1.test(fence.body)) found.push(`${section.slug}/${page.slug}:${fence.line}`);
      }
    }
  }
  // The Title and SectionTitle tag demos rendered <Title tag="h1">
  assert.deepEqual(found, []);
});
