import test from 'node:test';
import assert from 'node:assert/strict';
import { keepsTab } from '../interaction-audit.mjs';

// keepsTab(control, presses): `presses` counts the Tab presses in a row that left focus on the
// control it was already on. A control Tab stops at N times holds focus for N - 1 presses after Tab
// first reaches it.
const held = (stops) => stops - 1;
const input = (type) => ({ tag: 'INPUT', type });

// The most Tab stops each native input with segments takes in Chromium 158, measured forward and
// backward, empty and filled, in en-US, de-DE, ja-JP and ar-EG: one per segment and one for the
// picker button. `time` and `datetime-local` gain a seconds segment with step="1" and a
// milliseconds segment with step="0.001"; a read-only input has no picker button, so one stop less.
const MEASURED = {
  date: 4, // month, day, year, picker
  time: 6, // hour, minute, second, millisecond, AM/PM, picker
  'datetime-local': 9, // month, day, year, hour, minute, second, millisecond, AM/PM, picker
  month: 3, // month, year, picker
  week: 3, // week, year, picker
};
const MOST = Math.max(...Object.values(MEASURED));

test('a native input with segments that keeps focus for each of its stops is not caught there', () => {
  for (const [type, stops] of Object.entries(MEASURED)) {
    for (let n = 1; n <= stops; n++) {
      assert.equal(keepsTab(input(type), held(n)), false, `${type} at stop ${n} of ${stops}`);
    }
  }
  // the inputs on /docs/form-components/field: a filled date input holds focus for 3 presses
  assert.equal(keepsTab(input('date'), 3), false);
});

test('a native input with segments leaves a little room over the most stops measured', () => {
  for (const type of Object.keys(MEASURED)) {
    assert.equal(keepsTab(input(type), held(MOST + 2)), false, `${type} at ${MOST + 2} stops`);
  }
});

test('a native input with segments that keeps focus past that room is caught', () => {
  for (const type of Object.keys(MEASURED)) {
    assert.equal(keepsTab(input(type), held(MOST + 3)), true, `${type} at ${MOST + 3} stops`);
    assert.equal(keepsTab(input(type), 50), true, `${type} after 50 presses`);
  }
});

test('any other control that keeps focus for 3 presses is caught, as before', () => {
  for (const control of [input('text'), input('email'), input('checkbox'), { tag: 'BUTTON', type: 'button' }, { tag: 'BUTTON', type: 'submit' }, { tag: 'DIV', type: '' }, { tag: 'A', type: '' }, { tag: 'TEXTAREA', type: 'textarea' }, { tag: 'SELECT', type: 'select-one' }]) {
    assert.equal(keepsTab(control, 3), true, `${control.tag} ${control.type}`);
    assert.equal(keepsTab(control, 0), false, `${control.tag} ${control.type} just reached`);
  }
});

test('only a native input gets the room: a date-like type on another element does not', () => {
  assert.equal(keepsTab({ tag: 'BUTTON', type: 'date' }, 3), true);
  assert.equal(keepsTab({ tag: 'DIV', type: 'datetime-local' }, 3), true);
  // a browser without the type reads it as text, which has no segments
  assert.equal(keepsTab(input('text'), held(MEASURED.date)), true);
});
