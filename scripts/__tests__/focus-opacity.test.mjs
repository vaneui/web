import test from 'node:test';
import assert from 'node:assert/strict';
import { MIN_FOCUS_OPACITY, seenOpacity } from '../interaction-audit.mjs';

// The focused element first, then its ancestors up to <html>, as the keyboard walk reads them
const layer = (tag, opacity = 1, type = '') => ({ tag, type, opacity });
const page = [layer('MAIN'), layer('BODY'), layer('HTML')];
const reported = (layers) => seenOpacity(layers) < MIN_FOCUS_OPACITY;

test('a visible control is not reported', () => {
  assert.equal(seenOpacity([layer('BUTTON'), layer('DIV'), ...page]), 1);
  assert.equal(reported([layer('A'), layer('NAV'), ...page]), false);
});

test('a transparent control is reported', () => {
  assert.equal(reported([layer('BUTTON', 0), layer('DIV'), ...page]), true);
});

test('a control in a block that is still fading in is reported', () => {
  assert.equal(seenOpacity([layer('BUTTON'), layer('DIV', 0.2), ...page]), 0.2);
  assert.equal(reported([layer('BUTTON'), layer('DIV', 0.2), ...page]), true);
});

test('a radio drawn at opacity 0 inside the label that draws it is seen as the label (a segment)', () => {
  const segment = [layer('INPUT', 0, 'radio'), layer('LABEL'), layer('DIV'), ...page];
  assert.equal(seenOpacity(segment), 1);
  assert.equal(reported(segment), false);
  assert.equal(reported([layer('INPUT', 0, 'checkbox'), layer('LABEL'), ...page]), false);
});

test('a hidden radio inside its label is still reported in a block that is fading in', () => {
  const fading = [layer('INPUT', 0, 'radio'), layer('LABEL'), layer('DIV', 0.2), ...page];
  assert.equal(seenOpacity(fading), 0.2);
  assert.equal(reported(fading), true);
  // and when the label that draws it is itself transparent
  assert.equal(reported([layer('INPUT', 0, 'radio'), layer('LABEL', 0.2), ...page]), true);
});

test('a hidden radio with no label around it is reported', () => {
  assert.equal(reported([layer('INPUT', 0, 'radio'), layer('DIV'), ...page]), true);
});

test('a hidden text field inside a label is reported: a label draws a toggle, not a field', () => {
  assert.equal(reported([layer('INPUT', 0, 'text'), layer('LABEL'), ...page]), true);
  assert.equal(reported([layer('TEXTAREA', 0), layer('LABEL'), ...page]), true);
});
