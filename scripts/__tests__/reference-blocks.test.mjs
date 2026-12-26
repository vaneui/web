// The parts of the stage 2 reference checks that need no browser: the audit checks the same blocks
// a `reference` fence accepts (lib/reference/blocks.mjs), the CSS name it gives each token of
// tokens.json is one the library's stylesheet declares, every token sits in one group of the
// all-tokens list, the size steps it requires are the rows of the tables the spacing-scale block
// replaces, and the interaction pass opens the All Tokens page. The checks themselves run in
// Chromium in reference-measure.test.mjs and all-tokens-check.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REFERENCE_BLOCKS, SIZE_STEP_ROWS, allTokenGroups, allTokenRows, cssNameOf, referenceIssues, tokenGroupOf, tokenLeaves } from '../audit-site.mjs';
import { INTERACTION_PAGES } from '../interaction-audit.mjs';
import { REFERENCE_BLOCK_NAMES } from '../../lib/reference/blocks.mjs';
import { CSS, STEPS } from './referenceFixture.mjs';

const NEW_BLOCKS = ['spacing-scale', 'radius-scale', 'control-heights', 'shadow-scale', 'motion-tokens', 'z-layers', 'breakpoints', 'all-tokens'];

test('the audit knows every block of the reference, the same list the fence accepts', () => {
  for (const name of NEW_BLOCKS) assert.ok(REFERENCE_BLOCKS.includes(name), `the audit checks ${name}`);
  assert.deepEqual([...REFERENCE_BLOCK_NAMES].sort(), [...REFERENCE_BLOCKS].sort(), 'lib/reference/blocks.mjs and the audit list the same blocks');
});

test('the CSS name the audit gives a token is one the stylesheet declares, and every token is in one group', () => {
  const leaves = tokenLeaves();
  assert.ok(leaves.length > 300, `${leaves.length} tokens read`);
  for (const leaf of leaves) {
    const name = cssNameOf(leaf.path);
    if (name) assert.ok(CSS.includes(`${name}:`), `${leaf.path}: ${name} is declared in the stylesheet`);
  }
  const groups = allTokenGroups();
  const all = [...groups.values()].flat();
  assert.equal(all.length, allTokenRows().size, 'every row is in one group');
  assert.equal(new Set(all).size, all.length);
  for (const [path, group] of [['palette.neutral.500', 'color'], ['dark.color.bg-primary', 'color'], ['light.shadow.raised', 'shadow'], ['typography.text.md.base', 'typography'],
    ['spacing.4', 'spacing'], ['radius.control.md', 'radius'], ['controlHeight.md', 'height'], ['transition.timing-exit', 'motion'], ['zIndex.popup', 'z-index'],
    ['breakpoint.tablet', 'breakpoint'], ['opacity.disabled', 'other'], ['overlay.background', 'other']]) assert.equal(tokenGroupOf(path), group, path);
  // A scheme pair is one row that shows both values
  assert.deepEqual(allTokenRows().get('--shadow-raised'), ['light.shadow.raised', 'dark.shadow.raised']);
  assert.deepEqual(allTokenRows().get('spacing.4'), ['spacing.4']);
  // Every step of the neutral ramp, the tuned 475 too, is a row by the custom property the stylesheet declares
  const steps = leaves.filter((leaf) => leaf.path.startsWith('palette.neutral.'));
  assert.ok(steps.length >= 17, `${steps.length} steps of the ramp`);
  for (const { path } of steps) assert.deepEqual(allTokenRows().get(`--color-neutral-${path.split('.').pop()}`), [path], path);
});

test('a row of a step of the neutral ramp is checked by its one value, not as a light and dark pair', () => {
  const hex = tokenLeaves().find((leaf) => leaf.path === 'palette.neutral.475').value.hex.toLowerCase();
  const reading = (text) => ({ width: 1280, blocks: [], chips: [], specimens: [], measures: [], rows: [{ token: '--color-neutral-475', block: 'all-tokens', text, chips: [] }] });
  assert.deepEqual(referenceIssues(reading(`--color-neutral-475 ${hex} Tuned`)), []);
  assert.deepEqual(referenceIssues(reading('--color-neutral-475 #123456 Tuned')), [`row --color-neutral-475: does not print its value (${hex} from palette.neutral.475)`]);
});

test('a row named by its tokens.json path is reported when the stylesheet declares a custom property for it, and left alone when none exists', () => {
  const reading = (token, text) => ({ width: 1280, blocks: [], chips: [], specimens: [], measures: [], rows: [{ token, block: 'all-tokens', text, chips: [] }] });
  const hex = tokenLeaves().find((leaf) => leaf.path === 'palette.neutral.475').value.hex.toLowerCase();
  // A reader copies the name the row shows, and palette.neutral.475 is no name any stylesheet knows
  assert.deepEqual(referenceIssues(reading('palette.neutral.475', `palette.neutral.475 ${hex} Tuned`)),
    ['row palette.neutral.475: is named by its tokens.json path, not by --color-neutral-475, the custom property the stylesheet declares']);
  // A token with no custom property keeps its path as its name
  const spacing = tokenLeaves().find((leaf) => leaf.path === 'spacing.4');
  assert.equal(cssNameOf('spacing.4'), null, 'spacing.4 has no custom property');
  assert.deepEqual(referenceIssues(reading('spacing.4', `spacing.4 ${spacing.value.value}${spacing.value.unit}`)), []);
});

test('the size steps the audit requires are the rows of the old "Steps by size" and "Padding on smaller screens" tables', () => {
  const whats = SIZE_STEP_ROWS.map((r) => r.what);
  for (const want of [/gap of a layout box/, /padding of a Card or Modal/, /padding of a Popup or Alert/, /padding of a Stack/, /padding of a Section/, /gap in a Section/, /icon to label gap in a Button/]) {
    assert.ok(whats.some((w) => want.test(w)), `a row for ${want}`);
  }
  // Each row of the fixture draws a component its row takes
  for (const step of STEPS) assert.ok(SIZE_STEP_ROWS.some((r) => r.components.includes(step.component) && r.measures.includes(step.measure)), step.component);
});

test('the interaction pass opens the All Tokens page', () => {
  assert.ok(INTERACTION_PAGES.includes('/docs/foundations/all-tokens'), INTERACTION_PAGES.join(', '));
});
