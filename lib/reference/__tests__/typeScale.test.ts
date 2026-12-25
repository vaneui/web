// Unit tests for the type data behind the visual token reference (lib/reference/typeScale.ts): the
// scale of Text, Title, SectionTitle and PageTitle, the steps the specimen shows, and the control
// and panel scales kept for later stages. The values themselves are checked against the rendered
// @vaneui/ui components in a browser (scripts/__tests__/type-scale.test.mjs) and on the pages that
// show the specimen (the reference check of scripts/audit-site.mjs). Run with:
//   npx tsx --test lib/reference/__tests__/typeScale.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';

import { CONTROL_SCALE, PANEL_SCALE, TYPE_SCALE, typeSteps } from '../typeScale';

const COMPONENTS = ['Text', 'Title', 'SectionTitle', 'PageTitle'];
const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];
const WIDTHS = ['desktop', 'tablet', 'phone'] as const;
/** Letter spacing in em: the display titles are set tighter */
const LETTER_SPACING: Record<string, number> = { Text: 0, Title: 0, SectionTitle: -0.022, PageTitle: -0.025 };

const styleName = (style: { component: string; size: string }) => `${style.component} ${style.size}`;
/** A use as the specimen names it ("SectionTitle lg"), whether the step lists names or styles */
const nameOf = (use: string | { component: string; size: string }) => (typeof use === 'string' ? use : styleName(use));
const isPx = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value > 0;

test('TYPE_SCALE: the four text components at xs to xl, each once', () => {
  const names = TYPE_SCALE.map(styleName);
  assert.deepEqual([...names].sort(), COMPONENTS.flatMap((c) => SIZES.map((s) => `${c} ${s}`)).sort());
});

test('TYPE_SCALE: font size and line height in px at desktop, tablet and phone, for every cell', () => {
  for (const style of TYPE_SCALE) {
    for (const width of WIDTHS) {
      const pair = style[width];
      assert.ok(isPx(pair.fontSize), `${styleName(style)} ${width}: font size ${pair.fontSize}`);
      assert.ok(isPx(pair.lineHeight), `${styleName(style)} ${width}: line height ${pair.lineHeight}`);
      // A ratio (1.1) instead of pixels (52.8) would sit below the font size
      assert.ok(pair.lineHeight >= pair.fontSize, `${styleName(style)} ${width}: the line height ${pair.lineHeight} is not in px`);
    }
    // Desktop first: a smaller screen never gets larger text
    assert.ok(style.desktop.fontSize >= style.tablet.fontSize && style.tablet.fontSize >= style.phone.fontSize, `${styleName(style)} grows on a smaller screen`);
  }
});

test('TYPE_SCALE: larger sizes are never smaller, within each component and width', () => {
  for (const component of COMPONENTS) {
    const ordered = SIZES.map((size) => TYPE_SCALE.find((s) => s.component === component && s.size === size)!);
    for (const width of WIDTHS) {
      for (let i = 1; i < ordered.length; i++) {
        assert.ok(ordered[i][width].fontSize >= ordered[i - 1][width].fontSize, `${component} ${SIZES[i]} is smaller than ${SIZES[i - 1]} at ${width}`);
      }
    }
  }
});

test('TYPE_SCALE: weights and letter spacing as the library sets them', () => {
  for (const style of TYPE_SCALE) {
    assert.equal(style.weight, style.component === 'Text' ? 400 : 600, `${styleName(style)} weight`);
    const spacing = LETTER_SPACING[style.component];
    assert.ok(Math.abs(style.letterSpacing - spacing) < 1e-9, `${styleName(style)} letter spacing ${style.letterSpacing}em, not ${spacing}em`);
  }
});

test('typeSteps: one step per distinct desktop font size and line height, largest first', () => {
  const steps = typeSteps();
  const pairs = steps.map((step) => `${step.desktop.fontSize}/${step.desktop.lineHeight}`);
  assert.equal(new Set(pairs).size, pairs.length, `two steps share a size: ${pairs.join(', ')}`);
  const distinct = new Set(TYPE_SCALE.map((s) => `${s.desktop.fontSize}/${s.desktop.lineHeight}`));
  assert.equal(steps.length, distinct.size);
  for (let i = 1; i < steps.length; i++) {
    const [a, b] = [steps[i - 1].desktop, steps[i].desktop];
    assert.ok(a.fontSize > b.fontSize || (a.fontSize === b.fontSize && a.lineHeight > b.lineHeight), `step ${pairs[i - 1]} comes before ${pairs[i]}`);
  }
});

test('typeSteps: every component and size is a use of exactly one step, the step of its desktop pair', () => {
  const seen: string[] = [];
  for (const step of typeSteps()) {
    assert.ok(step.uses.length > 0, `step ${step.desktop.fontSize}/${step.desktop.lineHeight} has no use`);
    for (const use of step.uses) {
      const name = nameOf(use);
      seen.push(name);
      const style = TYPE_SCALE.find((s) => styleName(s) === name);
      assert.ok(style, `${name} is not in TYPE_SCALE`);
      assert.deepEqual([style.desktop.fontSize, style.desktop.lineHeight], [step.desktop.fontSize, step.desktop.lineHeight], `${name} is in the wrong step`);
    }
  }
  assert.deepEqual(seen.sort(), TYPE_SCALE.map(styleName).sort());
});

test('CONTROL_SCALE: the text size and height of a control at xs to xl, in px', () => {
  assert.deepEqual(CONTROL_SCALE.map((entry) => entry.size), SIZES);
  for (const entry of CONTROL_SCALE) {
    assert.ok(isPx(entry.fontSize) && isPx(entry.height), `${entry.size}: ${entry.fontSize}px text, ${entry.height}px tall`);
    assert.ok(entry.height > entry.fontSize, `${entry.size}: a control is taller than its text`);
  }
});

test('PANEL_SCALE: Title at xs to xl and Text at md inside a Card, in px', () => {
  const names = PANEL_SCALE.map(styleName);
  for (const size of SIZES) assert.ok(names.includes(`Title ${size}`), `no Title ${size} in the panel scale`);
  assert.ok(names.includes('Text md'), 'no Text md in the panel scale');
  for (const entry of PANEL_SCALE) {
    assert.ok(isPx(entry.fontSize) && isPx(entry.lineHeight) && entry.lineHeight >= entry.fontSize, `${styleName(entry)}: ${entry.fontSize}/${entry.lineHeight}`);
  }
});
