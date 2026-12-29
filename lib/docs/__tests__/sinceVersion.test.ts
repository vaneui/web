// The page head prints `since` as "Since X.Y.Z", so a reader must be able to find that release in the changelog.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

import { splitChangelog } from '../changelog';
import { parseFrontmatter } from '../frontmatter';

const ROOT = resolve(__dirname, '../../..');
const DATA = resolve(ROOT, 'app/docs/data');

function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.name.endsWith('.md') ? [path] : [];
  });
}

const pages = markdownFiles(DATA).map((file) => ({
  page: relative(ROOT, file),
  frontmatter: parseFrontmatter(readFileSync(file, 'utf-8')).frontmatter,
}));

const releases = new Set(
  splitChangelog(readFileSync(resolve(ROOT, 'node_modules/@vaneui/ui/CHANGELOG.md'), 'utf-8'))
    .minors.flatMap((minor) => minor.releases.map((release) => release.version)),
);

test('every "since" in the docs names a release with its own heading in the @vaneui/ui changelog', () => {
  assert.ok(releases.has('1.0.0'), 'the installed CHANGELOG.md lists releases down to 1.0.0');
  const wrong = pages
    .filter(({ frontmatter }) => frontmatter.since !== undefined)
    .filter(({ frontmatter }) => !releases.has(String(frontmatter.since).trim()))
    .map(({ page, frontmatter }) => `${page}: since ${frontmatter.since}`);
  assert.equal(
    wrong.length,
    0,
    `${wrong.length} docs pages name a "since" version with no "## X.Y.Z" heading in `
      + `node_modules/@vaneui/ui/CHANGELOG.md, a version that was never released:\n  ${wrong.join('\n  ')}`,
  );
});

test('every component page keeps its "since" line', () => {
  const missing = pages
    .filter(({ frontmatter }) => frontmatter.componentKey !== undefined && !frontmatter.since)
    .map(({ page }) => page);
  assert.ok(pages.some(({ frontmatter }) => frontmatter.componentKey !== undefined));
  assert.deepEqual(missing, [], `component pages with no "since" in their frontmatter:\n  ${missing.join('\n  ')}`);
});
