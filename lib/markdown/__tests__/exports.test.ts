import test from 'node:test';
import assert from 'node:assert/strict';
import { parse as parseYaml } from 'yaml';
import ts from 'typescript';
import { defaultRegistry } from '@vaneui/md/registry';

import { markdownToHtml, markdownToHtmlDocument, markdownToJsx, textStats } from '../exports';
import { SAMPLES } from '../../../app/tools/markdown-editor/samples';
import { oldNamesInCode, RENAMED } from '../../docs/__tests__/oldPropNames';
import { DEMO_PROPS, propsSnippet } from '../../playground/propsSnippet';

const SAMPLE = [
  '# Title',
  '',
  'Some **bold**, *em*, ~~gone~~ and `code` with a [link](https://vaneui.com "Home").',
  '',
  '## List',
  '',
  '- one',
  '- two',
  '',
  '3. three',
  '4. four',
  '',
  '> A quote',
  '',
  '---',
  '',
  '| A | B |',
  '|:--|--:|',
  '| 1 | 2 |',
  '',
  '```ts',
  'const a = `x ${y}`;',
  '```',
  '',
].join('\n');

test('markdownToJsx names the components Md renders with', () => {
  const jsx = markdownToJsx(SAMPLE);
  assert.match(jsx, /^import \{ Card, Code, Col, Divider, Link, List, ListItem, Table, Tbody, Td, Text, Th, Thead, Title, Tr \} from '@vaneui\/ui';/);
  assert.ok(jsx.includes('<Title xl as="h1">Title</Title>'));
  assert.ok(jsx.includes('<Title lg as="h2">List</Title>'));
  assert.ok(jsx.includes('<Text as="strong" fontBold>bold</Text>'));
  assert.ok(jsx.includes('<Text as="em" italic>em</Text>'));
  assert.ok(jsx.includes('<Text as="s" lineThrough>gone</Text>'));
  assert.ok(jsx.includes('<Code secondary>code</Code>'));
  assert.ok(jsx.includes('<Link href="https://vaneui.com" title="Home">link</Link>'));
  assert.ok(jsx.includes('<List listDisc>'));
  assert.ok(jsx.includes('<List listDecimal start={3}>'));
  assert.ok(jsx.includes('<ListItem>one</ListItem>'));
  assert.ok(jsx.includes('<Card secondary borderL>'));
  assert.ok(jsx.includes('<Divider/>'));
  assert.ok(jsx.includes('<Td textRight>2</Td>'));
  // Backticks and ${ stay literal inside the template string
  assert.ok(jsx.includes('{`const a = \\`x \\${y}\\`;`}'));
});

test('every heading level exports the element it renders as `as`', () => {
  const jsx = markdownToJsx('# 1\n\n## 2\n\n### 3\n\n#### 4\n\n##### 5\n\n###### 6\n');
  assert.deepEqual(jsx.match(/<Title.*<\/Title>/g), [
    '<Title xl as="h1">1</Title>', '<Title lg as="h2">2</Title>', '<Title>3</Title>',
    '<Title sm as="h4">4</Title>', '<Title xs as="h5">5</Title>', '<Title xs as="h6">6</Title>',
  ]);
});

test('no export writes the old name of a prop: the Markdown editor\'s JSX and the playground\'s Button', () => {
  for (const [name, code] of [
    ['the sample above', markdownToJsx(SAMPLE)],
    ...SAMPLES.map((s) => [s.id, markdownToJsx(s.body, { parseYaml })]),
    ['the playground', propsSnippet(DEMO_PROPS)],
  ]) {
    assert.deepEqual(oldNamesInCode(code, { ambient: true }), [], `${name}:\n${code}`);
  }
});

test('markdownToJsx escapes JSX syntax in text', () => {
  const jsx = markdownToJsx('Use {braces} and <tags> & more.');
  assert.ok(jsx.includes('<Text>{"Use {braces} and <tags> & more."}</Text>'));
});

