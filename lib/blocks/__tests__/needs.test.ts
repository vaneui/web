// What a copied block needs in a new app: the "use client" line, its packages, stylesheets and Tailwind classes.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'fs';
import { basename, join, resolve } from 'path';
import ts from 'typescript';
import { blockNeeds } from '../needs';
import { BLOCKS } from '../../../app/blocks/blocks';
import { classNames, packageOf, PREBUILT, tailwindUtilities } from './stylesheets';

const ROOT = resolve(__dirname, '../../..');
const GENERATED = join(ROOT, 'app/blocks/.generated');

const file = (body: string, imports = 'import { Button, Card, Col, Menu, MenuItem, PopupTrigger, Row, Text, Tooltip } from "@vaneui/ui";') =>
  `${imports}\n\n${body}\n`;
const component = (jsx: string, before = '') => file(`${before}\nexport function Block() {\n  return (\n    ${jsx}\n  );\n}`);

/* ---------- "use client" ---------- */

const CLIENT: [what: string, code: string][] = [
  ['an inline event handler', component('<Button onClick={() => alert(1)}>Go</Button>')],
  ['a handler written as a function expression', component('<Button onClick={function () { alert(1); }}>Go</Button>')],
  ['a handler of a plain element', component('<form onSubmit={event => event.preventDefault()} />')],
  ['a handler named above', component('<Button onClick={save}>Go</Button>', 'function save() {}')],
  ['a handler in a const', component('<Button onClick={save}>Go</Button>', 'const save = () => {};')],
  ['a handler that a call returns', component('<Button onClick={go("/a")}>Go</Button>', 'const go = (to: string) => () => location.assign(to);')],
  ['a handler taken from a prop', file('export function Block({ onClose }: { onClose?: () => void }) {\n  return <Button onClick={onClose}>Close</Button>;\n}')],
  ['a handler behind a condition', component('<Button onClick={true ? () => alert(1) : undefined}>Go</Button>')],
  ['a handler in a part, not in the block', file('function Part() {\n  return <Button onClick={() => alert(1)}>Go</Button>;\n}\n\nexport function Block() {\n  return <Card><Part /></Card>;\n}')],
  ['a handler on an element held in data', component('<Card>{actions}</Card>', 'const actions = [<Button key="a" onClick={() => alert(1)}>Go</Button>];')],
  ['a callback ref', component('<input ref={el => el?.focus()} />')],
  ['a formatter', file('export function Block() {\n  return <BarChart data={[]} x="month" format={v => `$${v}`} />;\n}', 'import { BarChart } from "@vaneui/charts";')],
  ['a formatter named above', file('const money = (v: number) => `$${v}`;\n\nexport function Block() {\n  return <BarChart data={[]} x="month" format={money} />;\n}', 'import { BarChart } from "@vaneui/charts";')],
  ['a formatter inside an object prop', file('export function Block() {\n  return <LineChart data={[]} x="month" series={[{ key: "a", format: v => `$${v}` }]} />;\n}', 'import { LineChart } from "@vaneui/charts";')],
  ['a formatter inside a const that is passed on', file('const SERIES = [{ key: "a", format: (v: number) => `$${v}` }];\n\nexport function Block() {\n  return <LineChart data={[]} x="month" series={SERIES} />;\n}', 'import { LineChart } from "@vaneui/charts";')],
  ['a render function', component('<Rows render={row => <Text>{row}</Text>} />', 'const Rows = (props: { render: (row: string) => unknown }) => <Col>{props.render("a") as string}</Col>;')],
  ['a render function as the child', component('<Rows>{row => <Text>{row}</Text>}</Rows>', 'const Rows = (props: { children: (row: string) => unknown }) => <Col>{props.children("a") as string}</Col>;')],
  ['a hook', file('import { useState } from "react";\n\nexport function Block() {\n  const [open] = useState(false);\n  return <Text>{String(open)}</Text>;\n}')],
  ['a hook called through React', file('import * as React from "react";\n\nexport function Block() {\n  const id = React.useId();\n  return <Text id={id}>a</Text>;\n}')],
  ['a hook with a type argument', file('import { useRef } from "react";\n\nexport function Block() {\n  const box = useRef<HTMLDivElement>(null);\n  return <div ref={box} />;\n}')],
  ['a hook of its own', file('import { useTheme } from "@vaneui/ui";\n\nexport function Block() {\n  const theme = useTheme();\n  return <Text>{String(!!theme)}</Text>;\n}')],
  ['a Tooltip', component('<Tooltip content="Copy"><Button>Go</Button></Tooltip>')],
  ['a Menu', component('<Menu trigger={<Button>Actions</Button>}><MenuItem>Edit</MenuItem></Menu>')],
  ['a PopupTrigger', component('<PopupTrigger content={<Text>Hi</Text>}><Button>Go</Button></PopupTrigger>')],
  ['a Menu under another name', file('export function Block() {\n  return <Dropdown trigger={<Button>Actions</Button>} />;\n}', 'import { Button, Menu as Dropdown } from "@vaneui/ui";')],
  ['a Tooltip from its own path', file('export function Block() {\n  return <Tooltip content="Copy"><b>Go</b></Tooltip>;\n}', 'import { Tooltip } from "@vaneui/ui/tooltip";')],
];

