// The editor's key presses, edits and sample dialog run here as plain functions; the rest as rendered markup.

import test from 'node:test';
import assert from 'node:assert/strict';
import Module from 'node:module';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppRouterContext, type AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { PathnameContext, SearchParamsContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime';

import { CopyValue, Segmented } from '../../../app/tools/_components/controls';
import { Inbox } from '../../../app/blocks/library/list-detail';
import { BLOCKS } from '../../../app/blocks/blocks';
import {
  draftNeedsConfirm, editText, insertBlock, prefixLines, takeShortcut, type EditableText, type ShortcutEvent,
} from '../../../app/tools/markdown-editor/editing';
import { SAMPLES } from '../../../app/tools/markdown-editor/samples';
import { togglesSearch } from '../../../app/components/search/searchShortcut';

// The theme generator imports stylesheets, which Node cannot load: they read as empty modules here
(Module as unknown as { _extensions: Record<string, (m: { exports: unknown }) => void> })
  ._extensions['.css'] = (m) => { m.exports = {}; };

const router = {
  push() {}, replace() {}, back() {}, forward() {}, refresh() {}, prefetch() {},
} as unknown as AppRouterInstance;

/** A key press as the browser hands it over, recording what the handler did with it */
function keyEvent(key: string, mods: Partial<Pick<ShortcutEvent, 'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey'>> = {}) {
  const e = {
    key, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...mods,
    defaultPrevented: false, propagationStopped: false,
    preventDefault() { e.defaultPrevented = true; },
    stopPropagation() { e.propagationStopped = true; },
  };
  return e;
}

/** The value of `attr` on every `tag` element in the markup */
function attrs(html: string, tag: string, attr: string): string[] {
  return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*\\s${attr}="([^"]*)"`, 'g'))].map(m => m[1]);
}

const EDITOR_ACTIONS = [{ key: 'b' }, { key: 'i' }, { key: 'k' }, {}];

test('Ctrl+K in the Markdown editor, Cmd+K on a Mac, inserts a link and does not open the site search', () => {
  for (const apple of [false, true]) {
    const e = keyEvent('k', apple ? { metaKey: true } : { ctrlKey: true });
    assert.equal(takeShortcut(e, EDITOR_ACTIONS, apple), EDITOR_ACTIONS[2]);
    assert.ok(e.defaultPrevented && e.propagationStopped, 'the editor marks its shortcut handled');
    // The site search listens on window and sees the same event after the editor
    assert.equal(togglesSearch(e, apple), false, 'a handled Ctrl+K must not toggle the search');
  }
  // Ctrl+K on a Mac deletes to the end of the line and Ctrl+B moves the caret: the field keeps them
  for (const [key, mods, apple] of [['k', { ctrlKey: true }, true], ['b', { ctrlKey: true }, true], ['k', { metaKey: true }, false]] as const) {
    const e = keyEvent(key, mods);
    assert.equal(takeShortcut(e, EDITOR_ACTIONS, apple), undefined, `${JSON.stringify(mods)} ${key}, ${apple ? 'a Mac' : 'not a Mac'}`);
    assert.ok(!e.defaultPrevented && !e.propagationStopped);
  }
  // Outside the editor the shortcut still opens the search, on each platform's key
  assert.equal(togglesSearch(keyEvent('k', { ctrlKey: true }), false), true);
  assert.equal(togglesSearch(keyEvent('K', { metaKey: true }), true), true);
  assert.equal(togglesSearch(keyEvent('k', { metaKey: true }), false), false);
  // Keys the editor has no shortcut for stay with the browser
  const plain = keyEvent('x', { ctrlKey: true });
  assert.equal(takeShortcut(plain, EDITOR_ACTIONS, false), undefined);
  assert.ok(!plain.defaultPrevented && !plain.propagationStopped);
});

const TABLE = '| Column | Column |\n|:--|:--|\n| Cell | Cell |';