test('a vaneui fence exports as the components it describes', () => {
  const md = '```vaneui\nCard primary:\n  - Title xl: Welcome\n  - Button filled:\n      href: /start\n      text: Start\n      onClick: x\n```\n';
  const jsx = markdownToJsx(md, { parseYaml });
  assert.ok(jsx.includes('<Card primary>'));
  assert.ok(jsx.includes('<Title xl>Welcome</Title>'));
  assert.ok(jsx.includes('<Button filled href="/start">Start</Button>'));
  assert.ok(!jsx.includes('onClick'));
  // Without a parser it stays a code block
  assert.ok(markdownToJsx(md).includes('<pre><code>'));
});

/** The JSX lines a `vaneui` fence exports, without the indentation and the component around them */
function fenceJsx(...yaml: string[]): string[] {
  const lines = markdownToJsx(['```vaneui', ...yaml, '```', ''].join('\n'), { parseYaml }).split('\n').map(l => l.trim());
  return lines.slice(lines.indexOf('<Col>') + 1, lines.lastIndexOf('</Col>'));
}

/** `popup` is a name of PopupTrigger alone, which the preview does not draw */
const RENAMED_IN_FENCES = Object.entries(RENAMED).filter(([old]) => old !== 'popup');

test('a vaneui fence that uses the old name of a prop exports the new one, on nested components too', () => {
  for (const [old, now] of RENAMED_IN_FENCES) {
    assert.deepEqual(
      fenceJsx('Card:', `  ${old}: x`, '  children:', `    - Card ${old}: Text`),
      [`<Card ${now}="x">`, `<Card ${now}>Text</Card>`, '</Card>'],
      `${old}, write ${now}`,
    );
  }
});

test('a vaneui fence with both names of a prop exports it once, with the value of the new name', () => {
  for (const [old, now] of RENAMED_IN_FENCES) {
    const once = [`<Card ${now}="new"/>`];
    assert.deepEqual(fenceJsx('Card:', `  ${old}: old`, `  ${now}: new`), once, `${old}, then ${now}`);
    assert.deepEqual(fenceJsx('Card:', `  ${now}: new`, `  ${old}: old`), once, `${now}, then ${old}`);
  }
  // The new name wins when it turns the prop off, as in the library
  assert.deepEqual(fenceJsx('Row desktopHide:', '  laptopHide: false'), ['<Row laptopHide={false}/>']);
  // Every other prop is written as it was: `popup`, a name every object inherits
  assert.deepEqual(
    fenceJsx('Card primary:', '  popup: x', '  constructor: y', '  title: tag', '  href: /a'),
    ['<Card primary popup="x" constructor="y" title="tag" href="/a"/>'],
  );
});

test('markdownToHtml writes plain HTML, one block per line', () => {
  const html = markdownToHtml('# Hi\n\nText with <b>tags</b>.\n\n- a\n- b\n');
  assert.ok(html.startsWith('<h1>Hi</h1>\n'));
  assert.ok(html.includes('&lt;b&gt;'));
  assert.ok(html.includes('<ul>\n<li>a</li>\n<li>b</li>\n</ul>'));
  assert.ok(!html.includes('<article>'));
});

test('markdownToHtml keeps the blank lines of a code block, and folds those between blocks', () => {
  const code = 'const a = 1;\n\n\nconst b = 2;\n\nif (a < b) {\n\n  a();\n}';
  const md = `Before\n\n\n\n\`\`\`js\n${code}\n\`\`\`\n\nAfter\n\n- item\n\n  \`\`\`\n  one\n\n  two\n  \`\`\`\n\n\`\`\`\nlast\n\n\n\`\`\`\n`;
  const html = markdownToHtml(md);
  const blocks = [...html.matchAll(/<pre[^>]*>([^]*?)<\/pre>/g)].map(m => m[1].replace(/&lt;/g, '<').replace(/\n$/, ''));
  assert.deepEqual(blocks, [code, 'one\n\ntwo', 'last\n\n'], html);
  assert.doesNotMatch(html.replace(/<pre[^]*?<\/pre>/g, '<pre></pre>'), /\n{2,}/);
  assert.ok(markdownToHtmlDocument(md).includes(blocks[0].replace('<', '&lt;')), 'the downloaded page too');
});

test('textStats counts words without the frontmatter', () => {
  const s = textStats('---\ntitle: x\n---\nOne two three, it’s four.\n');
  assert.equal(s.words, 5);
  assert.equal(s.minutes, 1);
});

