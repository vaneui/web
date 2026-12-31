import test from 'node:test';
import assert from 'node:assert/strict';
import { parse as parseYaml } from 'yaml';
import ts from 'typescript';
import { defaultRegistry } from '@vaneui/md/registry';
import { sanitizeSpecProps } from '@vaneui/md/spec';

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
/** Two values for a renamed prop: `tag` takes the name of an element, and only a safe one is exported */
const valuesOf = (old: string) => (old === 'tag' ? ['section', 'article'] : ['old', 'new']);

test('a vaneui fence that uses the old name of a prop exports the new one, on nested components too', () => {
  for (const [old, now] of RENAMED_IN_FENCES) {
    const [value] = valuesOf(old);
    assert.deepEqual(
      fenceJsx('Card:', '  title: outer', '  children:', '    - Card:', `        ${old}: ${value}`, '        text: Text'),
      ['<Card title="outer">', `<Card ${now}="${value}">Text</Card>`, '</Card>'],
      `${old}, write ${now}`,
    );
    if (old !== 'tag') assert.deepEqual(fenceJsx(`Card ${old}: Text`), [`<Card ${now}>Text</Card>`], `${old} as a flag, write ${now}`);
  }
});

test('a vaneui fence with both names of a prop exports it once, with the value of the new name', () => {
  for (const [old, now] of RENAMED_IN_FENCES) {
    const [first, second] = valuesOf(old);
    const once = [`<Card ${now}="${second}"/>`];
    assert.deepEqual(fenceJsx('Card:', `  ${old}: ${first}`, `  ${now}: ${second}`), once, `${old}, then ${now}`);
    assert.deepEqual(fenceJsx('Card:', `  ${now}: ${second}`, `  ${old}: ${first}`), once, `${now}, then ${old}`);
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

/** What in exported JSX could run: a spread, a call, an expression that is no plain value, an element of its own */
function codeIn(jsx: string): string[] {
  const file = ts.createSourceFile('Content.tsx', jsx, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const isValue = (e: ts.Expression): boolean => ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e) || ts.isNumericLiteral(e)
    || e.kind === ts.SyntaxKind.TrueKeyword || e.kind === ts.SyntaxKind.FalseKeyword || (ts.isPrefixUnaryExpression(e) && isValue(e.operand));
  const visit = (node: ts.Node): void => {
    const runs = ts.isJsxSpreadAttribute(node) || ts.isCallExpression(node)
      || (ts.isJsxExpression(node) && node.expression !== undefined && !isValue(node.expression))
      || ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && !/^([A-Z]\w*|br|pre|code)$/.test(node.tagName.getText()));
    if (runs) found.push(node.getText());
    else ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

/** The JSX of a Markdown text, once it is known to compile and to run nothing */
function harmlessJsx(md: string): string {
  const jsx = markdownToJsx(md, { parseYaml });
  assert.deepEqual(codeIn(jsx), [], `${JSON.stringify(md)} exports code that runs:\n${jsx}`);
  renderedProps(jsx);
  return jsx;
}

/** The lines of a fence with a prop beside `title`, and what they export without that prop */
const cardWith = (name: string, value: string) => ['Card:', `  ${JSON.stringify(name)}: ${JSON.stringify(value)}`, '  title: kept'];
const WITHOUT_IT = ['<Card title="kept"/>'];
const asFence = (lines: string[]) => ['```vaneui', ...lines, '```', ''].join('\n');

/** Names a `vaneui` fence can give a prop, which are JSX or code once they are written into a tag */
const HOSTILE_NAMES = [
  'a {...alert(1)} b', '{...alert(1)}', 'a={alert(1)} b', 'a="1" onClick={alert(1)} b', 'a\nonClick={alert(1)}\nb', 'a><script>alert(1)</script><b',
  'a/><Img src="x" onError={alert(1)}/><b', 'a /*', 'a //', 'a>{alert(1)}<b', 'a b', 'a.b', "a'", '1a', '-a', '',
];

test('a prop of a vaneui fence is exported only under a name that is a name: no other key becomes code', () => {
  for (const name of HOSTILE_NAMES) {
    assert.deepEqual(fenceJsx(...cardWith(name, 'z')), WITHOUT_IT, JSON.stringify(name));
    const nested = harmlessJsx(asFence(['Card:', '  children:', '    - Row:', `        ${JSON.stringify(name)}: z`, '        title: kept', '        text: Text']));
    assert.match(nested, /<Row title="kept">Text<\/Row>/, `${JSON.stringify(name)} on a component inside another`);
  }
  // The flags of the short form are names of props too
  for (const flag of ['{...alert(1)}', 'a{...alert(1)}', 'a={alert(1)}', 'a><script>alert(1)</script><b', '/*']) {
    assert.deepEqual(fenceJsx(`${JSON.stringify(`Card primary ${flag}`)}: Text`), ['<Card primary>Text</Card>'], flag);
    harmlessJsx(asFence([`${JSON.stringify(`Card ${flag}`)}: Text`]));
  }
});

test('a vaneui fence exports no `as` or `tag` with an element that runs code or loads a page', () => {
  for (const name of ['as', 'tag']) {
    for (const element of ['script', 'SCRIPT', 'iframe', 'style', 'object', 'embed', 'link', 'meta', 'base', 'template', 'svg', 'form']) {
      assert.deepEqual(sanitizeSpecProps({ [name]: element }), {}, `the preview draws ${name}: ${element}`);
      assert.deepEqual(fenceJsx(...cardWith(name, element)), WITHOUT_IT, `${name}: ${element}`);
    }
    for (const element of ['section', 'article', 'h2', 'span', 'li', 'a']) assert.deepEqual(fenceJsx('Card:', `  ${name}: ${element}`), [`<Card as="${element}"/>`]);
  }
  // Both names at once: whichever is written, it is never the script
  for (const [as, tag] of [['script', 'section'], ['section', 'script'], ['script', 'iframe']]) {
    assert.doesNotMatch(fenceJsx('Card:', `  as: ${as}`, `  tag: ${tag}`).join(), /script|iframe/, `as: ${as}, tag: ${tag}`);
  }
});

const HOSTILE_URLS = [
  'javascript:alert(1)', 'JaVaScript:alert(1)', '  javascript:alert(1)', 'java script:alert(1)', 'java\nscript:alert(1)', 'java\tscript:alert(1)',
  'java\r\nscript:alert(1)', '\u0001javascript:alert(1)', 'javascript\t:alert(1)', 'vbscript:msgbox(1)', 'VBScript:msgbox(1)',
  'data:text/html,<script>alert(1)</script>', 'DATA:text/html;base64,PHNjcmlwdD4=', ' da\tta:text/html,x',
];

test('a vaneui fence exports no address that runs a script or opens a page of its own, however its scheme is written', () => {
  for (const name of ['href', 'src', 'action', 'formAction', 'poster', 'srcSet', 'cite', 'background', 'data', 'ping', 'xlinkHref']) {
    for (const url of HOSTILE_URLS) {
      assert.deepEqual(sanitizeSpecProps({ [name]: url }), {}, `the preview draws ${name}: ${JSON.stringify(url)}`);
      assert.deepEqual(fenceJsx(...cardWith(name, url)), WITHOUT_IT, `${name}: ${JSON.stringify(url)}`);
    }
  }
});

test('a vaneui fence exports no event handler and no raw HTML, in any spelling the preview drops', () => {
  for (const name of ['onClick', 'onclick', 'ONCLICK', 'OnClick', 'on-click', 'srcDoc', 'srcdoc', 'dangerouslySetInnerHTML', 'dangerouslysetinnerhtml', 'ref']) {
    assert.deepEqual(sanitizeSpecProps({ [name]: 'alert(1)' }), {}, `the preview draws ${name}`);
    assert.deepEqual(fenceJsx(...cardWith(name, 'alert(1)')), WITHOUT_IT, name);
  }
});

test('the ordinary props of a vaneui fence are exported as they are written', () => {
  const props: [yaml: string, jsx: string][] = [
    ['href: https://vaneui.com/a?next=javascript:1#b', 'href="https://vaneui.com/a?next=javascript:1#b"'], ['src: "data:image/png;base64,AAAA"', 'src="data:image/png;base64,AAAA"'],
    ['srcSet: /a.png 1x, /b.png 2x', 'srcSet="/a.png 1x, /b.png 2x"'], ['title: "javascript: the good parts"', 'title="javascript: the good parts"'],
    ['aria-label: Save', 'aria-label="Save"'], ['data-state: open', 'data-state="open"'], ['className: mt-4', 'className="mt-4"'], ['width: 10', 'width={10}'],
    ['tabIndex: -1', 'tabIndex={-1}'], ['shadow: false', 'shadow={false}'], ['primary: true', 'primary'], ['target: _blank', 'target="_blank"'], ['_private: a', '_private="a"'],
  ];
  assert.deepEqual(fenceJsx('Card:', ...props.map(([yaml]) => `  ${yaml}`)), [`<Card ${props.map(([, jsx]) => jsx).join(' ')}/>`]);
  for (const href of ['/start', '#top', 'mailto:hi@example.com', 'tel:123', '//vaneui.com', 'javascript.html', './data:x']) {
    assert.deepEqual(fenceJsx('Link:', `  href: ${JSON.stringify(href)}`, '  text: a'), [`<Link href="${href}">a</Link>`]);
  }
  harmlessJsx(asFence(['Card:', ...props.map(([yaml]) => `  ${yaml}`)]));
});

test('a variable whose name closes a comment exports as no code', () => {
  for (const variable of ['$markdoc.frontmatter["*/alert(1)/*"]', '$a["*/}{alert(1)}{/*"].b', '$a.b["*/}<script>alert(1)</script>{/*"]']) {
    for (const md of [`Before {% ${variable} %} after`, `{% ${variable} %}`, `# Before {% ${variable} %} after`, `- Before {% ${variable} %} after`, `| Before {% ${variable} %} after |\n|--|\n| a |`]) {
      const jsx = harmlessJsx(md);
      if (md.includes('Before')) assert.match(jsx, /Before .* after/, 'the words around it are kept');
    }
  }
});

/** The opening tags of exported HTML and their attributes, once nothing else in it can be read as a tag */
function tagsIn(html: string): { name: string; attrs: Record<string, string> }[] {
  const plain = (value: string) => value.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const tags: { name: string; attrs: Record<string, string> }[] = [];
  const rest = html.replace(/<(\/?)([a-z][a-z0-9]*)((?: [a-z-]+="[^"]*")*)>/g, (_, close: string, name: string, attrs: string) => {
    if (!close) tags.push({ name, attrs: Object.fromEntries([...attrs.matchAll(/ ([a-z-]+)="([^"]*)"/g)].map(([, key, value]) => [key, plain(value)])) });
    return '';
  });
  assert.doesNotMatch(rest, /</, `a tag that is not whole in\n${html}`);
  return tags;
}

/** Whether a browser would run a script or open a page of the text's own at this address */
function isHostile(url: string): boolean {
  const { protocol, href } = new URL(url, 'https://example.com/');
  return protocol === 'javascript:' || protocol === 'vbscript:' || (protocol === 'data:' && !href.startsWith('data:image/'));
}

test('an address written in the Markdown itself runs nothing in either export, as a link, an image, a reference or an attribute', () => {
  const written = HOSTILE_URLS.flatMap(url => [url, url.replace(/[\u0001\t\r\n]/g, c => `&#${c.charCodeAt(0)};`), url.replace(':', '&colon;')]);
  for (const url of written) {
    const encoded = JSON.stringify(url);
    for (const md of [
      `[x](${url})`, `[x](<${url}>)`, `![x](${url})`, `![x](<${url}>)`, `<${url}>`, `[x][a]\n\n[a]: <${url}>`,
      `[x{% href=${encoded} %}](/ok)`, `[![x](/ok.png){% src=${encoded} %}](/ok)`, `---\nu: ${encoded}\n---\n[x{% href=$markdoc.frontmatter.u %}]({% $markdoc.frontmatter.u %})`,
    ]) {
      for (const props of renderedProps(harmlessJsx(md))) {
        for (const address of [props.href, props.src]) if (typeof address === 'string') assert.ok(!isHostile(address), `${JSON.stringify(md)} exports ${address} as JSX`);
      }
      for (const { attrs } of tagsIn(markdownToHtml(md, { parseYaml }))) {
        for (const address of [attrs.href, attrs.src]) if (address !== undefined) assert.ok(!isHostile(address), `${JSON.stringify(md)} exports ${address} as HTML`);
      }
    }
  }
  assert.ok(isHostile('java\nscript:alert(1)') && isHostile(' JAVASCRIPT:alert(1)') && !isHostile('/a?b=javascript:1'), 'the check reads an address as a browser does');
});

test('hostile names, attributes and text give HTML of plain tags alone, in the export and in the downloaded page', () => {
  const PLAIN = new Set(['html', 'head', 'meta', 'title', 'body', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a', 'img', 'ul', 'ol', 'li', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'strong', 'em', 's', 'br', 'hr', 'blockquote']);
  for (const md of [
    '<script>alert(1)</script>', '<img src=x onerror=alert(1)>', '# </title><script>alert(1)</script>', '# a {% onclick="alert(1)" %}', '# a {% id="\\" onclick=\\"alert(1)" %}',
    'a {% class={"b\\" onclick=\\"alert(1)": true} %}', '| a |\n|--|\n| b {% colspan="2\\" onclick=\\"alert(1)" %} |', '```js {% language="x\\" onload=\\"alert(1)" %}\na\n```', '```"onload="alert(1)\n</pre><script>alert(1)</script>\n```',
    '---\ntitle: "</title><script>alert(1)</script>"\n---\nText', '---\nt: "<script>alert(1)</script>"\n---\n# {% $markdoc.frontmatter.t %}', '{% $markdoc.frontmatter["<script>alert(1)</script>"] %}',
    ...HOSTILE_NAMES.map(name => asFence(cardWith(name, '</pre><script>alert(1)</script>'))), asFence(cardWith('as', 'script')), asFence(cardWith('href', 'javascript:alert(1)')),
  ]) {
    const page = markdownToHtmlDocument(md, { parseYaml }).replace(/^<!doctype html>/, '');
    for (const html of [markdownToHtml(md, { parseYaml }), page]) {
      for (const { name, attrs } of tagsIn(html)) {
        assert.ok(PLAIN.has(name), `${JSON.stringify(md)} exports a <${name}>`);
        assert.deepEqual(Object.keys(attrs).filter(attr => /^(on|style$|srcdoc$)/.test(attr)), [], `${JSON.stringify(md)} exports\n${html}`);
      }
    }
    harmlessJsx(md.startsWith('```vaneui') ? 'Text' : md);
  }
});
