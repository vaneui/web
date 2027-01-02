// The site is built with VaneUI props, like its blocks: a class is only for what no prop of the component covers.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'fs';
import { dirname, join, relative, resolve, sep } from 'path';
import ts from 'typescript';
import { currentName, parse } from './lucideIcons';
import { atBreakpoints, columnsProp, maxWidthProp, propClasses } from './propClasses';

const APP = resolve(__dirname, '../../app');

/** Classes that stay on one element although a prop covers them, each with its reason */
const STAYS: Record<string, string> = {
  'components/CodeBlock.tsx <span> bg-green-400/20': 'the lines an editor changed, marked inside the highlighter\'s own markup',
  'components/CodeBlock.tsx <span> dark:bg-green-500/30': 'the lines an editor changed, marked inside the highlighter\'s own markup',
};

/** The site's own components that hand `className` to a box of their own and take no VaneUI props */
const OWN_BOXES: Record<string, string> = {
  Reveal: 'fades a plain box in as it scrolls into view',
};

/** Elements VaneUI has no component for: pictures, frames, native controls and the highlighter's markup */
const NO_COMPONENT = new Set(['iframe', 'svg', 'path', 'circle', 'g', 'img', 'input', 'br', 'pre', 'code', 'body', 'html']);

/** The component a plain element would be; any other element is a box, a `Col` */
const COMPONENT_OF: Record<string, string> = {
  table: 'Table', thead: 'Thead', tbody: 'Tbody', tfoot: 'Tfoot', tr: 'Tr', th: 'Th', td: 'Td', caption: 'Caption',
  ...Object.fromEntries(['span', 'p', 'strong', 'em', 'small', 'summary', 'label', 'figcaption', 'li'].map(tag => [tag, 'Text'])),
  ...Object.fromEntries(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map(tag => [tag, 'Title'])),
};

/** The steps of a box's padding, as in `py-6`, from the stylesheet the site installs */
const PADDING_STEPS = [...readFileSync(resolve(APP, '../node_modules/@vaneui/ui/dist/vars.css'), 'utf8')
  .matchAll(/\[data-vane-type="?layout"?\]\[data-size="?\w+"?\]\{[^}]*--py-unit:([\d.]+)/g)].map(match => Number(match[1]));

const files = (readdirSync(APP, { recursive: true }) as string[])
  .map(file => file.split(sep).join('/'))
  .filter(file => file.endsWith('.tsx') && !file.includes('.generated/') && !file.startsWith('blocks/library/'))
  .sort();

const sources = new Map<string, ts.SourceFile>();
function sourceOf(file: string): ts.SourceFile {
  if (!sources.has(file)) sources.set(file, parse(file, readFileSync(join(APP, file), 'utf8')));
  return sources.get(file)!;
}

/** Where a name of a file is imported from */
function importOf(file: string, name: string): { from: string; name: string } | undefined {
  for (const node of sourceOf(file).statements) {
    if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier)) continue;
    const from = node.moduleSpecifier.text;
    const bindings = node.importClause?.namedBindings;
    if (node.importClause?.name?.text === name) return { from, name: 'default' };
    const named = bindings && ts.isNamedImports(bindings) ? bindings.elements.find(el => el.name.text === name) : undefined;
    if (named) return { from, name: (named.propertyName ?? named.name).text };
  }
  return undefined;
}

function find<T>(root: ts.Node, read: (node: ts.Node) => T | undefined): T[] {
  const found: T[] = [];
  const visit = (node: ts.Node) => {
    const value = read(node);
    if (value !== undefined) found.push(value);
    ts.forEachChild(node, visit);
  };
  visit(root);
  return found;
}

/** The value of a `const` of a file, or of the file it is imported from */
function constant(file: string, name: string): { file: string; value: ts.Expression } | undefined {
  const [value] = find(sourceOf(file), node =>
    ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === name ? node.initializer : undefined);
  if (value) return { file, value };
  const imported = importOf(file, name);
  if (!imported?.from.startsWith('.')) return undefined;
  const from = relative(APP, resolve(APP, dirname(file), imported.from)).split(sep).join('/');
  const target = [`${from}.tsx`, `${from}/index.tsx`].find(path => files.includes(path));
  return target ? constant(target, imported.name) : undefined;
}

