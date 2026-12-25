// What the layout audit says about two texts on one line whose baselines are apart (lineIssues in
// scripts/audit-site.mjs). How it finds them in a page is in text-line-check.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lineIssues } from '../audit-site.mjs';

const pair = (words, offset, more = {}) => ({ text: { words, size: 12 }, next: { words: 'All', size: 14 }, offset, where: 'a.vane-nav-link', path: ' > nav > a.vane-nav-link', ...more });

test('less than half a pixel is one line, half a pixel is not', () => {
  assert.deepEqual(lineIssues([pair('33', 0), pair('33', 0.44), pair('33', -0.49)]), []);
  assert.deepEqual(lineIssues([pair('33', 0.5)]), ['"33" sits 0.5px below the line of "All" in a.vane-nav-link']);
  assert.deepEqual(lineIssues([pair('33', -1.21875)]), ['"33" sits 1.2px above the line of "All" in a.vane-nav-link']);
});

test('a list with one mistake in every row is one finding, another mistake is another', () => {
  const rows = Array.from({ length: 174 }, (_, i) => pair(String(i), -1.22));
  assert.deepEqual(lineIssues(rows), ['"0" sits 1.2px above the line of "All" in a.vane-nav-link (and 173 more like it)']);
  const elsewhere = pair('9:12', -2, { path: ' > main > div.vane-row', where: 'div.vane-row' });
  const larger = pair('Total', -1.22, { text: { words: 'Total', size: 13 } });
  assert.deepEqual(lineIssues([...rows.slice(0, 2), elsewhere, larger]), [
    '"0" sits 1.2px above the line of "All" in a.vane-nav-link (and 1 more like it)',
    '"9:12" sits 2px above the line of "All" in div.vane-row',
    '"Total" sits 1.2px above the line of "All" in a.vane-nav-link',
  ]);
});

test('a long text is cut in the finding', () => {
  const [issue] = lineIssues([pair('Customers on annual plans renewing in January', -2)]);
  assert.equal(issue, '"Customers on annual plans renewing in Ja" sits 2px above the line of "All" in a.vane-nav-link');
});