const SERVER: [what: string, code: string][] = [
  ['text and boolean props', component('<Card primary><Text sm>Hello</Text><Button filled href="/a">Go</Button></Card>')],
  ['a handler in a string', component('<Text title="onClick={() => alert(1)}">Hi</Text>')],
  ['a handler in a code sample', component('<Text>{code}</Text>', 'const code = `<Button onClick={() => useState(1)}>Go</Button>`;')],
  ['a handler in a comment', component('<Text>Hi</Text>', '// <Button onClick={() => useState(1)}> opens the <Menu>\n/* onClick={go} */')],
  ['a handler and a hook in JSX text', component('<Text>Pass onClick= or call useState( in a client file</Text>')],
  ['a list drawn with map', component('<Col>{[1, 2].map(n => <Text key={n}>{n}</Text>)}</Col>')],
  ['data worked out with a callback', component('<Row title={[1, 2].map(n => n + 1).filter(n => n > 1).join()} />')],
  ['a formatter that is only called', component('<Text title={money(3)}>{money(4)}</Text>', 'const money = (n: number) => `$${n}`;')],
  ['a handler only in a type', file('interface Props { onClose?: () => void; useIt: boolean }\n\nexport function Block(_props: Props) {\n  return <Text>Hi</Text>;\n}')],
  ['an on/off prop whose name starts with "on"', component('<Part on={true} once="a" />', 'const Part = (_: { on: boolean; once: string }) => <Text>Hi</Text>;')],
  ['words that start like a hook', component('<Text>{user("a")}{used()}</Text>', 'const user = (a: string) => a;\nconst used = () => "b";')],
  ['an icon handed to a part of the file', file('const Mark = ({ icon: Icon }: { icon: LucideIcon }) => <Icon size={16} />;\n\nexport function Block() {\n  return <Mark icon={Bell} />;\n}', 'import { Bell, type LucideIcon } from "lucide-react";')],
  ['an icon whose name is Menu', file('export function Block() {\n  return <Menu size={16} />;\n}', 'import { Menu } from "lucide-react";')],
  ['a part of the file named Tooltip', file('const Tooltip = () => <Text>Tip</Text>;\n\nexport function Block() {\n  return <Tooltip />;\n}', 'import { Text } from "@vaneui/ui";')],
  ['a Modal and a Field, whose own code is client code', file('export function Block() {\n  return <Modal open><Field label="Name" /></Modal>;\n}', 'import { Field, Modal } from "@vaneui/ui";')],
];

