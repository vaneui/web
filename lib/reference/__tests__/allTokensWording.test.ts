// Reads the page as a reader does (its server markup) and its `.md` route, never the module's own fields.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { ComponentKeys } from '@vaneui/ui';

type Json = { [key: string]: Json } & { $value?: unknown; $description?: string };

const ROOT = path.resolve(__dirname, '../../..');
const load = createRequire(__filename);
const TOKENS_FILE = load.resolve('@vaneui/ui/tokens.json');
const installed = (): Json => JSON.parse(readFileSync(TOKENS_FILE, 'utf8'));
const CSS = readFileSync(load.resolve('@vaneui/ui/css'), 'utf8');

interface MdRow { name: string; value: string; note: string }
interface MdGroup { label: string; leads: string[]; rows: MdRow[] }
/** `prose`: every sentence of the page, without the names and values of its rows */
interface Reading { groups: MdGroup[]; prose: string[]; html: string }

/** The page and its `.md` route, as the site renders them with this tokens.json installed */
function readPage(tokens: Json): Reading {
  const own = (file: string) => file.startsWith(ROOT) && !file.includes('node_modules') && !file.includes('__tests__');
  for (const file of Object.keys(load.cache)) if (own(file)) delete load.cache[file];
  load(TOKENS_FILE);
  load.cache[TOKENS_FILE]!.exports = tokens;
  const { default: AllTokens } = load('../../../app/docs/reference/AllTokens') as { default: ComponentType };
  const { findDocsPage, renderPageMarkdown } = load('../../docs/renderPageMarkdown') as typeof import('../../docs/renderPageMarkdown');
  const { section, page } = findDocsPage('foundations', 'all-tokens')!;
  const md = renderPageMarkdown(ROOT, section, page);
  return { ...parseMarkdown(md), html: renderToStaticMarkup(createElement(AllTokens)) };
}

const cellsOf = (line: string) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.trim());

/** Each group is `**Label**`, its paragraphs and its table of Token, Value and Description */
function parseMarkdown(md: string): Omit<Reading, 'html'> {
  const groups: MdGroup[] = [];
  const opening: string[] = [];
  for (const block of md.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean)) {
    const label = /^\*\*([^*]+)\*\*$/.exec(block)?.[1];
    const group = groups.at(-1);
    if (label) groups.push({ label, leads: [], rows: [] });
    else if (!group) opening.push(block);
    else if (!block.startsWith('|')) group.leads.push(block);
    else {
      const [head, , ...rows] = block.split('\n').map(cellsOf);
      assert.deepEqual(head, ['Token', 'Value', 'Description'], `the table of ${group.label}`);
      group.rows.push(...rows.map(([name, value, note]) => ({ name, value, note })));
    }
  }
  assert.ok(groups.length >= 10 && groups.every((group) => group.rows.length), `the .md route has a table for each group: ${groups.map((g) => `${g.label} (${g.rows.length})`).join(', ')}`);
  // The values stay exact, so only what is written around them is read as a sentence
  const prose = [...opening, ...groups.flatMap((group) => [...group.leads, ...group.rows.map((row) => row.note)])].filter(Boolean);
  return { groups, prose };
}

