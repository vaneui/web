// `:has(> .a):hover .b` can start at any element, so Chromium restyles the whole page on nearly every DOM change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import postcss, { list } from 'postcss';

const APP = fileURLToPath(new URL('../../app/', import.meta.url));

/** The compounds of a selector, split at the combinators that are not in brackets */
function compoundsOf(selector) {
  const compounds = [''];
  let depth = 0;
  for (const char of selector.trim()) {
    if ('(['.includes(char)) depth++;
    if (')]'.includes(char)) depth--;
    if (depth || !/[\s>+~]/.test(char)) compounds[compounds.length - 1] += char;
    else if (compounds.at(-1)) compounds.push('');
  }
  return compounds.filter(Boolean);
}

/** The pseudo-classes of a compound that take selectors, and the rest of it */
function partsOf(compound) {
  const calls = [];
  let rest = compound;
  for (let open; (open = rest.indexOf('(')) >= 0;) {
    let close = open;
    for (let depth = 1; depth && ++close < rest.length;) depth += { '(': 1, ')': -1 }[rest[close]] ?? 0;
    const start = rest.lastIndexOf(':', open);
    calls.push({ name: rest.slice(start + 1, open), selectors: list.comma(rest.slice(open + 1, close)) });
    rest = rest.slice(0, start) + rest.slice(close + 1);
  }
  return { rest, nested: calls.filter(({ name }) => /^(is|where|not)$/.test(name)), hasItself: calls.some(({ name }) => name === 'has') };
}

const subjectOf = (selector) => compoundsOf(selector).at(-1) ?? '';

/** Whether a compound names a class, id, type or attribute, also as every choice of an `:is()` */
function names({ rest, nested }) {
  return rest.replace(/::?[\w-]+/g, '').replace('*', '') !== ''
    || nested.some(({ name, selectors }) => name !== 'not' && selectors.every((selector) => names(partsOf(subjectOf(selector)))));
}

const has = ({ hasItself, nested }) => hasItself
  || nested.some(({ selectors }) => selectors.some((selector) => has(partsOf(subjectOf(selector)))));

/** Whether a `:has()` on a compound that names nothing has a combinator after it, at any depth */
function isCostly(selector) {
  const compounds = compoundsOf(selector).map(partsOf);
  return compounds.slice(0, -1).some((compound) => has(compound) && !names(compound))
    || compounds.some(({ nested }) => nested.some(({ selectors }) => selectors.some(isCostly)));
}

/** A nested rule's selector with its parents written into it */
function fullSelector(rule, selector) {
  let parent = rule.parent;
  while (parent && parent.type !== 'rule') parent = parent.parent;
  if (!parent) return selector;
  const outer = `:is(${parent.selectors.map((s) => fullSelector(parent, s)).join(', ')})`;
  return selector.includes('&') ? selector.replaceAll('&', outer) : `${outer} ${selector}`;
}

/** @returns {{ line: number, selector: string }[]} */
function costlySelectors(css) {
  const found = [];
  postcss.parse(css).walkRules((rule) => {
    for (const selector of rule.selectors) {
      // Escaped characters and quoted values hold no part of the selector's structure
      const bare = fullSelector(rule, selector).replace(/\\./gs, '_').replace(/"[^"]*"|'[^']*'/g, '""');
      if (isCostly(bare)) found.push({ line: rule.positionBy({ word: selector }).line, selector });
    }
  });
  return found;
}

const BAD = [
  ':has(> .a):hover .b',
  ':is(.x, :has(> .y) > *).z',
  '.x :has(> .y) + .z',
  '*:has(.a) > .b',
  ':not(:has(.a)) .b',
  '.x:where(:not(:has(> .y) ~ .z))',
];
const GOOD = [
  ':has(> .x)',
  '.x > :has(> .y):hover',
  '.card:has(> .x) > *',
  'html:has(.a) .b',
  '[data-x=":has("]:has(> .a) .b',
  '.x:not(:has(input[value="a"]:checked)) [data-y]',
  ':where(.x, #y):has(> .z) .b',
  ':hover > .a ~ * .b',
];

for (const selector of BAD) test(`the check finds ${selector}`, () => assert.equal(costlySelectors(`${selector} {}`).length, 1));
for (const selector of GOOD) test(`the check leaves ${selector} alone`, () => assert.deepEqual(costlySelectors(`${selector} {}`), []));

test('the check reads nested rules with their parents, and gives the line of a selector', () => {
  assert.deepEqual(costlySelectors('.x {\n  &:has(> .a) > .b {}\n  :has(> .a) > .b {}\n}\n@media print {\n  .y,\n  :has(> .a) > .b {}\n}'), [
    { line: 3, selector: ':has(> .a) > .b' },
    { line: 7, selector: ':has(> .a) > .b' },
  ]);
});

test('no stylesheet of the site has a :has() that Chromium checks on every element', () => {
  const files = fs.readdirSync(APP, { recursive: true }).filter((file) => file.endsWith('.css'));
  assert.ok(files.length > 0, 'no stylesheet found under app/');
  const found = files.flatMap((file) => costlySelectors(fs.readFileSync(APP + file, 'utf8')).map(({ line, selector }) => `app/${file}:${line}: ${selector}`));
  assert.deepEqual(found, [], `a :has() followed by a combinator needs a class, id, type or attribute next to it, or another selector:\n${found.join('\n')}`);
});