for (const [what, code] of CLIENT) {
  test(`"use client" is needed: ${what}`, () => {
    assert.equal(blockNeeds(code, PREBUILT).useClient, true, code);
    assert.equal(blockNeeds(`"use client";\n\n${code}`, PREBUILT).useClient, true, 'the line itself changes nothing');
  });
}
for (const [what, code] of SERVER) {
  test(`"use client" is not needed: ${what}`, () => {
    assert.equal(blockNeeds(code, PREBUILT).useClient, false, code);
    assert.equal(blockNeeds(`"use client";\n\n${code}`, PREBUILT).useClient, false, 'the line itself changes nothing');
  });
}

/* ---------- packages and stylesheets ---------- */

test('the packages are those the file imports from, once each, VaneUI first, without what a Next.js app has', () => {
  const packages = (imports: string) => blockNeeds(`${imports}\n\nexport const Block = () => null;\n`, PREBUILT).packages;
  assert.deepEqual(packages('import { Card } from "@vaneui/ui";'), ['@vaneui/ui']);
  assert.deepEqual(packages(`import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import Link from "next/link";
import { Bell } from "lucide-react";
import { Md } from "@vaneui/md";
import { Card } from "@vaneui/ui";
import { Button } from "@vaneui/ui/button";
import { BarChart } from "@vaneui/charts";`), ['@vaneui/ui', '@vaneui/charts', '@vaneui/md', 'lucide-react']);
  // A package this site has never used, its path left out, and a type that the type check needs too
  assert.deepEqual(packages('import { Card } from "@vaneui/ui";\nimport { format } from "date-fns/format";\nimport type { A } from "@scope/types/a";'),
    ['@vaneui/ui', '@scope/types', 'date-fns']);
  assert.deepEqual(packages('import { Card } from "@vaneui/ui";\nconst text = `import { x } from "zod";`;\n// import { y } from "clsx";'), ['@vaneui/ui']);
});

test('the stylesheets are those of the charts and of Markdown, by the names their packages export', () => {
  const styles = (imports: string) => blockNeeds(`${imports}\n\nexport const Block = () => null;\n`, PREBUILT).styles;
  assert.deepEqual(styles('import { Card } from "@vaneui/ui";\nimport { Bell } from "lucide-react";'), []);
  assert.deepEqual(styles('import { BarChart } from "@vaneui/charts";'), ['@vaneui/charts/css']);
  assert.deepEqual(styles('import { Md } from "@vaneui/md";\nimport { BarChart } from "@vaneui/charts/bar-chart";'), ['@vaneui/charts/css', '@vaneui/md/styles']);
  for (const name of ['@vaneui/charts/css', '@vaneui/md/styles']) assert.match(require.resolve(name), /\.css$/, name);
});

/* ---------- Tailwind ---------- */

/** Escapes as Tailwind writes them: `.w-16` is there, `.w-160` and `.flex` are look-alikes of what is not */
const SHEET = `/* .w-8 { } */
.w-16{width:4rem}.w-160{width:40rem}.py-2\\.5{padding-block:.625rem}.hover\\:underline:hover{text-decoration:underline}
@media (max-width:48rem){.max-mobile\\:flex-col{flex-direction:column}.max-mobile\\:hidden{display:none}}
.w-\\[calc\\(100\\%-2rem\\)\\]{width:calc(100% - 2rem)}.\\32 xl\\:flex{display:flex}.\\@container{container-type:inline-size}
.a .w-24,.b>.w-28:not(.w-32){width:1px;content:".w-40"}`;

const missing = (jsx: string, before = '') => [...blockNeeds(component(jsx, before), SHEET).tailwind].sort();

test('a class the stylesheet has a rule for is not reported, however its selector is written', () => {
  for (const name of ['w-16', 'py-2.5', 'hover:underline', 'max-mobile:flex-col', 'max-mobile:hidden', 'w-[calc(100%-2rem)]', '2xl:flex', '@container', 'w-24', 'w-28']) {
    assert.deepEqual(missing(`<Row className="${name}" />`), [], name);
  }
});

