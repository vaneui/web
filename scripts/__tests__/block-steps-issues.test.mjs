// Which pages of a block the layout pass opens, and what it says about the steps it reads there, without a browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK_PAGES, blockStepIssues, targetsFromOnly, targetsFromSitemap } from '../audit-site.mjs';

test('the layout pass opens the page of a block with every step and of one with none, and the page --only names', () => {
  const pages = [...BLOCK_PAGES];
  assert.ok(pages.some(([, { client, styles, tailwind }]) => client && styles && tailwind), 'a block that needs all of it');
  assert.ok(pages.some(([, { client, styles, tailwind }]) => !client && !styles && !tailwind), 'a block that needs nothing more');
  const [[all]] = pages;
  const sitemap = ['/', '/blocks', '/blocks/cards', '/blocks/no-such-sample', all].map((path) => `<url><loc>https://vaneui.com${path}</loc></url>`).join('');
  assert.deepEqual(targetsFromSitemap(sitemap).map(({ path }) => path), ['/', '/blocks', '/blocks/cards', '/blocks/no-such-sample/preview/{theme}', `${all}/preview/{theme}`, all]);
  assert.deepEqual(targetsFromOnly('/docs,/blocks/cards,/blocks/footer').map(({ path }) => path), ['/docs', '/blocks/cards', '/blocks/footer/preview/{theme}', '/blocks/footer']);
});

const step = (name, top, text, links = []) => ({ name, top, text, links, drawn: true, cut: [] });
const PLAIN = {
  heading: 10,
  steps: [
    step('install', 20, '1. Install the package. npm install @vaneui/ui'),
    step('tailwind', 40, 'This block works with either setup.', ['/docs/getting-started/installation']),
    step('code', 60, ''),
  ],
  code: ['import { Card } from "@vaneui/ui";', '', 'export function Block() {', '  return <Card />;', '}'],
};
const NOTHING_MORE = { client: false, styles: false, tailwind: false };

test('the steps of a block that needs nothing more are right, and wrong for one that is known to need it all', () => {
  assert.deepEqual(blockStepIssues(PLAIN, NOTHING_MORE), []);
  assert.deepEqual(blockStepIssues(PLAIN), []);
  for (const need of ['client', 'styles', 'tailwind']) assert.notDeepEqual(blockStepIssues(PLAIN, { ...NOTHING_MORE, [need]: true }), [], need);
});

test('a page that has no steps yet is reported once', () => {
  assert.deepEqual(blockStepIssues({ ...PLAIN, steps: [] }, NOTHING_MORE), ['the steps to use the code are missing, not install, tailwind, code']);
});
