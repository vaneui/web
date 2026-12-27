// A `tsx preview` fence (or `jsx preview`, with an optional id="..." like `demo`) is a live example
// shown without its code: the pictures on the Foundations pages (a palette, a scale, a do and a
// don't side by side), built from real VaneUI components. The page shows the rendered components
// in the specimen box a demo uses, with no code block under it; the page's Markdown (the .md
// route and llms-full.txt) keeps the fence as written, so machines and LLM readers still get the
// code. Run with (the registry stubbed below must exist, so build the examples first):
//   npm run build:examples && npx tsx --test lib/docs/__tests__/previewFence.test.ts
//
// The examples build (wrappers, blockquotes, wrapper keys) is checked in
// scripts/__tests__/build-examples.test.mjs, and the pairing of every fence Markdoc renders in
// lib/docs/__tests__/fenceParity.test.ts.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import Module from 'node:module';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createElement, Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Badge } from '@vaneui/ui';

import { extractFences } from '../extractFences';
import { docsDataDir } from '../includes.mjs';
import { renderPageMarkdown } from '../renderPageMarkdown';
import { splitMarkdown } from '../../search/buildIndex';
import { extractFences as extractBuildFences } from '../../../scripts/lib/extract-fences.mjs';
import type { DocPageMeta, DocSectionMeta } from '../../../app/docs/docsMetadata';

// The page's live examples come from the registry the examples build writes. Here one page,
// SLUG, has a module that renders a Badge naming the wrapper key it was asked for, so the HTML
// shows which fence went live under which key. Set before DocsMarkdown loads LivePreview.
const SLUG = 'preview-fixture';
const renderedText = (key: string) => `Rendered ${key}`;
function FixturePageDemos({ id, fallback = null }: { id: string; fallback?: ReactNode }) {
  return id.startsWith(`${SLUG}-`)
    ? createElement(Badge, { success: true }, renderedText(id))
    : createElement(Fragment, null, fallback);
}
const registryFile = require.resolve('../../../app/docs/.generated/examples/registry');
const registry = new Module(registryFile);
registry.filename = registryFile;
registry.loaded = true;
registry.exports = { pageDemos: { [SLUG]: FixturePageDemos } };
require.cache[registryFile] = registry;

/* eslint-disable @typescript-eslint/no-require-imports -- loaded after the registry stub above */
const { DocsMarkdown } = require('../../../app/docs/DocsMarkdown') as typeof import('../../../app/docs/DocsMarkdown');
const { CodeBlock } = require('../../../app/components/CodeBlock') as typeof import('../../../app/components/CodeBlock');
/* eslint-enable @typescript-eslint/no-require-imports */

/** The page HTML for `md`, as the docs page route renders it for the page SLUG */
function renderPage(md: string): string {
  return renderToStaticMarkup(createElement(DocsMarkdown, { md, slug: SLUG }));
}