test('a table goes in at the caret as a block of its own: the text around it stays as it was', () => {
  const insert = insertBlock(TABLE);
  const cases: [string, string][] = [
    ['', ''], ['One.\n\n', 'Second paragraph.'], ['One.\n\n', 'Second paragraph.\n\nThird.'], ['In the ', 'middle of it.'], ['One.\n', 'Two, a line on.'],
    ['One.\n\n', '\nThree.'], ['One.\n\n', '\n\nThree.'], ['One.\n\n', '- a list'], ['One.\n\n', '| A | B |\n|--|--|\n| 1 | 2 |'], ['The end.', ''], ['One.', '\n\nTwo.'],
  ];
  for (const [before, after] of cases) {
    const at = JSON.stringify(`${before}^${after}`);
    const next = insert({ value: before + after, start: before.length, end: before.length });
    assert.equal(next.value.slice(next.start, next.end), TABLE, `${at}: the table is selected`);
    const [head, tail] = [next.value.slice(0, next.start), next.value.slice(next.end)];
    assert.equal(head.trimEnd(), before.trimEnd(), at);
    assert.equal(tail.trimStart(), after.trimStart(), at);
    assert.ok(!before.trim() || /\n\n$/.test(head), `${at}: a blank line before the table`);
    assert.ok(!after.trim() || /^\n\n/.test(tail), `${at}: a blank line after it, or its rows go on`);
    // No more empty lines than the text had
    const most = Math.max(2, ...[...(before + after).matchAll(/\n+/g)].map(m => m[0].length));
    assert.ok([...next.value.matchAll(/\n+/g)].every(m => m[0].length <= most), `${at}: ${JSON.stringify(next.value)}`);
  }
});

test('a heading, a list or a quote starts on the line of the caret, also on an empty first line', () => {
  const heading = prefixLines(() => '## ');
  const at = (value: string, start: number, end = start) => heading({ value, start, end }).value;
  assert.equal(at('\nfoo', 0), '## \nfoo');
  assert.equal(at('\n\nfoo', 1), '\n## \nfoo');
  assert.equal(at('foo', 0), '## foo');
  assert.equal(at('one\ntwo\nthree', 5), 'one\n## two\nthree');
  assert.equal(at('one\ntwo', 3), '## one\ntwo');
  assert.equal(prefixLines(i => `${i + 1}. `)({ value: '\nb\nc', start: 0, end: 2 }).value, '1. \n2. b\nc');
});

/** A textarea whose browser edits the text in place, as `insertText` and `delete` do */
function fakeField(value: string) {
  const field = {
    value, selection: [0, 0] as [number, number], focused: false,
    focus() { field.focused = true; },
    setSelectionRange(start: number, end: number) { field.selection = [start, end]; },
  };
  const commands: [string, string | undefined][] = [];
  const doc = {
    execCommand(command: string, _ui?: boolean, text?: string) {
      commands.push([command, text]);
      const [start, end] = field.selection;
      field.value = field.value.slice(0, start) + (command === 'insertText' ? text ?? '' : '') + field.value.slice(end);
      return true;
    },
  };
  return { field: field as typeof field & EditableText, doc, commands };
}

test('a formatting edit goes through the browser editing command, so Ctrl+Z can undo it', () => {
  const { field, doc, commands } = fakeField('make this bold');
  assert.equal(editText(field, 'make **this** bold', doc), true);
  assert.equal(field.value, 'make **this** bold');
  // Only the changed part is replaced, so the undo step is that change and the caret stays near it
  assert.deepEqual(commands, [['insertText', '**this**']]);
  assert.ok(field.focused);

  const removal = fakeField('a **b** c');
  assert.equal(editText(removal.field, 'a  c', removal.doc), true);
  assert.deepEqual(removal.commands, [['delete', undefined]]);
  assert.equal(removal.field.value, 'a  c');
});

test('without the editing command the editor sets the text itself', () => {
  const { field } = fakeField('text');
  const throws = { execCommand(): boolean { throw new Error('not supported'); } };
  assert.equal(editText(field, 'text!', throws), false);
  const refuses = { execCommand: () => false };
  assert.equal(editText(fakeField('text').field, 'text!', refuses), false);
});

test('a sample asks before it replaces an edited draft', () => {
  assert.equal(draftNeedsConfirm('My own notes', SAMPLES), true);
  assert.equal(draftNeedsConfirm(`${SAMPLES[0].body}\nplus my edit`, SAMPLES), true);
  // Nothing to lose: an empty draft or a sample nobody changed is replaced at once
  assert.equal(draftNeedsConfirm('', SAMPLES), false);
  assert.equal(draftNeedsConfirm(' \n\t', SAMPLES), false);
  for (const sample of SAMPLES) assert.equal(draftNeedsConfirm(sample.body, SAMPLES), false);
});