test('a class the stylesheet has no rule for is reported, also when a longer, plain or commented one is there', () => {
  // A variant is a class of its own: `hidden` and `w-16` are not `max-mobile:hidden` and `max-mobile:w-16`
  for (const name of ['w-1', 'w-8', 'w-40', 'py-2', 'hidden', 'flex-col', 'underline', 'max-mobile:w-16', 'focus:underline', '-mt-12', 'w-[34%]', 'min-w-[min(20rem,100%)]', 'has-checked:outline-(--seed-accent)', '@max-[20rem]:basis-full']) {
    assert.deepEqual(missing(`<Row className="${name}" />`), [name], name);
  }
});

test('a class is found in every form `className` is written in, and once', () => {
  const both = ['w-8', 'z-10'];
  for (const [what, jsx, before] of [
    ['a string', '<Row className="w-16 w-8  z-10 w-8" />'],
    ['a string in braces', "<Row className={'w-8 z-10'} />"],
    ['a template', '<Row className={`w-8 w-16 z-10`} />'],
    ['a template with values', '<Row className={`w-8 ${true ? "z-10" : ""} w-16`} />'],
    ['a condition', '<Row className={true ? "w-8" : "z-10"} />'],
    ['&&, || and ??', '<Row className={(true && "w-8") || undefined ?? "z-10"} />'],
    ['a sum', '<Row className={"w-8 " + "z-10"} />'],
    ['a joined list', '<Row className={["w-8", true && "z-10"].filter(Boolean).join(" ")} />'],
    ['a helper that joins', '<Row className={join("w-8", "z-10")} />', 'const join = (...names: string[]) => names.join(" ");'],
    ['a constant', '<Row className={BOX} />', 'const BOX = "w-8 z-10";'],
    ['a constant built from another', '<Row className={BOX} />', 'const WIDTH = "w-8";\nconst BOX = `${WIDTH} z-10`;'],
    ['an entry of a constant', '<Row className={BOX.wide} />', 'const BOX = { wide: "w-8 z-10" };'],
    ['an entry picked by a key', '<Row className={BOX[kind]} />', 'const kind = "a" as "a" | "b";\nconst BOX = { a: "w-8", b: "z-10" };'],
    ['data drawn with map', '<Col>{CELLS.map(cell => <Row key={cell.id} className={cell.box} />)}</Col>', 'const CELLS = [{ id: 1, box: "w-8" }, { id: 2, box: "z-10" }];'],
    ['two elements', '<Row className="w-8"><Col className="z-10" /></Row>'],
    ['a part that hands its class on', '<Part className="w-8" />', 'const Part = ({ className }: { className?: string }) => <Row className={`z-10 ${className}`} />;'],
  ] as [string, string, string?][]) {
    assert.deepEqual(missing(jsx, before), both, what);
  }
});

test('only Tailwind classes of a `className` count', () => {
  assert.deepEqual(missing('<Text title="w-8 hidden">z-10 is a class, flex and hidden are too</Text>', 'const note = "w-8";\n// className="w-8"\nconst code = `<Row className="w-8" />`;'), []);
  assert.deepEqual(missing('<Row title="w-8" className={undefined} />'), []);
  // The markers for `group-hover:` and `peer-checked:` have no rule of their own in any Tailwind build
  assert.deepEqual(missing('<Row className="group peer group/row peer/box w-8" />'), ['w-8']);
});

test('the stylesheet given decides, so a release that adds a class takes the note away', () => {
  const code = component('<Row className="w-8" />');
  assert.deepEqual(blockNeeds(code, SHEET).tailwind, ['w-8']);
  assert.deepEqual(blockNeeds(code, `${SHEET}.w-8{width:2rem}`).tailwind, []);
});

/* ---------- every block ---------- */

const paths = readdirSync(GENERATED).map(name => join(GENERATED, name));
const slugOf = (path: string) => basename(path, '.tsx');

