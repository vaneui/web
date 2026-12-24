// The site teaches the new names of the props @vaneui/ui renamed: `as`, not `tag`; `laptopHide`,
// not `desktopHide`. The old names keep working in the library, so nothing else fails when one
// comes back. The names are read from the library's DeprecatedKeys (oldPropNames.ts). Run with:
//   npx tsx --test lib/docs/__tests__/oldPropNames.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement, type ElementType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as VaneUI from '@vaneui/ui';

import { BLOCKS } from '../../../app/blocks/blocks';
import { docsSectionsMeta } from '../../../app/docs/docsMetadata';
import { TOOLS } from '../../../app/tools/tools';
import { extractFences } from '../../../scripts/lib/extract-fences.mjs';
import {
  oldNamesInCode, oldNamesInMarkdown, oldNamesSection, RENAMED, rowPairs, type MarkdownNames, type OldName,
} from './oldPropNames';

const ROOT = path.resolve(__dirname, '../../..');
const COMMON_PROPS = 'app/docs/data/reference/common-props.md';

/** Files under a folder of the repository, without tests and generated folders (`.generated`) */
function filesIn(folder: string, extension: RegExp): string[] {
  return readdirSync(path.join(ROOT, folder), { withFileTypes: true }).flatMap((entry) => {
    const file = `${folder}/${entry.name}`;
    if (entry.name.startsWith('.') || entry.name === '__tests__') return [];
    return entry.isDirectory() ? filesIn(file, extension) : extension.test(entry.name) ? [file] : [];
  });
}

const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');

/** Fails with every place an old name is written: `app/x.tsx:12: tag, write as` */
function assertNone(found: string[], where: string) {
  assert.ok(found.length === 0, `${found.length} old prop names in ${where}:\n${found.join('\n')}`);
}
const places = (file: string, names: OldName[]) => names.map(({ line, name }) => `${file}:${line}: ${name}, write ${RENAMED[name]}`);

const inCode = (code: string, options?: { ambient?: boolean }) => oldNamesInCode(code, options).map((f) => `${f.line} ${f.name}`);
const UI = "import { Button, Card, Field, Grid3, Grid4, Input, PopupTrigger, Row, Title as Heading } from '@vaneui/ui';\n";

// ---- the finder ---------------------------------------------------------------------------------

test('the finder knows every key of DeprecatedKeys and the four props that take a value', () => {
  assert.deepEqual(RENAMED, {
    ...VaneUI.DeprecatedKeys, tag: 'as', startSection: 'prefix', endSection: 'suffix', popup: 'content',
  });
  // An old name the library does not take, or a new one, would make the guard ask for a prop that does not exist
  const props = new Set(Object.values(VaneUI.ComponentKeys as unknown as Record<string, readonly string[]>).flat());
  for (const [old, now] of Object.entries(VaneUI.DeprecatedKeys)) assert.ok(props.has(old) && props.has(now), `${old} to ${now}`);
});

test('the finder reports an old name on a component of @vaneui/ui, with its line', () => {
  assert.deepEqual(inCode(`${UI}<Card\n  tag="section"\n  desktopHide\n/>`), ['3 tag', '4 desktopHide']);
  assert.deepEqual(inCode(`${UI}<Heading tag="h2"/>`), ['2 tag'], 'imported under another name');
  assert.deepEqual(inCode("import * as V from '@vaneui/ui/card';\n<V.Card tag=\"li\"/>"), ['2 tag'], 'a namespace');
  assert.deepEqual(inCode(`${UI}const Grid = wide ? Grid4 : Grid3;\n<Grid tag="ul"/>`), ['3 tag'], 'chosen at run time');
  assert.deepEqual(inCode(`${UI}<Input startSection="$" endSection={<Row flexNoWrap/>}/>`), ['2 endSection', '2 flexNoWrap', '2 startSection']);
  assert.deepEqual(inCode(`${UI}<PopupTrigger popup={null}/>`), ['2 popup']);
  assert.deepEqual(inCode(`${UI}<Field radiogroup/>\n<Field type="radiogroup"/>\n<Field type={'radiogroup'}/>`), ['2 radiogroup', '3 radiogroup', '4 radiogroup']);
});

