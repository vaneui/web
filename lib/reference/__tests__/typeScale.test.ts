// Unit tests for the type data behind the visual token reference (lib/reference/typeScale.ts): the
// scale of Text, Title, SectionTitle and PageTitle, the steps the specimen shows, and the control
// and panel scales kept for later stages. The values themselves are checked against the rendered
// @vaneui/ui components in a browser (scripts/__tests__/type-scale.test.mjs) and on the pages that
// show the specimen (the reference check of scripts/audit-site.mjs). Run with:
//   npx tsx --test lib/reference/__tests__/typeScale.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import * as typeScale from '../typeScale';
import { CONTROL_SCALE, PANEL_SCALE, TYPE_SCALE, typeSteps } from '../typeScale';

/** tokens.json, read here; the module must read the same file (its `typography` group) */
const tokens = JSON.parse(readFileSync(require.resolve('@vaneui/ui/tokens.json'), 'utf8'));
/** The tokens.json name of each component and the tier of each width */
const KEY: Record<string, string> = { Text: 'text', Title: 'title', SectionTitle: 'section-title', PageTitle: 'page-title' };
const TIER = { desktop: 'base', tablet: 'tablet', phone: 'mobile' } as const;
type Dim = { value: number; unit: string };
type Json = { [key: string]: Json } & { $value?: unknown };
const pxOf = (d: Dim) => (d.unit === 'rem' ? d.value * 16 : d.value);
/** A value at a tokens.json path, aliases followed */
function resolve(file: Json, value: unknown, depth = 0): unknown {
  const alias = typeof value === 'string' ? /^\{([\w.-]+)\}$/.exec(value) : null;
  if (!alias || depth > 10) return value;
  return resolve(file, alias[1].split('.').reduce<Json | undefined>((n, k) => n?.[k], file)?.$value, depth + 1);
}
/**
 * What tokens.json gives a component at a size and width: font size and line height in px (the
 * line height is a ratio of the size there), the weight, and the letter spacing in em
 */
function fromFile(file: Json, component: string, size: string, width: keyof typeof TIER) {
  const v = file.typography[KEY[component]][size][TIER[width]].$value as { fontSize: Dim; lineHeight: number; fontWeight: string; letterSpacing: Dim };
  const fontSize = pxOf(v.fontSize);
  return { fontSize, lineHeight: fontSize * v.lineHeight, weight: Number(resolve(file, v.fontWeight)), letterSpacing: pxOf(v.letterSpacing) / fontSize };
}
/** The reader of a token file the module exports, so a test can hand it a changed copy */
const typeScaleFrom = (typeScale as unknown as { typeScaleFrom?: (file: unknown) => typeof TYPE_SCALE }).typeScaleFrom;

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

test('TYPE_SCALE is the typography of tokens.json: size and line height at each width, weight, letter spacing', () => {
  for (const style of TYPE_SCALE) {
    for (const width of WIDTHS) {
      const want = fromFile(tokens, style.component, style.size, width);
      const where = `${styleName(style)} ${width}`;
      assert.equal(style[width].fontSize, want.fontSize, `${where}: font size ${style[width].fontSize}px, tokens.json has ${want.fontSize}px`);
      assert.ok(Math.abs(style[width].lineHeight - want.lineHeight) <= 0.01, `${where}: line height ${style[width].lineHeight}px, tokens.json has ${want.lineHeight.toFixed(2)}px`);
    }
    const want = fromFile(tokens, style.component, style.size, 'desktop');
    assert.equal(style.weight, want.weight, `${styleName(style)}: weight ${style.weight}, tokens.json has ${want.weight}`);
    assert.ok(Math.abs(style.letterSpacing - want.letterSpacing) < 1e-3, `${styleName(style)}: letter spacing ${style.letterSpacing}em, tokens.json has ${want.letterSpacing.toFixed(3)}em`);
  }
});

test('typeScaleFrom reads the scale from a token file, so a change in the library reaches the reference', () => {
  assert.equal(typeof typeScaleFrom, 'function', 'lib/reference/typeScale.ts exports typeScaleFrom(tokens), the reader TYPE_SCALE is built with, in place of a table of its own');
  assert.deepEqual(typeScaleFrom!(tokens), TYPE_SCALE, 'TYPE_SCALE is typeScaleFrom(tokens.json)');
  const changed = structuredClone(tokens);
  changed.typography.text.md.base.$value.fontSize = { value: 17, unit: 'px' };
  changed.typography['page-title'].lg.mobile.$value.fontSize = { value: 2.125, unit: 'rem' };
  const scale = typeScaleFrom!(changed);
  const at = (component: string, size: string) => scale.find((s) => s.component === component && s.size === size)!;
  assert.equal(at('Text', 'md').desktop.fontSize, 17);
  assert.ok(Math.abs(at('Text', 'md').desktop.lineHeight - 17 * tokens.typography.text.md.base.$value.lineHeight) <= 0.01, 'the line height follows the size');
  assert.equal(at('PageTitle', 'lg').phone.fontSize, 34, 'a size in rem is read at 16px');
  assert.equal(at('Text', 'md').tablet.fontSize, TYPE_SCALE.find((s) => s.component === 'Text' && s.size === 'md')!.tablet.fontSize, 'the rest stays');
});

test('a component, size or width of the reference with no tokens.json entry fails, naming it', () => {
  assert.equal(typeof typeScaleFrom, 'function', 'lib/reference/typeScale.ts exports typeScaleFrom(tokens)');
  const noTier = structuredClone(tokens);
  delete noTier.typography['page-title'].xl.mobile;
  assert.throws(() => typeScaleFrom!(noTier), /page-title|PageTitle/);
  assert.throws(() => typeScaleFrom!(noTier), /xl/);
  const noSize = structuredClone(tokens);
  delete noSize.typography.title.lg;
  assert.throws(() => typeScaleFrom!(noSize), /\btitle\b.*\blg\b|\bTitle lg\b/);
  const noComponent = structuredClone(tokens);
  delete noComponent.typography['section-title'];
  assert.throws(() => typeScaleFrom!(noComponent), /section-title|SectionTitle/);
});