test('the theme generator names a scale step\'s copy button after the step alone', async () => {
  const { ThemeGenerator } = await import('../../../app/tools/theme-generator/ThemeGenerator');
  const html = renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router },
    createElement(PathnameContext.Provider, { value: '/tools/theme-generator' },
      createElement(SearchParamsContext.Provider, { value: new URLSearchParams() as never }, createElement(ThemeGenerator)))));
  const labels = attrs(html, 'button', 'aria-label').filter(l => l.startsWith('Copy '));
  // One per scale step. The step nearest the brand color was read out as "Copy 600 ●"
  assert.deepEqual(labels.filter(l => /^Copy \d+$/.test(l)).length, 11, `copy buttons: ${labels.join(', ')}`);
  assert.ok(!labels.some(l => l.includes('●')), `copy buttons: ${labels.join(', ')}`);
  // The dot stays as decoration, and the step reads as "600, nearest your color"
  const row = renderToStaticMarkup(createElement(CopyValue, { label: '600', value: '#3a5bd9', dense: true, mark: 'nearest your color' }));
  assert.deepEqual(attrs(row, 'button', 'aria-label'), ['Copy 600']);
  assert.match(row, />600<span aria-hidden="true"> ●<\/span><span\b[^>]*\bclass="[^"]*\b(?:vane-)?sr-only\b[^"]*"[^>]*>, nearest your color<\/span>/);
});

test('the segmented control buttons keep the default button size, at least 24px tall', () => {
  const html = renderToStaticMarkup(createElement(Segmented, {
    label: 'Format', value: 'hex', onChange: () => {},
    options: [{ value: 'hex', label: 'HEX' }, { value: 'oklch', label: 'OKLCH' }],
  }));
  const sizes = attrs(html, 'button', 'data-size');
  assert.equal(sizes.length, 2);
  // An xs Button is 22px tall, under the 24px target size; sm is 30px
  assert.deepEqual(sizes, ['sm', 'sm']);
});

test('a long subject in the List and Detail block ends in an ellipsis inside its row', () => {
  const html = renderToStaticMarkup(createElement(Inbox, {}));
  const subject = html.match(/<p\b[^>]*class="([^"]*)"[^>]*>(?:(?!<\/p>).)*Single sign-on for 40 people/s);
  assert.ok(subject, 'no subject paragraph in the markup');
  const classes = subject[1].split(/\s+/);
  // `truncate` alone shrinks to the text and never cuts it; the full row width lets it cut
  assert.ok(classes.includes('truncate') && classes.includes('w-full'), `subject classes: ${classes.join(' ')}`);
});

test('the social card of a block exists only for a block that exists', async () => {
  const og = await import('../../../app/blocks/[slug]/opengraph-image');
  assert.deepEqual(og.generateImageMetadata({ params: { slug: 'any text at all' } }), []);
  const missing = await og.default({ params: Promise.resolve({ slug: 'any text at all' }) });
  assert.equal(missing.status, 404);
  assert.equal(og.generateImageMetadata({ params: { slug: BLOCKS[0].slug } }).length, 1);
});