const ENTITIES: Record<string, string> = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'", '&amp;': '&' };
/** The text of some markup without its samples, which are hidden from a screen reader */
const textOf = (html: string) => html.replace(/<(\w+)\b[^>]*aria-hidden="true"[^>]*>[^<]*<\/\1>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&(?:lt|gt|quot|#x27|amp);/g, (e) => ENTITIES[e]);
/** The words alone, so the page's code spans and the Markdown's backticks compare equal */
const words = (text: string) => text.replace(/[`\s]/g, '').toLowerCase();

/** The text of each piece of the page's markup that starts at an attribute */
const piecesAt = (html: string, attribute: string) => html.split(new RegExp(`<\\w+\\b(?=[^>]*\\s${attribute}=")`)).map((piece, i) => (i ? `<${piece}` : piece).replace(/^<[^>]*>/, ''));

const UNIT = String.raw`\s?(?:(?:px|rem|em|ms|s|x)\b|%)`;
/** What means nothing to a person who chooses a token. A decimal with a unit is a size, 1.10.0 a version. */
const UNREADABLE: ReadonlyArray<[string, RegExp]> = [
  ['a bare decimal', new RegExp(String.raw`(?<![\w.])\d*\.\d+(?!\.?\d|${UNIT}|\s*:\s*1\b)`)],
  ['a contrast ratio', /\d+(?:\.\d+)?\s*:\s*1(?!\.?\d)/],
  ['OKLCH', /\bokl(?:ch|ab)\b/i],
];
const unreadable = (texts: readonly string[]) => [...new Set(texts)].flatMap((text) => UNREADABLE.filter(([, pattern]) => pattern.test(text))
  .map(([what, pattern]) => `${what} ("${pattern.exec(text)![0].trim()}") in "${text.replace(/\s+/g, ' ').slice(0, 110)}"`));

/** The sentences a text says a second time when light and dark are one word */
function repeated(text: string): string[] {
  const seen = new Set<string>();
  return text.split(/(?<=[.!?])\s+/).filter((sentence) => {
    const said = words(sentence.replace(/\b(?:light|dark)\b/gi, 'scheme'));
    const again = seen.has(said);
    seen.add(said);
    return again;
  });
}

const page = readPage(installed());

test('the check tells a number a reader cannot use from a size, a version, a name and a proportion', () => {
  for (const text of ['0.045 hovered', 'above about 0.84.', 'step .5, then', 'keeps 4.5:1', 'keeps 3:1.', '3:1 on the tint', '1.25:1 above', 'one OKLCH lightness step']) assert.equal(unreadable([text]).length, 1, text);
  for (const text of ['Below 768px', 'at most the screen less 2rem', '1.5rem wide', 'since 1.10.0', '`spacing.4` is 16px', 'in tokens.json', 'a 16:9 box', '4 is 16px.']) assert.deepEqual(unreadable([text]), [], text);
});

test('no sentence of the All Tokens page or its .md route holds a bare decimal, a contrast ratio or OKLCH', () => {
  assert.deepEqual(unreadable(page.prose), []);
});

test('no picture of a token on another page prints a bare decimal or a contrast ratio in a sentence or under a color', async () => {
  const { referenceBlockMarkdown } = await import('../markdown');
  const { REFERENCE_BLOCK_NAMES } = await import('../blocks.mjs');
  const texts = REFERENCE_BLOCK_NAMES.filter((name: string) => name !== 'all-tokens').flatMap((name: string) => referenceBlockMarkdown(name).split(/\n|\s\|\s/));
  // A letter spacing, a line height, a weight and a curve are values of their own cell
  const cells = texts.filter((text: string) => /[a-z]{3}/i.test(text) || /:\s*1\b/.test(text));
  assert.deepEqual(unreadable(cells), []);
});

test('each group opens with one short lead', () => {
  const wrong = page.groups.filter(({ leads }) => leads.length !== 1).map(({ label, leads }) => `${label}: ${leads.length} leads`);
  assert.deepEqual(wrong, []);
  // Ten lines at the width of a phone
  const long = page.groups.filter(({ leads }) => leads.join(' ').length > 360).map(({ label, leads }) => `${label}: ${leads.join(' ').length} characters`);
  assert.deepEqual(long, []);
});

/** The leads and notes that say a sentence of light and again of dark */
const saidTwice = ({ groups }: Reading) => groups.flatMap(({ label, leads, rows }) => [
  ...repeated(leads.join(' ')).map((sentence) => `${label}: "${sentence.slice(0, 90)}"`),
  ...rows.flatMap(({ name, note }) => repeated(note).map((sentence) => `${name}: "${sentence.slice(0, 90)}"`)),
]);

test('no lead or note says the same of light and of dark in two sentences', () => {
  assert.deepEqual(saidTwice(page), []);
});

test('a tuned step of the neutral ramp says what it is used for and in which mode, not that it is tuned', () => {
  const rows = page.groups.flatMap((group) => group.rows);
  for (const step of [150, 325, 475, 550, 750, 775]) {
    const row = rows.find(({ name }) => name === `\`--color-neutral-${step}\``);
    if (!row) continue; // the library dropped the step
    assert.match(row.note, /\b(?:light|dark)\b/i, `${row.name}: "${row.note}"`);
    assert.doesNotMatch(row.note, /\btuned\b/i, `${row.name}: "${row.note}"`);
  }
});

/** What differs between the page and its `.md` route, group by group and row by row */
function differences({ groups, html }: Reading): string[] {
  const [, ...shown] = piecesAt(html, 'data-token-group');
  if (shown.length !== groups.length) return [`${shown.length} groups on the page, ${groups.length} in the .md route`];
  return groups.flatMap(({ label, leads, rows }, i) => {
    const [head, ...lines] = piecesAt(shown[i], 'data-token-row').map(textOf);
    if (lines.length !== rows.length) return [`${label}: ${lines.length} rows on the page, ${rows.length} in the .md route`];
    const opens = words(head) === words([label, ...leads].join(' ')) ? [] : [`${label} opens with "${head.replace(/\s+/g, ' ').trim().slice(0, 120)}" on the page`];
    return [...opens, ...rows.flatMap(({ name, value, note }, at) => {
      const row = lines[at].replace(/No token holds.*$/, '');
      return words(row) === words(name + value.replace(/ · /g, '') + note) ? [] : [`${name}: "${row.replace(/\s+/g, ' ').trim().slice(0, 160)}" on the page, "${value} ${note}" in the .md route`];
    })];
  });
}

test('the .md route has the words of the page: each group\'s lead, and each row\'s name, value and note', () => {
  assert.deepEqual(differences(page), []);
});

/** The rows that say nothing of their token; the lead of Spacing covers its steps */
const withoutNote = ({ groups }: Reading) => groups.flatMap(({ rows }) => rows).filter(({ name, note }) => !note && !/^`spacing\.\d+`$/.test(name)).map(({ name }) => name);

test('every row but a spacing step says what its token is for, and one that the library renames is found', () => {
  assert.deepEqual(withoutNote(page), []);
  const renamed = installed();
  const group = Object.entries(renamed.opacity).map(([key, node]) => [key.startsWith('$') ? key : `${key}-renamed`, node]);
  (renamed as Record<string, unknown>).opacity = Object.fromEntries(group);
  assert.equal(withoutNote(readPage(renamed)).length, group.filter(([key]) => String(key).endsWith('-renamed')).length);
});

/** The tokens that tokens.json holds as a number and the stylesheet as a length, with the text a reader can use */
function lengthsHeldAsNumbers(node: Json = installed()): Array<{ name: string; value: string }> {
  if (!node || typeof node !== 'object') return [];
  const name = (node.$extensions as Record<string, { css?: string }> | undefined)?.['com.vaneui']?.css;
  const unit = name && typeof node.$value === 'number' && new RegExp(`${name}:\\s*-?[\\d.]+([a-z%]+)`).exec(CSS)?.[1];
  if (unit) return [{ name, value: `${node.$value}${unit}` }];
  return Object.keys(node).filter((key) => !key.startsWith('$')).flatMap((key) => lengthsHeldAsNumbers(node[key]));
}

test('a value that the stylesheet declares with a unit shows it, on the page and in the .md route', () => {
  const lengths = lengthsHeldAsNumbers();
  assert.ok(lengths.some(({ value }) => /^-0\.\d+em$/.test(value)), `the letter spacing is among them: ${JSON.stringify(lengths)}`);
  const rows = page.groups.flatMap((group) => group.rows);
  const shown = piecesAt(page.html, 'data-token-row').map((row) => textOf(row).trim().split(/\s+/));
  const read = lengths.map(({ name }) => ({ name, md: rows.find((row) => row.name === `\`${name}\``)?.value, page: shown.find((row) => row[0] === name)?.[1] }));
  assert.deepEqual(read, lengths.map(({ name, value }) => ({ name, md: value, page: value })));
});

const library = ts.createProgram([path.join(path.dirname(TOKENS_FILE), 'types/index.d.ts')], { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, strict: true, types: [] });
const checker = library.getTypeChecker();
const libraryExports = checker.getExportsOfModule(checker.getSymbolAtLocation(library.getSourceFile(library.getRootFileNames()[0])!)!);

/** The props a component of the installed library declares; null when it has no such component */
function propsOf(component: string): Set<string> | null {
  const found = libraryExports.find(({ name }) => name === component);
  if (!found) return null;
  const type = checker.getTypeOfSymbol(found.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(found) : found);
  return new Set(type.getCallSignatures().flatMap(({ parameters }) => checker.getPropertiesOfType(checker.getTypeOfSymbol(parameters[0]))).map(({ name }) => name));
}

/** The names in a note's code that the library does not have; a prop belongs to the components before it, else after it */
function unknownNames(note: string): string[] {
  const text = note.replace(/`<(\w+) ([^>]+)>`/g, (_, component, props) => [component, ...props.split(' ')].map((name) => `\`${name}\``).join(' '));
  const lists = [...text.matchAll(/`[A-Z]\w*`(?:,? (?:(?:and|or) )?(?:(?:an?|the) )?`[A-Z]\w*`)*/g)];
  return [...text.matchAll(/`([^`]+)`/g)].flatMap(({ 1: name, index }) => {
    if (name.startsWith('--')) return new RegExp(`${name}(?![\\w-])`).test(CSS) ? [] : [`no custom property ${name}`];
    if (/^[A-Z]/.test(name)) return propsOf(name) ? [] : [`no component ${name}`];
    const near = lists.filter((list) => list.index < index).at(-1) ?? lists[0];
    if (!near) return Object.values(ComponentKeys).flat().some((key) => key === name) ? [] : [`no component has ${name}`];
    return near[0].match(/\w{2,}/g)!.filter((word) => /^[A-Z]/.test(word) && propsOf(word)?.has(name) === false).map((word) => `${word} has no ${name}`);
  });
}

test('the check of a note tells a prop of its component from another, and finds a name the library does not have', () => {
  for (const note of ['An `Overlay` with `backdropBlur`', 'A `<Card shadow>` at `md`', 'A `primary` `Input` or a `Select`', 'Text with `fontMono`', 'Follows `--seed-accent`']) assert.deepEqual(unknownNames(note), [], note);
  assert.deepEqual(unknownNames('An `Overlay` with `blur`'), ['Overlay has no blur']);
  assert.deepEqual(unknownNames('A `Button`, a `Card` and an `Overlay` with `backdropBlur`'), ['Button has no backdropBlur', 'Card has no backdropBlur']);
  assert.deepEqual(unknownNames('A `<Card blur>`, a `Dialogue`, `blur` or `--shadow-over`'), ['Card has no blur', 'no component Dialogue', 'no custom property --shadow-over']);
  assert.deepEqual(unknownNames('Text with `mono`'), ['no component has mono']);
});

test('each component, prop and custom property that a note names is one of the installed library', () => {
  const notes = new Set(page.groups.flatMap(({ rows }) => rows.map(({ note }) => note)));
  assert.deepEqual([...notes].flatMap((note) => unknownNames(note).map((unknown) => `${unknown}: "${note}"`)), []);
});

test('no note says that a component takes only the hue of a color', () => {
  const notes = new Set(page.groups.flatMap(({ rows }) => rows.map(({ note }) => note)));
  assert.deepEqual([...notes].filter((note) => /\btakes? only (?:its|the|their) hue\b/i.test(note)), []);
});

const NEW_WORDS = [
  'It moves one OKLCH lightness step: 0.045 hovered and 0.08 pressed.',
  'It keeps 4.5:1 on its own tint, and 3:1 on the page.',
  'Above about 0.84 the scale changes no control.',
];

test('new descriptions of a package update bring none of it back, on the page or in the .md route', () => {
  const tokens = installed();
  let count = 0;
  const reword = (node: Json, at: string[]) => {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return;
    const scheme = at.find((key) => key === 'light' || key === 'dark');
    node.$description = `${scheme ? `The colors of the ${scheme} scheme. ` : ''}${NEW_WORDS[count++ % NEW_WORDS.length]}`;
    if (!('$value' in node)) for (const key of Object.keys(node).filter((k) => !k.startsWith('$'))) reword(node[key], [...at, key]);
  };
  for (const added of ['light', 'dark']) (tokens[added].color as Record<string, unknown>)['bg-brand-new'] = { $value: { colorSpace: 'srgb', components: [1, 0, 0], hex: '#ff0000' } };
  (tokens as Record<string, unknown>).cornerShape = { $type: 'number', squircle: { $value: 2.4 } };
  reword(tokens, []);

  const updated = readPage(tokens);
  const names = updated.groups.flatMap((group) => group.rows.map((row) => row.name));
  assert.ok(names.includes('`--color-bg-brand-new`') && names.includes('`cornerShape.squircle`'), 'the page reads the updated tokens.json');
  assert.deepEqual(unreadable(updated.prose).slice(0, 8), []);
  assert.deepEqual(updated.groups.filter(({ leads }) => leads.length !== 1).map(({ label, leads }) => `${label}: ${leads.length} leads`), []);
  assert.deepEqual(saidTwice(updated).slice(0, 8), []);
  assert.deepEqual(differences(updated).slice(0, 8), []);
});
