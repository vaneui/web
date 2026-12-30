import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstPaintIssues } from '../audit-site.mjs';

const at = (x, width) => ({ x, width });

test('the first paint is fine when the navigation is beside the text and the text stays where it is', () => {
  const whole = { text: at(300, 700), nav: at(1020, 200) };
  assert.deepEqual(firstPaintIssues({ text: at(300.4, 700.4), nav: at(1020, 200) }, whole), []);
});

test('a navigation that is late, left of the text or gone, and a text that moves, are each named', () => {
  const whole = { text: at(300, 700), nav: at(1020, 200) };
  const late = 'the on-page navigation arrives after the text';
  assert.deepEqual(firstPaintIssues({ text: at(300, 940), nav: null }, whole), [`${late}: the text column is 940px wide from x 300 at first paint and 700px wide from x 300 on the whole page`]);
  // Room kept free for it is not enough
  assert.deepEqual(firstPaintIssues({ text: at(300, 700), nav: null }, whole), [late]);
  assert.deepEqual(firstPaintIssues({ text: at(320, 700), nav: at(1040, 200) }, whole), ['the text moves when the rest of the page arrives: the text column is 700px wide from x 320 at first paint and 700px wide from x 300 on the whole page']);
  const left = { text: at(520, 700), nav: at(300, 200) };
  assert.deepEqual(firstPaintIssues(left, left), ['the on-page navigation is not at the right of the text: it starts at x 300 and the text ends at x 1220']);
  const gone = { text: at(300, 940), nav: null };
  assert.deepEqual(firstPaintIssues(gone, gone), ['no on-page navigation ("On this page") is found: this check no longer sees it']);
});