/** The blocks the type checker finds a function prop, a hook or a broken trigger in; a component as a prop is none. */
function clientBlocks(): Set<string> {
  const { config } = ts.readConfigFile(join(ROOT, 'tsconfig.json'), ts.sys.readFile);
  const program = ts.createProgram(paths, { ...ts.parseJsonConfigFileContent(config, ts.sys, ROOT).options, incremental: false });
  const checker = program.getTypeChecker();
  const isFunction = (type: ts.Type): boolean => (type.isUnion() ? type.types.some(isFunction) : type.getCallSignatures().length > 0);
  const found = new Set<string>();
  for (const path of paths) {
    const source = program.getSourceFile(path)!;
    const visit = (node: ts.Node) => {
      const value = ts.isJsxAttribute(node) && node.initializer && ts.isJsxExpression(node.initializer) ? node.initializer.expression : undefined;
      if (value && isFunction(checker.getTypeAtLocation(value)) && !/^[A-Z]\w*$/.test(value.getText())) found.add(slugOf(path));
      if (ts.isCallExpression(node) && /^(React\.)?use[A-Z]/.test(node.expression.getText())) found.add(slugOf(path));
      if (ts.isJsxOpeningLikeElement(node) && /^(Tooltip|Menu|PopupTrigger)$/.test(node.tagName.getText())) found.add(slugOf(path));
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return found;
}

test('every block: the file starts with "use client" when it needs it, and only then', () => {
  assert.deepEqual(paths.map(slugOf).sort(), BLOCKS.map(block => block.slug).sort());
  const client = clientBlocks();
  assert.ok(client.size > 0 && client.size < paths.length, `${client.size} of ${paths.length} blocks need it`);
  const wrong: string[] = [];
  for (const path of paths) {
    const code = readFileSync(path, 'utf8');
    const needed = client.has(slugOf(path));
    const lines = code.split('\n').flatMap((line, i) => (/^\s*["']use client["'];?\s*$/.test(line) ? [i] : []));
    if (blockNeeds(code, PREBUILT).useClient !== needed) wrong.push(`${slugOf(path)}: blockNeeds says ${!needed}`);
    if (needed ? !code.startsWith('"use client";\n') || lines.length !== 1 : lines.length > 0) {
      wrong.push(`${slugOf(path)}: ${needed ? `"use client" on ${lines.length ? `line ${lines.map(i => i + 1).join()}` : 'no line'}, not only the first` : 'has the line and does not need it'}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('every block: the packages are its imports, and each stylesheet belongs to one of them', () => {
  for (const path of paths) {
    const code = readFileSync(path, 'utf8');
    const imported = new Set([...code.matchAll(/^(?:import|\}).* from "([^"]+)";$/gm)].map(([, from]) => packageOf(from)));
    for (const given of ['react', 'react-dom', 'next']) imported.delete(given);
    const { packages, styles } = blockNeeds(code, PREBUILT);
    assert.deepEqual([...packages].sort(), [...imported].sort(), slugOf(path));
    assert.equal(packages[0], '@vaneui/ui', slugOf(path));
    assert.deepEqual(styles, [
      ...(imported.has('@vaneui/charts') ? ['@vaneui/charts/css'] : []), ...(imported.has('@vaneui/md') ? ['@vaneui/md/styles'] : []),
    ], slugOf(path));
  }
});

test('every block: the Tailwind classes are those the installed prebuilt stylesheet lacks and Tailwind writes', async () => {
  const classesIn = (code: string) => [...code.matchAll(/className=(?:"([^"]*)"|\{([^}]*)\})/g)]
    .flatMap(([, text, expression]) => (text ?? [...expression.matchAll(/["'`]([^"'`]*)["'`]/g)].map(m => m[1]).join(' ')).split(/\s+/).filter(Boolean));
  const codes = new Map(paths.map(path => [slugOf(path), readFileSync(path, 'utf8')]));
  const utilities = await tailwindUtilities([...new Set([...codes.values()].flatMap(classesIn))]);
  const prebuilt = classNames(PREBUILT);
  let needing = 0;
  for (const [slug, code] of codes) {
    const expected = [...new Set(classesIn(code))].filter(name => utilities.has(name) && !prebuilt.has(name)).sort();
    if (expected.length) needing++;
    assert.deepEqual([...blockNeeds(code, PREBUILT).tailwind].sort(), expected, slug);
  }
  assert.ok(needing > 0 && needing < codes.size, `${needing} of ${codes.size} blocks need Tailwind`);
});
