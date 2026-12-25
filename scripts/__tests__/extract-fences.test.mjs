import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractFences, quotedFences } from '../lib/extract-fences.mjs';

test('extracts setup + demos + hide with correct order, body, line', () => {
  const md = [
    '# Title',
    '',
    '```tsx setup',
    'const X = 1;',
    '```',
    '',
    'Body 1.',
    '',
    '```tsx demo',
    '<Foo/>',
    '```',
    '',
    '```tsx demo id="named"',
    '<Bar/>',
    '```',
    '',
    '```tsx hide',
    '<Baz/>',
    '```',
    '',
    '```ts',          // ts is NOT tsx/jsx — must be filtered out
    'const skip = 1;',
    '```',
    '',
  ].join('\n');

  const out = extractFences(md);

  assert.equal(out.setup, 'const X = 1;');
  assert.equal(out.setupLine, 3);
  assert.equal(out.fences.length, 3);
  assert.deepEqual(
    out.fences.map((f) => ({ id: f.id, kind: f.kind, body: f.body })),
    [
      { id: '0', kind: 'demo', body: '<Foo/>' },
      { id: 'named', kind: 'demo', body: '<Bar/>' },
      { id: '2', kind: 'hide', body: '<Baz/>' },
    ],
  );

  // line is 1-based; first demo fence opener is on line 9
  assert.equal(typeof out.fences[0].line, 'number');
  assert.equal(out.fences[0].line, 9);
  assert.ok(out.fences[1].line > out.fences[0].line);
  assert.ok(out.fences[2].line > out.fences[1].line);
});

test('untagged tsx/jsx fences are recorded as kind=inline (id=null)', () => {
  const md = [
    '```tsx',
    '<NoFlag/>',
    '```',
    '',
    '```jsx',
    '<AlsoNoFlag/>',
    '```',
    '',
  ].join('\n');

  const out = extractFences(md);
  assert.equal(out.setup, undefined);
  assert.equal(out.fences.length, 2);
  assert.deepEqual(
    out.fences.map((f) => ({ id: f.id, kind: f.kind, body: f.body })),
    [
      { id: null, kind: 'inline', body: '<NoFlag/>' },
      { id: null, kind: 'inline', body: '<AlsoNoFlag/>' },
    ],
  );
});

test('empty source returns empty result', () => {
  const out = extractFences('');
  assert.equal(out.setup, undefined);
  assert.deepEqual(out.fences, []);
});

test('single demo fence with no setup', () => {
  const md = [
    'Some prose.',
    '',
    '```jsx demo',
    '<Only/>',
    '```',
    '',
  ].join('\n');

  const out = extractFences(md);
  assert.equal(out.setup, undefined);
  assert.equal(out.fences.length, 1);
  assert.equal(out.fences[0].id, '0');
  assert.equal(out.fences[0].kind, 'demo');
  assert.equal(out.fences[0].body, '<Only/>');
  assert.equal(out.fences[0].line, 3);
});

test('explicit `tsx demo` flag extracts with default index id', () => {
  const md = ['```tsx demo', '<Foo/>', '```', ''].join('\n');
  const out = extractFences(md);
  assert.equal(out.fences.length, 1);
  assert.equal(out.fences[0].kind, 'demo');
  assert.equal(out.fences[0].id, '0');
  assert.equal(out.fences[0].body, '<Foo/>');
});

test('mixed source: inline fences interleaved with demo/hide preserve document order', () => {
  const md = [
    '```tsx',                  // illustrative — kind=inline
    'import X from "x";',
    '```',
    '',
    '```tsx demo',             // extracted, default id stays "0"
    '<Foo/>',
    '```',
    '',
    '```tsx',                  // illustrative — kind=inline
    '<Bar/>',
    '```',
    '',
    '```tsx hide id="h"',      // extracted, explicit id
    '<Hidden/>',
    '```',
    '',
  ].join('\n');

  const out = extractFences(md);
  assert.equal(out.fences.length, 4);
  assert.deepEqual(
    out.fences.map((f) => ({ id: f.id, kind: f.kind, body: f.body })),
    [
      { id: null, kind: 'inline', body: 'import X from "x";' },
      { id: '0', kind: 'demo', body: '<Foo/>' },
      { id: null, kind: 'inline', body: '<Bar/>' },
      { id: 'h', kind: 'hide', body: '<Hidden/>' },
    ],
  );
});

test('only the first setup fence is hoisted; subsequent setups are dropped', () => {
  const md = [
    '```tsx setup',
    'const a = 1;',
    '```',
    '',
    '```tsx setup',
    'const b = 2;',
    '```',
    '',
    '```tsx demo',
    '<X/>',
    '```',
    '',
  ].join('\n');

  const out = extractFences(md);
  assert.equal(out.setup, 'const a = 1;');
  assert.equal(out.setupLine, 1);
  assert.equal(out.fences.length, 1);
  assert.equal(out.fences[0].body, '<X/>');
});

test('bodies lose the indentation common to their lines, as Markdoc renders them in a list item', () => {
  const md = [
    '1. Step',
    '',
    '   ```tsx setup',
    '   const items = [1];',
    '   ```',
    '',
    '   ```tsx demo',
    '   <Row>',
    '     <Button>One</Button>',
    '',
    '   </Row>',
    '   ```',
    '',
    '- Tabs',
    '',
    '  ```tsx hide',
    '  <Row>',
    '  \t<Button>Two</Button>',
    '  </Row>',
    '  ```',
    '',
  ].join('\n');

  const out = extractFences(md);
  assert.equal(out.setup, 'const items = [1];');
  assert.deepEqual(
    out.fences.map((f) => ({ id: f.id, kind: f.kind, body: f.body, line: f.line })),
    [
      { id: '0', kind: 'demo', body: '<Row>\n  <Button>One</Button>\n\n</Row>', line: 7 },
      // The tab after the list item's indentation stays a full tab stop, as
      // Markdoc keeps it (its content is "<Row>\n\t<Button>Two</Button>\n</Row>\n")
      { id: '1', kind: 'hide', body: '<Row>\n    <Button>Two</Button>\n</Row>', line: 16 },
    ],
  );
});