test('Ahrefs analytics loads on site pages and not inside the block preview frames', async () => {
  // next/script injects its tag in the browser, so the test renders it as a plain <script>
  const load = (Module as unknown as { _load: (request: string, ...rest: unknown[]) => unknown });
  const original = load._load;
  load._load = function (request: string, ...rest: unknown[]) {
    if (request === 'next/script') {
      const Script = (props: { src: string }) => createElement('script', { src: props.src });
      return { __esModule: true, default: Script };
    }
    return original.call(this, request, ...rest);
  };
  try {
    const { SiteAnalytics } = await import('../../../app/components/SiteAnalytics');
    const at = (pathname: string) => renderToStaticMarkup(
      createElement(PathnameContext.Provider, { value: pathname }, createElement(SiteAnalytics) as ReactElement));
    assert.match(at('/docs/basic-components/button'), /analytics\.ahrefs\.com/);
    assert.match(at('/blocks/list-detail'), /analytics\.ahrefs\.com/);
    assert.doesNotMatch(at('/blocks/list-detail/preview/inbox'), /analytics\.ahrefs\.com/);
  } finally {
    load._load = original;
  }
  // The root layout used to load it for every page, the preview frames too
  const { readFileSync } = await import('node:fs');
  const layout = readFileSync(new URL('../../../app/layout.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(layout, /analytics\.ahrefs\.com/);
});

test('the Markdown editor page has one <h1>: a # heading in the preview renders an <h2>', async () => {
  const { MarkdownEditor } = await import('../../../app/tools/markdown-editor/MarkdownEditor');
  const html = renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router },
    createElement(PathnameContext.Provider, { value: '/tools/markdown-editor' },
      createElement(SearchParamsContext.Provider, { value: new URLSearchParams() as never }, createElement(MarkdownEditor)))));
  // The page title, and not the sample's `# {% $markdoc.frontmatter.title %}` in the preview
  assert.equal(html.match(/<h1[\s>]/g)?.length, 1, 'one <h1>');
  const preview = html.slice(html.indexOf('aria-label="Preview"'));
  assert.match(preview, /<h2\b[^>]*class="[^"]*vane-title\b/, 'the sample\'s # heading is an <h2> Title');

  // Each level moves one down and keeps the size <Md> gives it; nothing internal reaches the DOM
  const { Md } = await import('@vaneui/md');
  const { PREVIEW_CONFIG } = await import('../../../app/tools/markdown-editor/previewHeading');
  const levels = renderToStaticMarkup(createElement(Md, {
    content: '# One\n\n## Two\n\n###### Six\n', config: PREVIEW_CONFIG,
  }));
  assert.deepEqual([...levels.matchAll(/<(h\d)\b[^>]*data-size="(\w+)"[^>]*>/g)].map((m) => `${m[1]} ${m[2]}`),
    ['h2 xl', 'h3 lg', 'h6 xs']);
  assert.doesNotMatch(levels, /mdcontext/i);
});

test('the preview of the Markdown editor, a tab stop with a name, has a role', async () => {
  const { MarkdownEditor } = await import('../../../app/tools/markdown-editor/MarkdownEditor');
  const html = renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router },
    createElement(PathnameContext.Provider, { value: '/tools/markdown-editor' },
      createElement(SearchParamsContext.Provider, { value: new URLSearchParams() as never }, createElement(MarkdownEditor)))));
  // A generic element may not have a name, so a screen reader skips "Preview"
  const [pane] = html.match(/<[^>]*\saria-label="Preview"[^>]*>/) ?? [''];
  assert.match(pane, /\stabindex="0"/);
  assert.match(pane, /\srole="region"/);
});

test('every token color of the code themes keeps 4.5:1 on the code background', async () => {
  // Punctuation was gray-400 on gray-50 (2.5:1) and nearly vanished in the docs and the editor
  const { lightTheme, darkTheme } = await import('../../../app/components/themes');
  const { contrastRatio } = await import('../../color/color');
  const rgb = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
  };
  for (const [name, theme] of [['light', lightTheme], ['dark', darkTheme]] as const) {
    const bg = rgb(theme.plain.backgroundColor as string);
    const colors = [theme.plain, ...theme.styles.map(s => s.style)]
      .flatMap(style => (style.color ? [style.color] : []));
    for (const color of colors) {
      assert.ok(contrastRatio(rgb(color), bg) >= 4.5, `${name}: ${color} on ${theme.plain.backgroundColor}`);
    }
  }
});

test('the Markdown editor preview highlights a bash fence', async () => {
  // prism-react-renderer bundles no bash grammar, so `npm install` was plain text
  const { MarkdownEditor } = await import('../../../app/tools/markdown-editor/MarkdownEditor');
  const html = renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router },
    createElement(PathnameContext.Provider, { value: '/tools/markdown-editor' },
      createElement(SearchParamsContext.Provider, { value: new URLSearchParams() as never }, createElement(MarkdownEditor)))));
  const preview = html.slice(html.indexOf('aria-label="Preview"'));
  assert.match(SAMPLES[0].body, /```bash\nnpm install/);
  assert.match(preview, /<span class="token function"[^>]*>npm<\/span>/);
  // `sh` and `shell` name the same grammar
  const { Prism } = await import('prism-react-renderer');
  assert.equal(Prism.languages.sh, Prism.languages.bash);
  assert.equal(Prism.languages.shell, Prism.languages.bash);
});