/** The classes an expression can give; what cannot be read, such as `theme.cssVars`, comes back as its code in braces */
function classesIn(file: string, node: ts.Expression): string[] {
  if (ts.isStringLiteralLike(node)) return node.text.split(/\s+/).filter(Boolean);
  if (ts.isParenthesizedExpression(node)) return classesIn(file, node.expression);
  if (ts.isConditionalExpression(node)) return [...classesIn(file, node.whenTrue), ...classesIn(file, node.whenFalse)];
  if (ts.isBinaryExpression(node)) {
    // The left of `&&` is only asked, the left of `||` and `+` can be the class
    const sides = node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ? [node.right] : [node.left, node.right];
    return sides.flatMap(side => classesIn(file, side));
  }
  if (ts.isTemplateExpression(node)) {
    // `lp-x--${side}` is one class whatever its end; a value between spaces is a class by itself
    const found: string[] = [];
    let text = node.head.text;
    for (const { expression, literal } of node.templateSpans) {
      const alone = !/\S$/.test(text) && !/^\S/.test(literal.text);
      if (alone) found.push(...classesIn(file, expression));
      text += (alone ? '' : '*') + literal.text;
    }
    return [...found, ...text.split(/\s+/).filter(Boolean)];
  }
  if (ts.isIdentifier(node)) {
    const known = constant(file, node.text);
    if (known) return classesIn(known.file, known.value);
    // What a caller hands on is judged where the caller writes it
    if (node.text === 'undefined' || /class(name)?$/i.test(node.text)) return [];
  }
  if (ts.isPropertyAccessExpression(node)) {
    // `layout.cell`: whatever the data of this file gives the `cell` of an entry
    const values = find(sourceOf(file), assigned => ts.isPropertyAssignment(assigned) && assigned.name.getText() === node.name.text ? assigned.initializer : undefined);
    if (values.length && values.every(ts.isStringLiteralLike)) return values.flatMap(value => classesIn(file, value));
  }
  return [`{${node.getText()}}`];
}

const NUMBER = '(\\d+(?:\\.\\d+)?)';
const COLOR = new RegExp(`^(bg|text|border|border-[tblrxyse])-(${[
  'gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose',
  'white|black|primary|accent|secondary|tertiary|success|danger|warning|info',
].join('|')})(-\\d+)?(\\/\\d+)?$`);
const isPadding = (name: string) => /^(?:[\w-]+:)*p[xytrblse]?-/.test(name);

/** The prop that covers a class of a component, or undefined; `all` are the classes of the same element */
function propFor(component: string, written: string, all: string[]): string | undefined {
  const known = propClasses(component);
  if (!known) return undefined;
  const name = atBreakpoints(written.replace(/^!|!$/g, '').replace(/\[100%\]$/, 'full'));
  const exact = known.classes.get(name) ?? (known.categories.has('maxW') ? maxWidthProp(name) : undefined) ?? columnsProp(name);
  if (exact) return exact;
  if (name === 'size-full' && known.classes.has('h-full')) return 'wFull hFull';
  if (name === 'min-h-screen' && known.categories.has('minH')) return 'minHDvh';
  if (known.categories.has('appearance') && COLOR.test(name.replace(/^dark:/, ''))) return 'an appearance prop';
  if (known.sizesText && /^text-(xs|sm|base|lg|\d*xl)$/.test(name)) return 'a size prop';
  if (known.categories.has('shape') && /^rounded(-(xs|sm|md|lg|\d?xl))?$/.test(name)) return 'a shape prop';
  if (component === 'Icon' && new RegExp(`^(size|w|h)-${NUMBER}$`).test(name)) return 'the size of an Icon, or of the Button or Link around it';
  if (component === 'Icon' && /^opacity-\d+$/.test(name)) return 'secondary on an Icon';

  const [, utility, value] = new RegExp(`^(p|px|py|m|mx|my|mt|mb|gap)-${NUMBER}$`).exec(name) ?? [];
  if (!utility) return undefined;
  // Text has no padding props: the box around it has
  const isText = known.sizesText && !known.categories.has('padding');
  const box = isText ? propClasses('Col')! : known;
  const prop = (isText && isPadding(name) ? box : known).scales.get(utility);
  // A control's padding belongs to its size, and only a box takes a margin
  if (!prop || !box.scales.has('mt')) return undefined;
  if (!isPadding(name)) return `${prop} and a size`;
  // Checked for both sides of an axis: two values (`px-4 py-2`), one side or a value per width are the site's own
  const alone = all.filter(isPadding).length === 1 || (utility === 'p' && all.filter(isPadding).every(other => /(^|:)p-/.test(other)));
  if (!alone || Number(value) < Math.min(...PADDING_STEPS)) return undefined;
  return utility === 'p' || PADDING_STEPS.includes(Number(value)) ? `${prop} and a size${isText ? ' on the box around it' : ''}` : undefined;
}