test('the finder reports an old name that reaches a component through an object or a wrapper', () => {
  assert.deepEqual(inCode(`${UI}let props = {};\nprops = { xl: true, tag: 'h2' };\n<Heading {...props}/>`), ['3 tag']);
  assert.deepEqual(inCode(`${UI}<Card {...(href ? { tag: 'a', href } : {})}/>`), ['2 tag']);
  assert.deepEqual(inCode('const themeDefaults = { row: { desktopStack: true } };'), ['1 desktopStack']);
  // A wrapper of the site hands its props on
  assert.deepEqual(inCode("import { Sidebar } from './sidebar';\n<Sidebar desktopHide/>"), ['2 desktopHide']);
  assert.deepEqual(inCode('function Side({ desktopHide, ...props }: Props) { return null; }'), ['1 desktopHide']);
});

test('the finder reports an old name in code held in a string', () => {
  assert.deepEqual(inCode("const HEADING = { 1: 'xl tag=\"h1\"' };"), ['1 tag']);
  assert.deepEqual(inCode('const code = `\n<Row desktopStack>\n  <Text tag="h${level}">x</Text>\n</Row>`;'), ['2 desktopStack', '3 tag']);
  assert.deepEqual(inCode("const label = 'label={<>Email <Text tag=\"span\">*</Text></>}';"), ['1 tag']);
  assert.deepEqual(inCode("const d = 'Pass tag=\"section\" for a landmark.';"), ['1 tag']);
});

test('the finder leaves alone what has an old name for another reason', () => {
  const fine = [
    '<div role="radiogroup"/>',
    `${UI}<Row role="radiogroup" aria-label="x"/>`,
    "const tag = 'h2';\nconst radiogroup = useRef(null);",
    `${UI}function Heading2({ tag }: { tag: 'h2' }) { return <Heading as={tag}/>; }`,
    // Not a component of @vaneui/ui
    "import { LineChart } from '@vaneui/charts';\n<LineChart tag=\"figure\"/>",
    "import Link from 'next/link';\n<Link tag=\"x\" href=\"/\"/>",
    "import { FrameRow } from './frame';\n<FrameRow tag=\"footer\"/>",
    `${UI}const rows = [{ tag: 'Bug', popup: 1 }];\n<Row>{rows.map(r => <Card key={r.tag}>{r.tag}</Card>)}</Row>`,
    // Comments, plain strings, addresses and Markdoc tags
    '// <Card tag="section" desktopHide/>\n/* flexNoWrap */',
    "const old = ['desktopHide', 'tag'];",
    `${UI}<Button href="/support?tag=exports"/>`,
    'const md = \'{% callout tag="x" %}\';',
    `${UI}<Card popup="x"/>`,
    // Tailwind's 1280px variant keeps its name
    `${UI}<Card className="max-desktop:hidden desktop:flex"/>`,
    `${UI}<Card as="section" laptopHide flexNowrap/>\n<Field radioGroup/>\n<Input prefix="$" suffix="kg"/>\n<PopupTrigger content={null}/>`,
  ];
  for (const code of fine) assert.deepEqual(inCode(code), [], code);
});

test('in a docs fence an unimported component is the library\'s, and an imported or declared one is what the fence says', () => {
  assert.deepEqual(inCode('<Link tag={NextLink}/>', { ambient: true }), ['1 tag']);
  assert.deepEqual(inCode('<Link tag={NextLink}/>'), []);
  assert.deepEqual(inCode("import Link from 'next/link';\n<Link tag=\"x\"/>", { ambient: true }), []);
  assert.deepEqual(inCode('function Card(props) { return null; }\n<Card tag="x"/>', { ambient: true }), []);
  assert.deepEqual(inCode('<Md tag="x"/>', { ambient: true }), []);
});

test('the finder reads the fences, tables and text of a Markdown page', () => {
  const md = [
    '---', 'componentKey: popup', '---', '',
    '## Semantic tag', '',
    'Use the `tag` prop, such as `<Card tag="main">` or `tag="nav"`.', '',
    '| Prop | For |', '|------|-----|', '| `desktopHide` | Hide |', '',
    '```tsx demo', '<Row>', '  {/* desktopStack stacks it */}', '  <Text tag="span">flexNoWrap</Text>', '</Row>', '```', '',
    '- In a list:', '', '  ```tsx', '  <Card tag="li"/>', '  ```', '',
    '> ```tsx', '> <Card tag="aside"/>', '> ```', '',
    'A `<Radio>` works with `radiogroup`, and the', '`startSection` too.', '',
    'Pass it via the `popup` prop.', '',
  ].join('\n');
  const { code, prose } = oldNamesInMarkdown(md);
  const list = (names: OldName[]) => names.map((f) => `${f.line} ${f.name}`);
  assert.deepEqual(list(code), ['15 desktopStack', '16 flexNoWrap', '16 tag', '23 tag', '27 tag']);
  assert.deepEqual(list(prose), ['7 tag', '11 desktopHide', '30 radiogroup', '31 startSection', '33 popup']);
});