test('quotedFences finds tsx/jsx demo, hide and setup fences inside a blockquote, which extractFences skips', () => {
  const md = [
    '> ```tsx demo',              // 1: found
    '> <Quoted/>',
    '> ```',
    '',
    '> Note',
    '>',
    '> > ```jsx hide id="h"',     // 7: nested blockquote
    '> > <Hidden/>',
    '> > ```',
    '',
    '- > ```tsx setup',           // 11: blockquote in a list item
    '  > const a = 1;',
    '  > ```',
    '',
    '> - ```tsx demo',            // 15: list item in a blockquote
    '>   <Item/>',
    '>   ```',
    '',
    '> ```tsx',                   // illustrative, not extracted anyway
    '> <Inline/>',
    '> ```',
    '',
    '> ```ts demo',               // not tsx/jsx
    '> const b = 2;',
    '> ```',
    '',
    '````md',                     // a quoted fence shown inside a code block is just code
    '> ```tsx demo',
    '> <Shown/>',
    '> ```',
    '````',
    '',
    '```tsx demo',                // a plain demo fence
    '<Plain/>',
    '```',
    '',
  ].join('\n');

  assert.deepEqual(quotedFences(md), [
    { line: 1, language: 'tsx', flag: 'demo' },
    { line: 7, language: 'jsx', flag: 'hide' },
    { line: 11, language: 'tsx', flag: 'setup' },
    { line: 15, language: 'tsx', flag: 'demo' },
  ]);
  assert.deepEqual(extractFences(md).fences.filter((f) => f.kind !== 'inline').map((f) => f.body), ['<Plain/>']);
});

test('quotedFences ends a quoted fence where its blockquote ends', () => {
  const md = [
    '> ```md',
    '> text',
    '',
    '> ```tsx demo',              // the first fence ended with its blockquote
    '> <A/>',
    '> ```',
  ].join('\n');
  assert.deepEqual(quotedFences(md), [{ line: 4, language: 'tsx', flag: 'demo' }]);
  assert.deepEqual(quotedFences('```tsx demo\n<A/>\n```\n'), []);
});

test('a preview fence is kind preview: a live example shown without its code, its id explicit or the shared running index', () => {
  const md = [
    '```tsx demo',                 // index 0
    '<Foo/>',
    '```',
    '',
    '```tsx preview',              // index 1: kind preview, extracted like a demo
    '<Swatch/>',
    '```',
    '',
    '```tsx',                      // illustrative: no index
    '<Shown/>',
    '```',
    '',
    '```jsx preview id="scale"',   // explicit id, still takes index 2
    '<Scale/>',
    '```',
    '',
    '```ts preview',               // not tsx/jsx
    'const skip = 1;',
    '```',
    '',
    '```tsx hide',                 // index 3
    '<Hidden/>',
    '```',
    '',
    '```tsx demo',                 // index 4: shifted by the previews before it, as by demos
    '<Bar/>',
    '```',
    '',
  ].join('\n');

  assert.deepEqual(
    extractFences(md).fences.map((f) => ({ id: f.id, kind: f.kind, body: f.body, line: f.line })),
    [
      { id: '0', kind: 'demo', body: '<Foo/>', line: 1 },
      { id: '1', kind: 'preview', body: '<Swatch/>', line: 5 },
      { id: null, kind: 'inline', body: '<Shown/>', line: 9 },
      { id: 'scale', kind: 'preview', body: '<Scale/>', line: 13 },
      { id: '3', kind: 'hide', body: '<Hidden/>', line: 21 },
      { id: '4', kind: 'demo', body: '<Bar/>', line: 25 },
    ],
  );
});

test('a preview fence in a list item loses the item\'s indentation, as Markdoc renders it', () => {
  const md = [
    '- A swatch',
    '',
    '  ```tsx preview',
    '  <Row>',
    '    <Badge>One</Badge>',
    '  </Row>',
    '  ```',
    '',
  ].join('\n');
  assert.deepEqual(
    extractFences(md).fences.map((f) => ({ id: f.id, kind: f.kind, body: f.body, line: f.line })),
    [{ id: '0', kind: 'preview', body: '<Row>\n  <Badge>One</Badge>\n</Row>', line: 3 }],
  );
});

test('quotedFences finds a tsx/jsx preview fence inside a blockquote, as it finds demo, hide and setup ones', () => {
  const md = [
    '> ```tsx preview',            // 1
    '> <Swatch/>',
    '> ```',
    '',
    '- > ```jsx preview id="p"',   // 5: blockquote in a list item
    '  > <Scale/>',
    '  > ```',
    '',
    '> ```ts preview',             // not tsx/jsx
    '> const b = 2;',
    '> ```',
    '',
    '```tsx preview',              // outside a blockquote
    '<Plain/>',
    '```',
    '',
  ].join('\n');
  assert.deepEqual(quotedFences(md), [
    { line: 1, language: 'tsx', flag: 'preview' },
    { line: 5, language: 'jsx', flag: 'preview' },
  ]);
  assert.deepEqual(extractFences(md).fences.map((f) => [f.kind, f.body]), [['preview', '<Plain/>']]);
});
