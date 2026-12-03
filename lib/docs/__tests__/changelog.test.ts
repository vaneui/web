// Unit tests for the changelog split: the newest minor version on the changelog page, each older
// minor on a page of its own. Run with:
//   npx tsx --test lib/docs/__tests__/changelog.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  latestChangelogMarkdown, minorLink, movedReleaseHref, olderMinorPages, splitChangelog,
} from '../changelog';
import { packageMarkdownBody } from '../pageMarkdown';
import { extractMarkdownHeadings } from '../../../app/utils/stringUtils';

const BASE = '/docs/reference/changelog';

const body = [
  'Intro paragraph.',
  '',
  '## 1.8.1',
  '',
  '`2026-11-24`',
  '',
  'Summary of 1.8.1.',
  '',
  '### Fixed',
  '',
  '- A fix.',
  '',
  '## 1.8.0',
  '',
  '`2026-11-23`',
  '',
  '### Added',
  '',
  '- A prop.',
  '',
  '## 1.7.2',
  '',
  '`2026-11-22`',
  '',
  '```md',
  '## 9.9.9',
  '```',
  '',
  '## 1.7.0',
  '',
  '`2026-11-20`',
  '',
  '## 1.0.0',
  '',
  'First stable release, no date line.',
].join('\n');

test('splits the releases into minor versions, newest first, with their dates', () => {
  const { intro, minors } = splitChangelog(body);
  assert.equal(intro, 'Intro paragraph.');
  assert.deepEqual(minors.map((m) => [m.minor, m.slug, m.releases.map((r) => `${r.version} ${r.date ?? '-'}`)]), [
    ['1.8', '1-8', ['1.8.1 2026-11-24', '1.8.0 2026-11-23']],
    ['1.7', '1-7', ['1.7.2 2026-11-22', '1.7.0 2026-11-20']],
    ['1.0', '1-0', ['1.0.0 -']],
  ]);
});

test('a release heading inside a code fence stays in its release', () => {
  const { minors } = splitChangelog(body);
  assert.ok(minors[1].md.includes('## 9.9.9'));
  assert.equal(minors.some((m) => m.minor === '9.9'), false);
});

test('the changelog page shows the intro and the newest minor only', () => {
  const md = latestChangelogMarkdown(splitChangelog(body));
  assert.ok(md.startsWith('Intro paragraph.\n\n## 1.8.1'));
  assert.ok(md.includes('## 1.8.0'));
  assert.equal(md.includes('## 1.7.2'), false);
});

test('links name the releases and their dates', () => {
  const { minors } = splitChangelog(body);
  assert.deepEqual(minorLink(minors[1], BASE), {
    minor: '1.7',
    href: `${BASE}/1-7`,
    summary: '2 releases: 1.7.2, 1.7.0 · 2026-11-20 to 2026-11-22',
  });
  assert.equal(minorLink(minors[2], BASE).summary, '1 release: 1.0.0');
  assert.equal(minorLink(minors[0], BASE, true).href, BASE);
});

test('each older minor page links to its neighbours, the newest one to the changelog page', () => {
  const pages = olderMinorPages(splitChangelog(body), BASE);
  assert.deepEqual(pages.map((p) => [p.minor.minor, p.newer.href, p.newer.latest ?? false, p.older?.href]), [
    ['1.7', BASE, true, `${BASE}/1-0`],
    ['1.0', `${BASE}/1-7`, false, undefined],
  ]);
});

test('a link to a release of an older minor moves to that minor\'s page', () => {
  const older = ['1-7', '1-0'];
  assert.equal(movedReleaseHref('#id-1-7-2', BASE, older), `${BASE}/1-7#id-1-7-2`);
  assert.equal(movedReleaseHref('id-1-0-0', BASE, older), `${BASE}/1-0#id-1-0-0`);
  // The newest minor's releases, other headings and unknown versions stay where they are
  assert.equal(movedReleaseHref('#id-1-8-1', BASE, older), null);
  assert.equal(movedReleaseHref('#changed-11', BASE, older), null);
  assert.equal(movedReleaseHref('#id-2-0-0', BASE, older), null);
  assert.equal(movedReleaseHref('', BASE, older), null);
});

test('the installed changelog: every release lands on exactly one page, under the id it had before', () => {
  const file = readFileSync(resolve(process.cwd(), 'node_modules/@vaneui/ui/CHANGELOG.md'), 'utf8');
  const full = packageMarkdownBody(file);
  const parts = splitChangelog(full);
  const releaseIds = (md: string) => extractMarkdownHeadings(md)
    .filter((h) => h.level === 1 && /^\d+\.\d+\.\d+$/.test(h.title))
    .map((h) => h.id);

  const before = releaseIds(full);
  const after = [latestChangelogMarkdown(parts), ...parts.minors.slice(1).map((m) => m.md)].flatMap(releaseIds);
  assert.ok(before.length > 10);
  assert.deepEqual(after, before);
  // The ids the split records are the ids each page gives its headings
  assert.deepEqual(parts.minors.flatMap((m) => m.releases.map((r) => r.id)), before);
  // The newest minor is the one package.json names
  const { version } = JSON.parse(readFileSync(resolve(process.cwd(), 'node_modules/@vaneui/ui/package.json'), 'utf8'));
  assert.equal(parts.minors[0].minor, version.split('.').slice(0, 2).join('.'));
});