test('the finder leaves alone Markdown that means something else', () => {
  const md = [
    'It renders `role="radiogroup"`, so a `radiogroup` is not labelable and the `radiogroup` role stays.', '',
    'Add `href` to render an `<a>` tag. The popup opens under it. Set `max-desktop:hidden`.', '',
    '- `popup`: the theme node of Popup', '',
    'Checks on fence props drop a `tag` such as `script`.', '',
    '```tsx', "import { LineChart } from '@vaneui/charts';", '<LineChart tag="figure"/>', '{tags.map(tag => <Chip key={tag}>{tag}</Chip>)}', '```', '',
    '```html', '<div role="radiogroup"></div>', '```', '',
    'Use the `as` prop, `laptopHide`, `prefix` and `radioGroup`.', '',
  ].join('\n');
  assert.deepEqual(oldNamesInMarkdown(md), { code: [], prose: [] });
});

// ---- the site -----------------------------------------------------------------------------------

test('the blocks people copy use the new prop names', () => {
  const files = filesIn('app/blocks/library', /\.tsx?$/);
  assert.ok(files.length > 100, 'the block sources moved');
  assertNone(files.flatMap((file) => places(file, oldNamesInCode(read(file)))), 'app/blocks/library');
});

test('the site\'s own code uses the new prop names', () => {
  const files = ['app', 'lib'].flatMap((folder) => filesIn(folder, /\.(tsx?|mjs)$/)).filter((file) => !file.startsWith('app/blocks/library/'));
  assert.ok(files.length > 100, 'the site\'s code moved');
  assertNone(files.flatMap((file) => places(file, oldNamesInCode(read(file)))), 'app and lib');
});

/** The old names each docs file holds, without the section of Common Props that lists them */
const docs: { file: string; md: string; names: MarkdownNames }[] = filesIn('app/docs/data', /\.md$/).map((file) => {
  const md = read(file);
  const names = oldNamesInMarkdown(md);
  if (file !== COMMON_PROPS) return { file, md, names };
  const section = oldNamesSection(md);
  const outside = ({ line }: OldName) => section.missing.length > 0 || line < section.start || line >= section.end;
  return { file, md, names: { code: names.code.filter(outside), prose: names.prose.filter(outside) } };
});

test('the docs demos and code samples use the new prop names', () => {
  assertNone(docs.flatMap(({ file, names }) => places(file, names.code)), 'the code of the docs');
});

test('the docs text names the new props, and only Common Props lists the old ones', () => {
  assertNone(docs.flatMap(({ file, names }) => places(file, names.prose)), 'the text of the docs');
});

test('the docs scan reads every tsx fence the examples build reads, at the same line', () => {
  for (const { file, md } of docs) {
    const fences = extractFences(md).fences;
    if (fences.length === 0) continue;
    // The same page with an old name in the first line of each fence
    const lines = md.split('\n');
    for (const { line } of fences) lines[line] = `${lines[line]} // flexNoWrap`;
    const found = new Set(oldNamesInMarkdown(lines.join('\n')).code.filter((f) => f.name === 'flexNoWrap').map((f) => f.line));
    for (const { line } of fences) assert.ok(found.has(line + 1), `${file}:${line}: the scan misses this fence`);
  }
});

test('page, block and tool descriptions name the new props', () => {
  const texts: [string, string][] = [
    ...docsSectionsMeta.flatMap((s): [string, string][] => [[`docs/${s.slug}`, s.description], ...s.pages.map((p): [string, string] => [`docs/${s.slug}/${p.slug}`, p.description])]),
    ...BLOCKS.map((b): [string, string] => [`blocks/${b.slug}`, b.description]),
    ...TOOLS.map((t): [string, string] => [`tools/${t.slug}`, `${t.summary}\n${t.description}`]),
  ];
  assertNone(texts.flatMap(([page, text]) => {
    // Read as the text of a page and as code in a string: `pass tag="section" for a landmark`
    const names = [...oldNamesInMarkdown(text).prose, ...oldNamesInCode(JSON.stringify(text))].map((f) => f.name);
    return [...new Set(names)].map((name) => `${page}: ${name}, write ${RENAMED[name]}`);
  }), 'the descriptions');
});