test('frontmatter variables resolve like they do in Md', () => {
  const md = '---\ntitle: Hello\n---\n# {% $markdoc.frontmatter.title %}\n\nBy {% $markdoc.frontmatter.missing %}.\n';
  const jsx = markdownToJsx(md, { parseYaml });
  assert.ok(jsx.includes('<Title xl as="h1">Hello</Title>'));
  assert.ok(jsx.includes('By {/* $markdoc.frontmatter.missing */}.'));
  assert.ok(markdownToHtml(md, { parseYaml }).startsWith('<h1>Hello</h1>'));
});

test('an include keeps the content after it, and a tag exports its content like the preview', () => {
  // GitBook-style include, never closed: the content after it used to be lost
  const include = markdownToJsx('# A\n\n{% include "x.md" %}\n\n# After include\n\ntext after\n');
  assert.ok(include.includes('{/* Markdoc tag "include" left out */}'));
  assert.ok(include.includes('<Title xl as="h1">After include</Title>'));
  assert.ok(include.includes('<Text>text after</Text>'));
  assert.ok(markdownToHtml('{% include "x.md" %}\n\n# After\n').includes('<h1>After</h1>'));

  // A tag left open inside a paragraph ends with it instead of swallowing the heading
  const open = markdownToJsx('para {% if true %} unclosed\n\n# After\n\nmore\n');
  assert.ok(open.includes('<Text>para  unclosed</Text>'), open);
  assert.ok(open.includes('<Title xl as="h1">After</Title>'));
  const html = markdownToHtml('para {% if true %} unclosed\n\n# After\n');
  assert.ok(!/<p>[^]*<p>/.test(html.split('\n')[0]), html);
  assert.ok(html.includes('<h1>After</h1>'));

  // Conditions pick a branch, other tags export their content
  const md = '---\nbeta: true\n---\n{% if $markdoc.frontmatter.beta %}\nBeta on\n{% else /%}\nBeta off\n{% /if %}\n\n'
    + 'Inline {% if false %}hidden{% else /%}shown{% /if %} and {% badge %}**kept**{% /badge %}.\n\n'
    + '{% callout %}\nInside a callout\n{% /callout %}\n';
  const jsx = markdownToJsx(md, { parseYaml });
  assert.ok(jsx.includes('<Text>Beta on</Text>'));
  assert.ok(!jsx.includes('Beta off'));
  assert.ok(jsx.includes('<Text>Inline shown and <Text as="strong" fontBold>kept</Text>.</Text>'), jsx);
  assert.ok(jsx.includes('<Text>Inside a callout</Text>'));
  assert.ok(!jsx.includes('left out'));
  assert.ok(markdownToHtml(md, { parseYaml }).includes('<p>Beta on</p>'));
});

test('a vaneui fence exports a child written as a map, and a number as text', () => {
  assert.deepEqual(fenceJsx('Card primary:', '  children:', '    Text: hi'), ['<Card primary>', '<Text>hi</Text>', '</Card>']);
  assert.deepEqual(fenceJsx('Text:', '  text: 1200'), ['<Text>1200</Text>']);
  assert.deepEqual(fenceJsx('Card:', '  - Badge: a', '  - Text:', '      children:', '        Code: b'),
    ['<Card>', '<Badge>a</Badge>', '<Text>', '<Code>b</Code>', '</Text>', '</Card>']);
});

test('a vaneui fence exports only the components the preview draws', () => {
  for (const name of ['Foo', 'Modal', 'Menu', 'Input']) {
    assert.ok(!Object.hasOwn(defaultRegistry, name), `${name} is in the registry of the preview`);
    assert.deepEqual(fenceJsx(`${name}: a`), [], name);
    assert.deepEqual(fenceJsx('Card:', `  - ${name}:`, '      children:', '        - Text: inside', '  - Text: hi'), ['<Card>', '<Text>hi</Text>', '</Card>'], name);
    const jsx = markdownToJsx(`\`\`\`vaneui\n${name}: a\n\`\`\`\n`, { parseYaml });
    assert.doesNotMatch(jsx, new RegExp(`\\b${name}\\b`), 'nor its import');
  }
  for (const name of Object.keys(defaultRegistry)) assert.equal(fenceJsx(`${name} sm: a`)[0], `<${name} sm>a</${name}>`);
});