/** Text a reader sees in `html`: no tags, entities decoded */
function textOf(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/** The opening tags of the elements around the first text node that holds `text` */
function ancestorsOf(html: string, text: string): string[] {
  const stack: string[] = [];
  const token = /<\/?([a-zA-Z][\w-]*)\b[^>]*>|[^<]+/g;
  for (const [whole, name] of html.matchAll(token)) {
    if (!name) {
      if (whole.includes(text)) return [...stack];
      continue;
    }
    if (whole.startsWith('</')) stack.pop();
    else if (!VOID.has(name.toLowerCase()) && !whole.endsWith('/>')) stack.push(whole);
  }
  throw new Error(`no text node holds "${text}"`);
}

/** The attributes of an opening tag, by name */
function attributesOf(tag: string): Map<string, string> {
  const attrs = new Map<string, string>();
  for (const [, name, value] of tag.replace(/^<[\w-]+/, '').matchAll(/([^\s=/>]+)(?:="([^"]*)")?/g)) {
    attrs.set(name.toLowerCase(), value ?? '');
  }
  return attrs;
}

/** Markup that puts a tab stop on the page: a focusable element or a tabindex */
const TAB_STOP = /\btabindex=|<(?:button|a|input|select|textarea|summary|iframe)\b|contenteditable/i;

const fence = (info: string, body: string[]) => [`\`\`\`${info}`, ...body, '```'];

test('both extractors read a preview fence as kind preview, with its id or the running index demo and hide share', () => {
  const md = [
    '```tsx',                                              // inline: no id, no index
    '<Row />',
    '```',
    '',
    ...fence('tsx demo', ['<Button>Demo</Button>']),       // index 0
    '',
    ...fence('tsx preview', ['<Badge>Swatch</Badge>']),    // index 1
    '',
    ...fence('tsx setup', ['const steps = [1, 2];']),      // the setup takes no index
    '',
    ...fence('tsx hide', ['<Button>Hidden</Button>']),     // index 2
    '',
    ...fence('tsx preview id="scale"', ['<Text>Scale</Text>']), // index 3, explicit id
    '',
    ...fence('jsx preview', ['<Badge>Jsx</Badge>']),       // index 4
    '',
    ...fence('ts preview', ['const notTsx = 1;']),          // not tsx or jsx: not a fence the pages read
    '',
    ...fence('tsx demo', ['<Button>After</Button>']),      // index 5: a preview before it counts like a demo
    '',
  ].join('\n');

  const expected = [
    [null, 'inline', '<Row />', 1],
    ['0', 'demo', '<Button>Demo</Button>', 5],
    ['1', 'preview', '<Badge>Swatch</Badge>', 9],
    ['2', 'hide', '<Button>Hidden</Button>', 17],
    ['scale', 'preview', '<Text>Scale</Text>', 21],
    ['4', 'preview', '<Badge>Jsx</Badge>', 25],
    ['5', 'demo', '<Button>After</Button>', 33],
  ];
  const runtime = extractFences(md);
  const build = extractBuildFences(md);
  assert.deepEqual(runtime.fences.map((f) => [f.id, f.kind, f.body, f.line]), expected);
  assert.deepEqual(build.fences.map((f) => [f.id, f.kind, f.body, f.line]), expected);
  assert.equal(runtime.setup, 'const steps = [1, 2];');
  assert.equal(build.setup, 'const steps = [1, 2];');
});

test('a preview fence shows its live example in the specimen box a demo uses, with no code block', () => {
  const body = ['<Badge success>Preview source 4.5:1</Badge>'];
  const demoHtml = renderPage([...fence('tsx demo id="swatch"', body), ''].join('\n'));
  const previewHtml = renderPage([...fence('tsx preview id="swatch"', body), ''].join('\n'));

  // The live example, under the same wrapper key as a demo with that id
  const live = renderToStaticMarkup(createElement(Badge, { success: true }, renderedText(`${SLUG}-swatch`)));
  assert.ok(demoHtml.includes(live), 'the demo goes live');
  assert.ok(previewHtml.includes(live), `the preview goes live: ${textOf(previewHtml)}`);

  // The demo's box is its specimen and the code joined under it; the preview's is the same box without the code
  const code = renderToStaticMarkup(createElement(CodeBlock, {
    code: `${body.join('\n')}\n`, theme: 'light', language: 'tsx', fileName: '', attached: true,
  }));
  assert.ok(demoHtml.includes(code), 'the demo shows its code under the example');
  assert.equal(previewHtml, demoHtml.replace(code, ''));
});

test('a page shows a preview fence\'s rendered components and none of its source, in a list item and next to demos', () => {
  const html = renderPage([
    '## Palette',
    '',
    ...fence('tsx preview id="swatch"', ['<Badge success>Swatch source text</Badge>']),
    '',
    '- A step in a list',
    '',
    '  ```jsx preview',
    '  <Badge>Listed source text</Badge>',
    '  ```',
    '',
    ...fence('tsx demo', ['<Button>Demo source text</Button>']),
    '',
    ...fence('tsx hide', ['<Button>Hidden source text</Button>']),
    '',
    ...fence('tsx', ['<Button>Inline source text</Button>']),
    '',
  ].join('\n'));
  const text = textOf(html);

  // The previews and the demo are live, each under its own key
  for (const key of ['swatch', '1', '2']) {
    assert.ok(text.includes(renderedText(`${SLUG}-${key}`)), `${SLUG}-${key} is live in: ${text}`);
  }
  // A hide fence stays code only: it takes an index, and does not go live
  assert.ok(!text.includes(renderedText(`${SLUG}-3`)), `the hide fence went live: ${text}`);
  // A preview's code is nowhere on the page, as code or as text
  assert.ok(!text.includes('Swatch source text'), `the preview's source is on the page: ${text}`);
  assert.ok(!text.includes('Listed source text'), `the listed preview's source is on the page: ${text}`);
  // The demo, the hide fence and the plain code sample still show their code
  for (const shown of ['Demo source text', 'Hidden source text', 'Inline source text']) {
    assert.ok(text.includes(shown), `"${shown}" is shown as code`);
  }
});

test('a setup fence is not drawn on the page: its data reaches the demos, not the reader', () => {
  // A `setup` fence holds the data and helpers the page's demos share (a chart's rows). It is no
  // example, so the page shows neither a code block nor its text, in a list item or not, before or
  // after the demos; the demos, a hide fence and a plain code sample keep showing what they did
  const html = renderPage([
    'Intro paragraph.',
    '',
    ...fence('tsx setup', ['const setupRows = [{ month: "Setup source Jan", web: 42 }];']),
    '',
    ...fence('tsx demo', ['<Button>Demo source text</Button>']),
    '',
    '- A step in a list',
    '',
    '  ```jsx setup',
    '  const listedSetup = "Listed setup source";',
    '  ```',
    '',
    ...fence('tsx hide', ['<Button>Hidden source text</Button>']),
    '',
    ...fence('tsx', ['<Button>Inline source text</Button>']),
    '',
  ].join('\n'));
  const text = textOf(html);
  for (const source of ['Setup source Jan', 'setupRows', 'Listed setup source', 'listedSetup']) {
    assert.ok(!text.includes(source), `the setup fence's source "${source}" is on the page: ${text}`);
  }
  assert.ok(text.includes(renderedText(`${SLUG}-0`)), `the demo after a setup fence is not live: ${text}`);
  for (const shown of ['Demo source text', 'Hidden source text', 'Inline source text']) {
    assert.ok(text.includes(shown), `"${shown}" is not shown as code`);
  }
  // Nothing is left where the setup fence was: one code block for the demo, one for hide, one inline
  const blocks = html.match(/<pre\b/g) ?? [];
  assert.equal(blocks.length, 3, `${blocks.length} code blocks: ${text}`);
});

test('real pages: no page shows the source of its setup fence', async () => {
  const { docsSectionsMeta } = await import('../../../app/docs/docsMetadata');
  const { readPageMarkdown } = await import('../pageMarkdown');
  const { parseFrontmatter } = await import('../frontmatter');
  const repoRoot = path.resolve(__dirname, '../../..');
  const shows: string[] = [];
  let pages = 0;
  for (const section of docsSectionsMeta) {
    for (const page of section.pages) {
      if (page.packageMdPath) continue;
      const { body } = parseFrontmatter(readPageMarkdown(repoRoot, section, page) ?? '');
      const { setup } = extractFences(body);
      if (!setup) continue;
      pages += 1;
      const html = renderToStaticMarkup(createElement(DocsMarkdown, { md: body, slug: page.slug }));
      // Each line of the setup that carries a name or a value: none of them is page text
      // (compared without spaces: the highlighter splits a line into tokens)
      const shown = textOf(html).replace(/\s+/g, '');
      const lines = setup.split('\n').map((line) => line.trim()).filter((line) => line.length > 12);
      const leaked = lines.filter((line) => shown.includes(line.replace(/\s+/g, '')));
      if (leaked.length) shows.push(`${section.slug}/${page.slug}: ${leaked[0]}`);
    }
  }
  assert.ok(pages >= 3, `${pages} pages with a setup fence`);
  assert.deepEqual(shows, [], 'these pages show their setup fence as code');
});

test('a preview box adds no tab stop and hides nothing from screen readers', () => {
  const html = renderPage([...fence('tsx preview id="swatch"', ['<Badge success>Swatch source text</Badge>']), ''].join('\n'));

  // A demo box's tab stops are its code block's (the Copy button and the scrolling code); a
  // preview box has neither, and the Badge inside it takes no focus
  assert.doesNotMatch(html, TAB_STOP, 'the preview box puts a tab stop on the page');

  // The components' own text reaches screen readers: no element around it hides it, or gives it a
  // role that stands for its content (an image) or drops it (presentation)
  const around = ancestorsOf(html, renderedText(`${SLUG}-swatch`));
  assert.ok(around.length > 0);
  for (const tag of around) {
    const attrs = attributesOf(tag);
    const hides = attrs.get('aria-hidden') === 'true' || attrs.has('inert') || attrs.has('hidden')
      || ['img', 'presentation', 'none'].includes(attrs.get('role') ?? '')
      || (attrs.get('class') ?? '').split(/\s+/).some((c) => c === 'hidden' || c === 'invisible');
    assert.ok(!hides, `the preview's components sit inside ${tag}`);
  }
});

// The page's Markdown: the .md route and llms-full.txt print it with renderPageMarkdown, and the
// search index reads it with splitMarkdown. A preview fence is kept for them as it is written.
const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'docs-preview-')));
const dataDir = docsDataDir(root);
after(() => rmSync(root, { recursive: true, force: true }));