test('one section of Common Props lists every old name next to its new one', () => {
  const section = oldNamesSection(read(COMMON_PROPS));
  assert.deepEqual(section.missing, [], `${COMMON_PROPS} has no section with every old name; the closest is at line ${section.start}`);
  const alone = Object.keys(RENAMED).filter((name) => !section.rows.some((row) => rowPairs(row, name)));
  assert.deepEqual(alone.map((name) => `${name}: ${RENAMED[name]} is not on its row`), []);
});

test('Common Props and Tailwind to Props document the renamed on/off props under their new names', () => {
  // radioGroup is a prop of Field alone, on its own page
  const names = Object.values(VaneUI.DeprecatedKeys).filter((name) => name !== 'radioGroup');
  const section = oldNamesSection(read(COMMON_PROPS));
  const common = read(COMMON_PROPS).split('\n').filter((_, i) => section.missing.length > 0 || i + 1 < section.start || i + 1 >= section.end).join('\n');
  for (const [page, md] of [['common-props', common], ['tailwind-to-props', read('app/docs/data/reference/tailwind-to-props.md')]]) {
    assert.deepEqual(names.filter((name) => !md.includes(`\`${name}\``)), [], `${page} does not name these`);
  }
  assert.match(read('app/docs/data/form-components/field.md'), /`radioGroup`/);
});

test('no page says a laptop* prop acts on a desktop: it acts below 1280px', () => {
  // usage-basics called desktopHide "Hidden on desktop" and desktopStack "Column on desktop and below"
  const wrong: Record<string, RegExp> = {
    Hide: /\bhid(e|es|den)\s+(\w+\s+){0,2}on (a )?desktops?\b/i,
    Show: /\bshown?\s+only\s+(\w+\s+){0,2}on (a )?desktops?\b/i,
    Stack: /\b(columns?|stack(s|ed)?)\s+(\w+\s+){0,2}on (a )?desktops?\b/i,
    WFull: /\bfull width\s+(\w+\s+){0,2}on (a )?desktops?\b/i,
  };
  const found = docs.flatMap(({ file, md }) => md.split('\n').flatMap((line, i) => {
    const prop = /\b(?:laptop|desktop)(Hide|Show|Stack|WFull)\b/.exec(line);
    return prop && wrong[prop[1]].test(line) ? [`${file}:${i + 1}: ${line.trim()}`] : [];
  }));
  assert.deepEqual(found, []);
});

// ---- what must not change -----------------------------------------------------------------------

test('Tailwind\'s 1280px variant is still desktop: there is no laptop: variant', () => {
  const files = [...filesIn('app', /\.(tsx?|css|md)$/), ...filesIn('lib', /\.tsx?$/)];
  const found = files.flatMap((file) => read(file).split('\n').flatMap((line, i) => (/(?<![\w-])(max-)?laptop:[a-z[-]/.test(line) ? [`${file}:${i + 1}`] : [])));
  assert.deepEqual(found, []);
  assert.doesNotMatch(files.map(read).join('\n'), /role=["']radioGroup["']/, 'the ARIA role is radiogroup');
});

test('a component renders the same markup under the old and the new name, so a rename changes no page', () => {
  const ui = VaneUI as unknown as Record<string, ElementType>;
  const render = (name: string, props: object, children?: unknown) => renderToStaticMarkup(createElement(ui[name], props, children as string));
  const button = createElement(VaneUI.Button, null, 'Open');
  const samples: Record<string, [component: string, value: unknown, children?: unknown]> = {
    tag: ['Card', 'section', 'x'], startSection: ['Input', '$'], endSection: ['Input', 'kg'], popup: ['PopupTrigger', 'x', button],
    radiogroup: ['Field', true, createElement(VaneUI.Radio, { value: 'a' })],
  };
  for (const [old, now] of Object.entries(RENAMED)) {
    const [component, value, children] = samples[old] ?? ['Row', true, 'x'];
    const markup = render(component, { [now]: value }, children);
    assert.equal(markup, render(component, { [old]: value }, children), `${old} and ${now} on ${component}`);
    if (old !== 'popup') assert.notEqual(markup, render(component, {}, children), `${now} does nothing on ${component}`);
  }
});
