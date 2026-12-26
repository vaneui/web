// The words on the landing's share image (app/components/ogHome.tsx, served at /opengraph-image). Its figure is the
// landing's "Fig. 01", drawn again for a picture, so its labels say the same: the width of the card, and for each
// part the component and the props the code sample gives it. What is drawn around them (the squares, the lines, the
// card's outline and size) is read from the pixels of the built image by the audit (shareImageIssues in
// scripts/audit-site.mjs), which cannot read words.
// Run with:
//   npx tsx --test lib/seo/__tests__/shareImage.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidElement, type CSSProperties, type ReactNode } from 'react';
import { MONO, ogFonts, C } from '../../../app/components/og';
import { HomeCard } from '../../../app/components/ogHome';
import { CARD_CODE } from '../../../app/landing/content';

/** Letters are bold from this weight on */
const BOLD = 600;

/** A run of text in the image, with the styles it takes from the boxes around it, from the outside in */
interface Words { text: string; font?: string; weight: number; color?: string; boxes: CSSProperties[] }

/** The texts of a drawing in their order. The components of the drawing are plain functions without hooks */
function wordsOf(node: ReactNode, from: Omit<Words, 'text'> = { weight: 400, boxes: [] }): Words[] {
  if (Array.isArray(node)) {
    const strings = node.every((child) => typeof child === 'string' || typeof child === 'number');
    return strings && node.length ? wordsOf(node.join(''), from) : node.flatMap((child) => wordsOf(child, from));
  }
  if (typeof node === 'string' || typeof node === 'number') return String(node).trim() ? [{ ...from, text: String(node).replace(/\s+/g, ' ').trim() }] : [];
  if (!isValidElement<{ style?: CSSProperties; children?: ReactNode }>(node)) return [];
  const { type, props } = node;
  if (typeof type === 'function') return wordsOf((type as (props: unknown) => ReactNode)(props), from);
  const style = props.style ?? {};
  const weight = style.fontWeight ?? (type === 'b' || type === 'strong' ? 700 : from.weight);
  return wordsOf(props.children, {
    font: (style.fontFamily as string) ?? from.font,
    weight: weight === 'bold' ? 700 : Number(weight),
    color: style.color ?? from.color,
    boxes: [...from.boxes, style],
  });
}

const words = wordsOf(HomeCard({ image: '' }));
const said = words.map(({ text }) => text);

/** The labels: a first word, and what is set apart behind it */
const labels = words.flatMap((word, i) => (/^(Width|Img|Card|Chip|Button)$/.test(word.text) && words[i + 1] ? [{ word, value: words[i + 1] }] : []));

/** The props of each tag of a component in the code sample */
const tagsOf = (component: string) => [...CARD_CODE.matchAll(new RegExp(`<${component}\\b([^>]*)>`, 'g'))]
  .map(([, props]) => props.replace(/=(\{[^}]*\}|"[^"]*")/g, '').split(/[\s/]+/).filter(Boolean));

/** The channels of a color as the image may write it: a hex number, `rgb()` or `white` */
function channelsOf(color = ''): number[] {
  if (color === 'white') return [255, 255, 255];
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color)?.[1];
  return hex ? (hex.length === 3 ? [...hex].map((digit) => digit + digit) : hex.match(/../g)!).map((channel) => parseInt(channel, 16)) : (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
}

test('the share image names the width of the card and its parts, each word apart from what it says', () => {
  assert.deepEqual(labels.map(({ word }) => word.text).toSorted(), ['Button', 'Button', 'Card', 'Chip', 'Img', 'Width'], `it says: ${said.join(' | ')}`);
  assert.equal(labels.find(({ word }) => word.text === 'Width')?.value.text, '576');
  assert.ok(!said.some((text) => /^\d+px$/.test(text)), 'the width has no unit, as on the page');
});

test('every prop on the share image is one the code sample gives that component', () => {
  assert.ok(labels.length, `it has no labels, it says: ${said.join(' | ')}`);
  const buttons = new Set<number>();
  for (const { word, value } of labels.filter(({ word }) => word.text !== 'Width')) {
    const props = value.text.split(' ');
    const at = tagsOf(word.text).findIndex((has) => props.every((prop) => has.includes(prop)));
    assert.notEqual(at, -1, `"${word.text} ${value.text}": the code sample has no ${word.text} with ${props.join(' and ')}`);
    if (word.text === 'Button') buttons.add(at);
  }
  assert.equal(buttons.size, 2, 'its two Button labels name the props of the two buttons');
});

test('the labels of the share image look like those of the page: gray words, bold mono props in ink, no box', () => {
  assert.ok(labels.length, `it has no labels, it says: ${said.join(' | ')}`);
  for (const { word, value } of labels) {
    const name = `"${word.text} ${value.text}"`;
    assert.ok(word.font !== MONO && word.weight < BOLD, `${name}: "${word.text}" is in ${word.font} ${word.weight}, not in the page's typeface and lighter than what follows`);
    assert.ok(value.font === MONO && value.weight >= BOLD, `${name}: "${value.text}" is in ${value.font} ${value.weight}, not in ${MONO} and bold`);
    assert.equal(value.color, C.ink, `${name}: "${value.text}" is in the ink of the image`);
    const channels = channelsOf(word.color);
    assert.ok(word.color !== C.ink && Math.max(...channels) - Math.min(...channels) <= 32, `${name}: "${word.text}" is in ${word.color}, no gray`);
    for (const { border, boxShadow, background, backgroundColor } of [...word.boxes, ...value.boxes]) {
      assert.ok(!border && !boxShadow, `${name} has a box around it`);
      const behind = (background ?? backgroundColor) as string | undefined;
      assert.ok(!behind || channelsOf(behind).every((channel) => channel === 255), `${name} stands on ${behind}, not on the paper`);
    }
  }
});

test('the share image loads the bold letters of its props', async (t) => {
  // Without the font file of a weight the image is drawn with the nearest one, which is not bold
  t.mock.method(globalThis, 'fetch', async () => new Response("src: url(https://fonts.example/font.ttf) format('truetype')"));
  const loaded = (await ogFonts()).filter(({ name }) => name === MONO).map(({ weight }) => weight as number);
  assert.ok(loaded.some((weight) => weight >= BOLD), `${MONO} is loaded in ${loaded.join(' and ')} only`);
  for (const { value } of labels) assert.ok(loaded.includes(value.weight), `"${value.text}" is in ${MONO} ${value.weight}, which is not loaded`);
});
