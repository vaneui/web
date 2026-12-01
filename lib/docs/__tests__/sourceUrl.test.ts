// The "Source" link on a component page points at a file that exists in vaneui/vaneui. The
// package's dist mirrors the source tree, so the check runs against the installed @vaneui/ui. Run with:
//   npx tsx --test lib/docs/__tests__/sourceUrl.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';

import { docsSectionsMeta } from '../../../app/docs/docsMetadata';
import { parseFrontmatter } from '../frontmatter';
import { componentSourceUrl } from '../sourceUrl';

const ROOT = resolve(__dirname, '../../..');
const DIST = resolve(ROOT, 'node_modules/@vaneui/ui/dist/esm');
const PREFIX = 'https://github.com/vaneui/vaneui/blob/main/';

test('Grid2 to Grid6 share the grid directory', () => {
  // The Grid page linked src/components/ui/grid3/Grid3.tsx, a 404
  assert.equal(componentSourceUrl('grid3'), `${PREFIX}src/components/ui/grid/Grid3.tsx`);
  assert.equal(componentSourceUrl('title'), `${PREFIX}src/components/ui/typography/title/Title.tsx`);
  assert.equal(componentSourceUrl(undefined), undefined);
});

test('every component page links a source file that exists', () => {
  const missing: string[] = [];
  for (const section of docsSectionsMeta) {
    for (const page of section.pages) {
      const file = resolve(ROOT, 'app/docs/data', section.slug, `${page.slug}.md`);
      if (!existsSync(file)) continue;
      const key = parseFrontmatter(readFileSync(file, 'utf-8')).frontmatter.componentKey as string | undefined;
      const url = componentSourceUrl(key);
      if (!url) continue;
      const built = url.slice(PREFIX.length).replace(/^src\//, '').replace(/\.tsx$/, '.mjs');
      if (!existsSync(resolve(DIST, built))) missing.push(`${section.slug}/${page.slug}: ${url}`);
    }
  }
  assert.deepEqual(missing, []);
});