test('whatever a vaneui fence holds, the export compiles and imports exactly what it renders', () => {
  const fences = [
    ['Card primary:', '  children:', '    Text: hi'], ['Text:', '  text: 1200'], ['Card:', '  children: 3'], ['Card:', '  children: true'],
    ['Card:', '  - Badge: a', '  - children:', '      a: 1'], ['Card:', '  - Badge: a', '  - - Text: b'], ['Card:', '  text:', '    a: 1'],
    ['Badge: [a, 1, true, null]'], ['Card:', '  - Badge: a', '  - Text: [', '      b'], ['just text'], ['12'], ['Foo: a'], ['Card:', '  children:', '    - Foo: a'],
  ];
  for (const yaml of fences) {
    const jsx = markdownToJsx(['Para', '', '```vaneui', ...yaml, '```', '', '- after'].join('\n'), { parseYaml });
    renderedProps(jsx);
    const imported = /^import \{ (.*) \} from '@vaneui\/ui';/.exec(jsx)?.[1].split(', ');
    const rendered = new Set([...jsx.matchAll(/<([A-Z]\w*)/g)].map(m => m[1]));
    assert.deepEqual(imported, [...rendered].sort(), jsx);
  }
});

/** Compiles exported JSX and returns the props of every element it renders */
function renderedProps(jsx: string): Record<string, unknown>[] {
  const out = ts.transpileModule(jsx, {
    fileName: 'Content.tsx',
    reportDiagnostics: true,
    compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  assert.deepEqual(out.diagnostics?.map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), [], jsx);
  const props: Record<string, unknown>[] = [];
  const React = { createElement: (_type: unknown, p: Record<string, unknown> | null) => { if (p) props.push(p); return null; } };
  const ui = new Proxy({}, { get: (_t, name) => name });
  const mod = { exports: {} as Record<string, () => unknown> };
  new Function('require', 'module', 'exports', 'React', out.outputText)((id: string) => (id === 'react' ? React : ui), mod, mod.exports, React);
  mod.exports.Content();
  return props;
}

test('attribute values with quotes, backslashes or entities export as valid JSX that reads back the same', () => {
  const values = ['a "quoted" word', 'He said "hi"', 'back\\slash', 'a &amp; b', 'plain alt'];
  for (const v of values) {
    // Escaped for a Markdown title, which reads backslash escapes and entities
    const alt = v.replace(/&/g, '&amp;').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    const props = renderedProps(markdownToJsx(`![${v.replace(/\\/g, '\\\\')}](pic.png "${alt}")`));
    const img = props.find(p => p.src === 'pic.png');
    assert.ok(img, v);
    assert.equal(img.title, v);
  }
  const link = renderedProps(markdownToJsx(`[link](https://a.com 'He said "hi"')`)).find(p => p.href);
  assert.equal(link?.title, 'He said "hi"');
  // Plain values stay plain attribute strings
  assert.ok(markdownToJsx('![plain](pic.png)').includes('<Img src="pic.png" alt="plain"/>'));
});

test('the downloaded HTML page is titled with the heading as the preview renders it', () => {
  const blog = SAMPLES.find(s => s.id === 'post');
  assert.ok(blog);
  const page = markdownToHtmlDocument(blog.body, { parseYaml });
  assert.ok(page.includes('<title>What we learned shipping dark mode</title>'), page.slice(0, 400));
  assert.ok(!page.includes('{%'));
  assert.ok(markdownToHtmlDocument('# Tom & *Jerry*\n').includes('<title>Tom &amp; Jerry</title>'));
  assert.ok(markdownToHtmlDocument('---\ntitle: A <b> & c\n---\nNo heading\n', { parseYaml }).includes('<title>A &lt;b&gt; &amp; c</title>'));
  assert.ok(markdownToHtmlDocument('Just text\n').includes('<title>Document</title>'));
  assert.ok(markdownToHtmlDocument('# Hi\n').startsWith('<!doctype html>'));
});
