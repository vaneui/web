// A block is built with VaneUI props. A class is only for what no prop covers: a width, a place, a grid's columns.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import ts from 'typescript';
import { parse } from '../../__tests__/lucideIcons';
import { columnsProp, maxWidthProp } from '../../__tests__/propClasses';

const LIBRARY = resolve(__dirname, '../../../app/blocks/library');

/** Kinds of class that have no VaneUI prop, as a pattern for the class without its variants (`max-tablet:`). */
const NO_PROP = [
  /^(min-w|max-w|w)-(?!(0|full|fit|screen|auto|max|min|\[100%\])$)|^basis-/,
  /^-?(top|right|bottom|left|inset|inset-x|inset-y|translate-x|translate-y|z)-/,
  /^(grid-cols|col-span|row-span|columns)-/,
  /^-?outline-/,
  /^(@container|break-inside-avoid|scroll-mt-\d+)$/,
];

/** What only a scheme or a width changes, with its variant: without one these are the props `hidden`, `block` and `static`. */
const WITH_VARIANT = /^(dark:(hidden|block)|max-tablet:static)$/;

/** Classes of other kinds that stay in one block, each with its reason. */
const STAYS: Record<string, string> = {
  'appearance-settings.tsx size-8': 'a color swatch, drawn around a hidden radio',
  'bar-chart.tsx items-start': 'turns by the width of the card, not of the screen',
  'funnel-chart.tsx items-start': 'turns by the width of the card, not of the screen',
  'stacked-bar-chart.tsx items-start': 'turns by the width of the card, not of the screen',
  'cohort-heatmap.tsx border-separate': 'the gaps between the cells of a heatmap',
  'cohort-heatmap.tsx border-spacing-1': 'the gaps between the cells of a heatmap',
  'cohort-heatmap.tsx rounded-md': 'a cell takes no shape prop',
  'cta-band.tsx pt-12': 'the picture runs off the end and the bottom, so only two sides have room',
  'cta-band.tsx ps-12': 'the picture runs off the end and the bottom, so only two sides have room',
  'cta-band.tsx ps-8': 'the picture runs off the end and the bottom, so only two sides have room',
  'cta-band.tsx rounded-tl-xl': 'the one corner of that picture that shows',
  'dashboard.tsx m-2': 'room around the pane on every side but the sidebar\'s',
  'dashboard.tsx ml-0': 'room around the pane on every side but the sidebar\'s',
  'revenue-dashboard.tsx m-2': 'room around the pane on every side but the sidebar\'s',
  'revenue-dashboard.tsx ml-0': 'room around the pane on every side but the sidebar\'s',
  'revenue-dashboard.tsx ml-2': 'room around the pane on every side but the sidebar\'s',
  'revenue-dashboard.tsx h-4': 'a vertical line shorter than its row',
  'hero-split.tsx ml-12': 'room for the cards that hang over the edges of this one',
  'hero-split.tsx mr-8': 'room for the cards that hang over the edges of this one',
  'how-it-works.tsx min-h-0': 'the three pictures are as tall as each other, until they stack',
  'how-it-works.tsx min-h-52': 'the three pictures are as tall as each other, until they stack',
  'loading.tsx h-28': 'a placeholder as tall as the chart it stands for',
  'profile-card.tsx -mt-12': 'the avatar lies half over the cover',
  'record-header.tsx -mx-2.5': 'puts the text of the first tab, not its edge, in line with the title',
  'sign-in.tsx mx-auto': 'the form is narrow in the middle, its logo and small print are not',
  'sign-in.tsx pl-16': 'the picture runs off the end and the bottom, so only two sides have room',
  'sign-in.tsx pr-16': 'the picture runs off the end and the bottom, so only two sides have room',
  'sign-in.tsx pt-16': 'the picture runs off the end and the bottom, so only two sides have room',
  'two-factor.tsx min-w-0': 'a field takes no `minW0` prop',
};

/** The classes an expression can give; a part that is no plain text, such as `h-${n}`, comes back as its code. */
function classesIn(node: ts.Expression): string[] {
  if (ts.isStringLiteralLike(node)) return node.text.split(/\s+/).filter(Boolean);
  if (ts.isParenthesizedExpression(node)) return classesIn(node.expression);
  if (ts.isConditionalExpression(node)) return [...classesIn(node.whenTrue), ...classesIn(node.whenFalse)];
  if (ts.isIdentifier(node) && node.text === 'undefined') return [];
  return [`{${node.getText()}}`];
}

/** Every class written in the JSX of one file. */
function classesOf(source: ts.SourceFile): string[] {
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node) && node.name.getText() === 'className' && node.initializer) {
      const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
      if (value) found.push(...classesIn(value as ts.Expression));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** `max-tablet:ps-8!` is `ps-8`; a colon inside brackets belongs to the class itself. */
const bare = (name: string) => name.startsWith('{') ? name : name.replace(/^(?:(?:[^:[\]()]|\[[^\]]*\])+:)+/, '').replace(/^!|!$/g, '');

/** These have a prop, though a width or a column count of another kind has none */
const hasProp = (name: string) => Boolean(maxWidthProp(name) ?? columnsProp(name));

const covered = (written: string) => hasProp(written.replace(/^!|!$/g, ''))
  || (!WITH_VARIANT.test(written) && !NO_PROP.some(kind => kind.test(bare(written))));

test('a class in a block is for what no VaneUI prop covers', () => {
  const unexpected: string[] = [];
  const used = new Set<string>();
  for (const file of readdirSync(LIBRARY).filter(f => f.endsWith('.tsx'))) {
    for (const written of classesOf(parse(file, readFileSync(join(LIBRARY, file), 'utf8')))) {
      if (!covered(written)) continue;
      const key = `${file} ${bare(written)}`;
      if (STAYS[key]) used.add(key);
      else unexpected.push(key);
    }
  }
  assert.deepEqual([...new Set(unexpected)], [], 'use a VaneUI prop or component, or add the class to STAYS with its reason');
  assert.deepEqual(Object.keys(STAYS).filter(key => !used.has(key)), [], 'no block has these classes any more');
});

test('a class a prop covers is found however it is written', () => {
  const report = (className: string) => classesOf(parse('a.tsx', `<Row className=${className} />`)).filter(covered);
  const reported = [
    '"h-7"', '"max-mobile:h-6"', '"size-9"', '"min-w-0"', '"min-w-0!"', '"!w-full"', '"w-[100%]"', '"max-w-full"', '"hidden"',
    '{"w-10 " + tall}', '{`h-${n}`}', '{`tablet:w-${n} h-7`}', '{cn("w-10", tall)}', '{on ? "w-10" : tall}', '{on ? "h-7" : undefined}', '{tall}',
    '"max-w-md"', '"max-w-xl!"', '"max-w-prose"', '"max-w-[70ch]"', '"max-tablet:grid-cols-1"', '"max-mobile:grid-cols-2"', '"max-md:grid-cols-1"',
  ];
  assert.deepEqual(reported.filter(className => report(className).length === 0), []);
  const left = ['"w-10"', '"max-w-2xl"', '"max-w-64"', '"max-tablet:max-w-sm"', '"grid-cols-[1fr_2fr]"', '"min-w-[min(20rem,100%)]"', '"-bottom-4"', '"dark:hidden"', '{on ? "col-span-2" : undefined}'];
  assert.deepEqual(left.filter(className => report(className).length > 0), []);
});
