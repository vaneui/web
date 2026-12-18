// The blocks gallery's category filter in the URL, so Back from a block brings it back. Run with:
//   npx tsx --test lib/blocks/__tests__/galleryFilter.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryFromSearch, categorySlug, searchWithCategory } from '../galleryFilter';
import { BLOCK_CATEGORIES } from '../../../app/blocks/blocks';

test('every category has its own slug of URL-safe characters', () => {
  const slugs = BLOCK_CATEGORIES.map(categorySlug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.equal(categorySlug('E-commerce'), 'e-commerce');
  assert.equal(categorySlug('AI'), 'ai');
});

test('a category written to the query string reads back as the same category', () => {
  for (const category of BLOCK_CATEGORIES) {
    assert.equal(categoryFromSearch(searchWithCategory('', category), BLOCK_CATEGORIES), category);
  }
});

test('no category, an unknown one, or one not on the page reads as no filter', () => {
  assert.equal(categoryFromSearch('', BLOCK_CATEGORIES), null);
  assert.equal(categoryFromSearch('?category=', BLOCK_CATEGORIES), null);
  assert.equal(categoryFromSearch('?category=nope', BLOCK_CATEGORIES), null);
  assert.equal(categoryFromSearch('?category=charts', ['Marketing', 'Auth']), null);
});

test('the slug is read case-insensitively', () => {
  assert.equal(categoryFromSearch('?category=Charts', BLOCK_CATEGORIES), 'Charts');
});

test('choosing All drops the parameter and keeps the others', () => {
  assert.equal(searchWithCategory('?category=charts', null), '');
  assert.equal(searchWithCategory('?a=1&category=charts', null), '?a=1');
  assert.equal(searchWithCategory('?a=1', 'Charts'), '?a=1&category=charts');
});