/** Nothing but empty elements inside: a swatch, a dot or a line, which its classes draw */
const isDrawing = (element: ts.JsxOpeningLikeElement): boolean => ts.isJsxSelfClosingElement(element)
  || (element.parent as ts.JsxElement).children.every(child => (ts.isJsxText(child) ? !child.text.trim() : ts.isJsxSelfClosingElement(child) && /^[a-z]/.test(child.tagName.getText())));

/** The component whose props an element could take; undefined when VaneUI has none for it */
function judgedAs(file: string, element: ts.JsxOpeningLikeElement): string | undefined {
  const tag = element.tagName.getText();
  if (/^[a-z]/.test(tag)) return NO_COMPONENT.has(tag) || isDrawing(element) ? undefined : COMPONENT_OF[tag] ?? 'Col';
  if (OWN_BOXES[tag]) return undefined;
  const imported = importOf(file, tag);
  if (imported?.from.startsWith('@vaneui/ui')) return imported.name;
  // The site's drawn marks (`GitHubMark`) stand where an icon does
  if (imported?.from === 'lucide-react' ? currentName(imported.name) : /Mark$/.test(tag)) return 'Icon';
  if (imported?.from === 'next/link') return 'Link';
  return !imported || imported.from.startsWith('.') ? 'Col' : undefined;
}

interface Styled { file: string; line: number; tag: string; component?: string; classes: string[] }

/** Every element of a file with a `className` */
const styledIn = (file: string): Styled[] => find(sourceOf(file), node => {
  if (!ts.isJsxAttribute(node) || node.name.getText() !== 'className' || !node.initializer) return undefined;
  const element = node.parent.parent as ts.JsxOpeningLikeElement;
  const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
  return {
    file, tag: element.tagName.getText(), component: judgedAs(file, element),
    line: sourceOf(file).getLineAndCharacterOfPosition(element.getStart()).line + 1,
    classes: value ? [...new Set(classesIn(file, value as ts.Expression))] : [],
  };
});

/** Every class of a file that a prop covers, with the prop */
const coveredIn = (file: string) => styledIn(file).flatMap(({ component, classes, ...place }) => (component ? classes : []).flatMap(name => {
  const use = name.startsWith('{') ? 'a class written where this test can read it' : propFor(component!, name, classes);
  return use ? [{ ...place, name, use }] : [];
}));

test('a class on the site is for what no VaneUI prop covers', () => {
  const used = new Set<string>();
  const unexpected = files.flatMap(coveredIn).filter(({ file, tag, name }) => {
    const key = `${file} <${tag}> ${name}`;
    if (STAYS[key]) used.add(key);
    return !STAYS[key];
  }).map(({ file, line, tag, name, use }) => `app/${file}:${line} <${tag}> ${name}: use ${use}`);
  assert.deepEqual([...new Set(unexpected)], [], 'use the VaneUI prop or component, or add the class to STAYS with its reason');
  assert.deepEqual(Object.keys(STAYS).filter(key => !used.has(key)), [], 'no element has these classes any more');
  const tags = new Set(files.flatMap(styledIn).map(({ tag }) => tag));
  assert.deepEqual(Object.keys(OWN_BOXES).filter(name => !tags.has(name)), [], 'no page gives these components a class any more');
});

test('a padding with a value for each width is written once, in a component of its own', () => {
  const places = new Map<string, string[]>();
  for (const { file, line, tag, classes } of files.flatMap(styledIn)) {
    const sides = classes.filter(name => /^(?:[\w-]+:)*p[xse]-/.test(name));
    if (sides.length < 2 || !sides.some(name => name.includes(':'))) continue;
    const key = sides.sort().join(' ');
    places.set(key, [...places.get(key) ?? [], `app/${file}:${line} <${tag}>`]);
  }
  assert.deepEqual([...places].filter(([, at]) => at.length > 1), [], 'the same padding twice is one component');
});