function write(file: string, lines: string[]): void {
  const abs = path.join(dataDir, file);
  mkdirSync(path.dirname(abs), { recursive: true });
  writeFileSync(abs, lines.join('\n'));
}

const PREVIEW = [
  '```tsx preview id="palette"',
  '<Row>',
  '  <Badge success>Passes 4.5:1</Badge>',
  '  <Chip>Neutral</Chip>',
  '</Row>',
  '```',
];
const SHARED = ['```jsx preview', '<Kbd>Shared</Kbd>', '```'];
write('_partials/shared-preview.md', ['## Shared picture', '', ...SHARED, '']);
write('foundations/palette.md', [
  '---',
  'title: Palette',
  '---',
  '',
  '## The palette',
  '',
  ...PREVIEW,
  '',
  '- In a list',
  '',
  '  {% include "../_partials/shared-preview.md" %}',
  '',
]);

const section = { slug: 'foundations', name: 'Foundations', pages: [] } as unknown as DocSectionMeta;
const page = { slug: 'palette', name: 'Palette', description: 'The colors.' } as unknown as DocPageMeta;

test('the page Markdown (.md route, llms-full.txt) keeps a preview fence as written, and imports its components', () => {
  const md = renderPageMarkdown(root, section, page);
  assert.ok(md.includes(PREVIEW.join('\n')), md);
  // Under the list item the include indents it, as Markdown nests it there
  assert.ok(md.includes(SHARED.map((line) => `  ${line}`).join('\n')), md);
  assert.match(md, /^Import: `import \{ Badge, Chip, Kbd, Row \} from "@vaneui\/ui"`$/m);
});

test('search reads a preview fence as code, like any other fence: its source is not page text', () => {
  const { sections } = splitMarkdown(['## The palette', '', 'Before.', '', ...PREVIEW, '', 'After.', ''].join('\n'));
  assert.deepEqual(sections.map((s) => [s.title, s.text]), [['The palette', 'Before. After.']]);
});
