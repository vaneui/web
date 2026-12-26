// What the site audit reads from a docs page's Markdown for the visual token reference: the block
// names of its `reference` fences (scripts/audit-site.mjs), which the layout pass then requires the
// page to show. No browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REFERENCE_BLOCKS, REFERENCE_TOKENS, pageReferenceFences, referenceFences, referenceGroups, tokenColor } from '../audit-site.mjs';

test('referenceFences reads the block names of a page\'s reference fences, indented ones too, and nothing else', () => {
  const md = 'Text.\n\n```reference\ncolor-palette\n```\n\n- In a list\n\n  ```reference\n  type-specimen\n  ```\n\n```tsx\nreference\n```\n\n~~~reference\ncolor-chart\n~~~\n';
  assert.deepEqual(referenceFences(md), ['color-palette', 'type-specimen', 'color-chart']);
  assert.deepEqual(referenceFences('```tsx demo\n<Button>Save</Button>\n```\n'), []);
});

test('a docs path finds its page\'s fences; any other path has none', () => {
  assert.deepEqual(pageReferenceFences('/blocks/pricing-plan'), []);
  assert.deepEqual(pageReferenceFences('/'), []);
  assert.deepEqual(pageReferenceFences('/docs/no-such/page'), []);
  for (const name of pageReferenceFences('/docs/foundations/design-tokens')) assert.ok(REFERENCE_BLOCKS.includes(name), name);
});

test('the audit reads tokens.json itself: aliases followed, a token the light scheme leaves out is null, and every color is in one group', () => {
  // The library's light scheme names the raised background as the page's own (an alias of
  // light bg-primary, which is itself an alias of a neutral step); a file that leaves it out has none
  assert.equal(tokenColor('light', '--color-bg-raised')?.hex, tokenColor('light', '--color-bg-primary')?.hex);
  assert.match(tokenColor('dark', '--color-bg-primary')?.hex ?? '', /^#[0-9a-f]{6}$/);
  const withoutRaised = structuredClone(REFERENCE_TOKENS);
  delete withoutRaised.light.color['bg-raised'];
  assert.equal(tokenColor('light', '--color-bg-raised', withoutRaised), null);
  assert.equal(tokenColor('light', '--color-surface-raised', withoutRaised), null, 'an alias of a token the scheme leaves out is null too');
  assert.equal(tokenColor('dark', '--color-surface-raised')?.hex, tokenColor('dark', '--color-bg-raised')?.hex);
  assert.ok(tokenColor('light', '--color-divider-filled')?.alpha < 1);
  const groups = referenceGroups();
  const all = [...groups.palette, ...groups.roles, ...groups.chart, ...groups.other];
  assert.equal(new Set(all).size, all.length);
  assert.equal(groups.palette.length, 80);
  assert.ok(groups.other.includes('--color-bg-raised'));
  for (const token of all) assert.ok(tokenColor('dark', token), `${token} has no dark color`);
});