/** The classes a prop covers in a file with this JSX, as if it stood in app/landing */
function reported(jsx: string): string[] {
  const file = 'landing/sample.tsx';
  sources.set(file, parse(file, `import { Card, Col, Container, Grid2, Grid4, Icon, Img, NavLink, Row, Stack, Td, Text } from '@vaneui/ui';
    import { ArrowLeft } from 'lucide-react';
    import { FRAME, GitHubMark } from './frame';
    const classes = 'sr-only lp-note';
    const DATA = { a: { cell: 'w-full' }, b: { cell: 'col-span-2' } };
    export const Sample = ({ on, className, theme, cell }) => (${jsx});`));
  const names = coveredIn(file).map(({ name }) => name);
  sources.delete(file);
  return names;
}

test('a class a prop covers is found however it is written', () => {
  const covered = [
    '<Row className="w-full"/>', '<Row className="!w-full"/>', '<Row className="w-[100%]"/>', '<Col className="size-full"/>', '<Row className="max-mobile:hidden"/>',
    '<Row className="max-md:hidden"/>', '<Col className={on ? "w-full" : undefined}/>', '<Col className={`w-full ${className}`}/>', '<Col className={on && "w-full"}/>',
    '<Col className={cell.cell}/>', '<Col className={theme.classes}/>', '<Col className={join("w-full")}/>', '<Col className="min-h-screen"/>',
    '<span className={classes}>1</span>', '<span className="font-semibold">1</span>', '<div className="relative">{on}</div>', '<div className="flex-1"><Text/></div>',
    '<Own className="overflow-hidden"/>', '<td className="text-right">1</td>', '<table className="w-full">{on}</table>', '<Td className="text-gray-700"/>',
    '<Card className="dark:border-gray-800"/>', '<Card className="rounded-lg"/>', '<Text className="text-sm"/>', '<Text className="mt-4"/>', '<details className="mt-4">{on}</details>',
    '<Row className="py-6"/>', '<Text className="py-6"/>', '<Row className="gap-3"/>', '<Stack className="p-10 max-mobile:p-4"/>',
    '<ArrowLeft className="size-4"/>', '<ArrowLeft className="opacity-50"/>', '<ArrowLeft className="text-success"/>', '<GitHubMark className="size-3.5"/>',
    '<Card className="max-w-md"/>', '<Img className="max-w-xs"/>', '<div className="max-w-xl">{on}</div>', '<Text className="max-w-prose"/>', '<Text className="max-w-[65ch]"/>',
    '<Grid4 className="max-tablet:grid-cols-3"/>', '<Grid4 className="max-mobile:grid-cols-1"/>', '<Grid4 className="max-lg:grid-cols-4"/>', '<Grid2 className="max-mobile:grid-cols-1"/>',
    '<Own className="max-tablet:grid-cols-1"/>',
  ];
  assert.deepEqual(covered.filter(jsx => reported(jsx).length === 0), []);
  const own = [
    '<Row className="w-10"/>', '<Text className="max-w-[46ch]"/>', '<Text className="max-w-[70ch]"/>', '<Row className="lp-site"/>', '<Row className={FRAME}/>', '<Row className={className}/>',
    '<Row className="top-0 z-40"/>', '<Row className="col-span-2 max-mobile:col-span-1"/>', '<Row className="pl-4"/>', '<Row className="px-4 py-2.5"/>',
    '<Stack className="py-10 max-mobile:py-8"/>', '<Row className="p-0.5"/>', '<Row className="-m-1.5"/>', '<NavLink className="px-3"/>',
    '<span className="size-2 rounded-full bg-green-500"/>', '<div className="absolute rounded border"><span className="block"/></div>', '<div className={`lp-x lp-x--${on}`}>1</div>',
    '<Col className="noscript:hidden print:hidden"/>', '<ArrowLeft className="lp-nudge mt-0.5"/>', '<iframe className="absolute w-full"/>', '<Col className="font-[monospace]"/>',
    '<Card className="max-w-2xl"/>', '<Card className="max-w-80"/>', '<Card className="max-mobile:max-w-sm"/>', '<Container className="max-w-xl"/>',
    '<Grid2 className="grid-cols-[1fr_2fr]"/>',
  ];
  assert.deepEqual(own.map(jsx => [jsx, reported(jsx)]).filter(([, names]) => names.length > 0), []);
});
