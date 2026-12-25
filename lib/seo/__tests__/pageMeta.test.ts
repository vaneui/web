// Meta descriptions and valid page markup: each page keeps its description short enough for a
// search result, and its live demos add no second <h1> and no repeated id. Run with:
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
// The fences that render live on the page: a demo (its code under it) and a preview (no code)
const LIVE_KINDS = new Set<string>(['demo', 'preview']);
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
  // `as` is the prop's name, `tag` its old one: a demo can use either
  const h1 = /\b(?:as|tag)=\{?\s*["'`]h1["'`]|<h1[\s>]/;
  const found: string[] = [];
  for (const section of docsSectionsMeta) {
    for (const page of section.pages) {
      const md = readPageMarkdown(ROOT, section, page);
      if (!md) continue;
      for (const fence of extractFences(md).fences) {
        // `hide` fences are type-checked only, and inline ones are code samples
        if (LIVE_KINDS.has(fence.kind) && h1.test(fence.body)) found.push(`${section.slug}/${page.slug}:${fence.line}`);
      }
    }
  }
  assert.ok(h1.test('<Title as="h1">') && h1.test('<Title tag="h1">') && !h1.test('<Title as="h2">'));
  // The Title and SectionTitle tag demos rendered <Title tag="h1">
  assert.deepEqual(found, []);
});

test('no two live demos on a docs page give an element the same id', () => {
  const repeated: string[] = [];
  for (const section of docsSectionsMeta) {
    for (const page of section.pages) {
      const md = readPageMarkdown(ROOT, section, page);
      if (!md) continue;
      const seen = new Map<string, number>();
      for (const fence of extractFences(md).fences) {
        if (!LIVE_KINDS.has(fence.kind)) continue;
        for (const [, id] of fence.body.matchAll(/\bid=["']([^"']+)["']/g)) {
          if (seen.has(id)) repeated.push(`${section.slug}/${page.slug}: id="${id}" at lines ${seen.get(id)} and ${fence.line}`);
          else seen.set(id, fence.line);
        }
      }
    }
  }
  // Two Checkbox demos both rendered id="terms", so the second label pointed at the first box
  assert.deepEqual(repeated, []);
});
