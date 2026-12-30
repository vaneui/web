// Pins the markup that the browser checks depend on; the audit opens, closes and prints a block's long code.

import test from 'node:test';
import assert from 'node:assert/strict';
import Module from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppRouterContext, type AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { PathnameContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import { NavLink } from '@vaneui/ui';

import { DocsMarkdown } from '../../../app/docs/DocsMarkdown';
import { CodeBlock, COLLAPSED_LINES, COLLAPSE_OVER_LINES } from '../../../app/components/CodeBlock';
import { MetaStrip } from '../../../app/docs/MetaStrip';
import { DocsPropsTable } from '../../../app/docs/DocsPropsTable';
import { LivePreview } from '../../../app/docs/LivePreview';
import { OnThisPage, TocAnchor } from '../../../app/docs/OnThisPage';
import { goBack, GO_BACK_FALLBACK } from '../../../app/not-found-actions';

// Node cannot load the layouts' stylesheets, so they are empty here. Set before those modules are imported.
(Module as unknown as { _extensions: Record<string, (m: { exports: unknown }) => void> })
  ._extensions['.css'] = (m) => { m.exports = {}; };

const router = {
  push() {}, replace() {}, back() {}, forward() {}, refresh() {}, prefetch() {},
} as unknown as AppRouterInstance;

/** Static markup of an element rendered as the App Router would at `pathname` */
function renderAt(element: ReactElement, pathname: string): string {
  return renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router },
    createElement(PathnameContext.Provider, { value: pathname }, element)));
}

/** The class list of the first element matching `tag` (and containing `text`, when given) */
function classOf(html: string, tag: string, text = ''): string[] {
  const re = new RegExp(`<${tag}\\b[^>]*class="([^"]*)"[^>]*>(?:(?!</${tag}>).)*${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 's');
  const m = html.match(re);
  assert.ok(m, `no <${tag}> containing "${text}" in the markup`);
  return m[1].split(/\s+/);
}

test('inline code in docs Markdown wraps with the prose', () => {
  const html = renderToStaticMarkup(createElement(DocsMarkdown, {
    md: 'Set `themeDefaults={{ input: { md: true }, textarea: { md: true } }}` on the provider.\n',
  }));
  const classes = classOf(html, 'code', 'themeDefaults');
  assert.ok(classes.includes('whitespace-normal'), `inline code classes: ${classes.join(' ')}`);
  assert.ok(!classes.includes('whitespace-nowrap'), 'inline code must not keep its text on one line');
});

test('a code sample is block lines of inline tokens, so a copied selection keeps the code as written', () => {
  const code = '<Row flexWrap>\n  <Button accent>accent</Button>\n\n</Row>';
  const html = renderToStaticMarkup(createElement(CodeBlock, { code, language: 'tsx' }));
  const inner = html.match(/<code[^>]*>(.*)<\/code>/s)?.[1] ?? '';
  const lines = [...inner.matchAll(/<div class="token-line"[^>]*>(.*?)<\/div>/gs)].map((m) => m[1]);
  // A flex line made each token a block of its own, and the browser copied one token per line
  assert.ok(!/class="[^"]*\b(inline-)?flex\b/.test(inner), 'no line or token is a flex container');
  const text = lines.map((l) => l.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/^\n$/, ''));
  assert.deepEqual(text, ['<Row flexWrap>', '  <Button accent>accent</Button>', '', '</Row>']);
});

/** `count` different lines of code, some of them blank */
const linesOfCode = (count: number) => Array.from({ length: count }, (_, i) =>
  (i % 7 === 3 && i < count - 1 ? '' : `const line${i + 1} = <Text sm>{"${i + 1} & more"}</Text>;`));

const plainText = (html: string) => html.replace(/<[^>]+>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');

const LINE = /<div\b[^>]*class="[^"]*\btoken-line\b[^"]*"[^>]*>(.*?)<\/div>/gs;

/** The text of every line of code in the markup, in order */
const codeLines = (html: string) => [...html.matchAll(LINE)].map((m) => plainText(m[1]).replace(/^\n$/, ''));

/** The one code sample in the markup: what is inside its `<code>` */
function codeOf(html: string): string {
  const pres = [...html.matchAll(/<pre\b[^>]*>(.*?)<\/pre>/gs)].map((m) => m[1]);
  assert.equal(pres.length, 1, 'one <pre>');
  const codes = [...pres[0].matchAll(/<code\b[^>]*>(.*?)<\/code>/gs)].map((m) => m[1]);
  assert.equal(codes.length, 1, 'the whole file is inside one <code>');
  return codes[0];
}

/** The buttons that open or close long code: the opening tag and the label of each */
const toggles = (html: string) => [...html.matchAll(/(<button\b[^>]*>)(.*?)<\/button>/gs)]
  .map((m) => ({ tag: m[1], label: plainText(m[2]).trim() }))
  .filter((button) => /^show\b/i.test(button.label));

/** What is inside the element with that id */
function innerOf(html: string, id: string): string {
  const at = html.indexOf(` id="${id}"`);
  assert.ok(at !== -1, `no element has the id ${id}`);
  const start = html.lastIndexOf('<', at);
  const tag = html.slice(start).match(/^<([a-z0-9]+)/)![1];
  const from = html.indexOf('>', at) + 1;
  let depth = 1;
  for (const m of html.slice(from).matchAll(new RegExp(`<(/?)${tag}\\b[^>]*>`, 'g'))) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return html.slice(from, from + m.index);
  }
  assert.fail(`the element with the id ${id} does not end`);
}

test('code of more than 40 lines collapses to its first 20', () => {
  // The audit's "code" check (scripts/interaction-audit.mjs) counts the same lines in the browser
  assert.deepEqual({ COLLAPSE_OVER_LINES, COLLAPSED_LINES }, { COLLAPSE_OVER_LINES: 40, COLLAPSED_LINES: 20 });
});

for (const count of [41, 340]) {
  test(`${count} lines with collapseLong: a "Show all ${count} lines" button, and every line once, in order, in the one <code>`, () => {
    const source = linesOfCode(count);
    const html = renderToStaticMarkup(createElement(CodeBlock, { code: `${source.join('\n')}\n`, language: 'tsx', collapseLong: true }));

    const code = codeOf(html);
    assert.deepEqual(codeLines(code), source, 'the lines in the <code>');
    // A second copy (a short version next to the whole file) would be read twice by a search engine
    assert.equal(codeLines(html).length, count, 'no line is outside the <code>, or there twice');

    const [toggle, ...others] = toggles(html);
    assert.ok(toggle, `no "Show all ${count} lines" button`);
    assert.equal(others.length, 0, 'one button opens the code');
    assert.equal(toggle.label, `Show all ${count} lines`);
    assert.equal(attr(toggle.tag, 'aria-expanded'), 'false');
    const controls = attr(toggle.tag, 'aria-controls');
    assert.ok(controls, 'the button names what it opens (aria-controls)');
    assert.deepEqual(codeLines(innerOf(code, controls)), source.slice(20), 'aria-controls names the element with the lines after the 20th');
    // The site's stylesheet makes `hidden` final, so in the server's markup it would hide the lines for good.
    const attributes = code.replace(/\shidden="until-found"/g, '').replace(/="[^"]*"/g, '=""');
    assert.doesNotMatch(attributes, /<[^>]*\shidden[\s=>]/, 'the server markup has no bare hidden attribute');
  });
}

for (const [what, code] of [
  ['1 line', linesOfCode(1).join('\n')],
  ['19 lines', linesOfCode(19).join('\n')],
  ['exactly 40 lines', linesOfCode(40).join('\n')],
  ['40 lines between blank ones, which are trimmed off', `\n\n${linesOfCode(40).join('\n')}\n\n\n`],
]) {
  test(`${what} with collapseLong: the same markup as without it, and no toggle`, () => {
    const html = renderToStaticMarkup(createElement(CodeBlock, { code, language: 'tsx', collapseLong: true }));
    assert.equal(html, renderToStaticMarkup(createElement(CodeBlock, { code, language: 'tsx' })));
    assert.deepEqual(toggles(html), []);
    assert.doesNotMatch(html, /aria-expanded|collapselong/i);
  });
}

test('long code without collapseLong (docs, landing, tools) stays open, with no toggle', () => {
  const source = linesOfCode(340);
  for (const html of [
    renderToStaticMarkup(createElement(CodeBlock, { code: source.join('\n'), language: 'tsx' })),
    renderToStaticMarkup(createElement(DocsMarkdown, { md: `\`\`\`tsx\n${source.join('\n')}\n\`\`\`\n` })),
  ]) {
    const code = codeOf(html);
    assert.deepEqual(codeLines(code), source);
    assert.equal(code.replace(LINE, ''), '', 'the <code> holds its lines and nothing around them');
    assert.deepEqual(toggles(html), []);
    assert.doesNotMatch(html, /aria-expanded/);
  }
});

test('every block page with more than 40 lines of code collapses it, and has the whole file in its HTML', async () => {
  const { default: BlockPage } = await import('../../../app/blocks/[slug]/page');
  const { BLOCKS } = await import('../../../app/blocks/blocks');
  const wrong: string[] = [];
  let long = 0;
  for (const { slug } of BLOCKS) {
    // The file the page shows, written from app/blocks/library by `npm run build:blocks`
    const source = readFileSync(path.join(process.cwd(), 'app/blocks/.generated', `${slug}.tsx`), 'utf8').trim().split('\n');
    const html = renderAt(await BlockPage({ params: Promise.resolve({ slug }) }), `/blocks/${slug}`);
    assert.deepEqual(codeLines(codeOf(html)), source, `${slug}: the lines of its code`);
    const labels = toggles(html).map((toggle) => toggle.label).join(', ');
    const expected = source.length > 40 ? `Show all ${source.length} lines` : '';
    if (source.length > 40) long++;
    if (labels !== expected) wrong.push(`${slug} (${source.length} lines): ${labels || 'no toggle'}`);
  }
  assert.ok(long > 0 && long < BLOCKS.length, `${long} of ${BLOCKS.length} blocks have long code`);
  assert.deepEqual(wrong, []);
});

test('a block page says to install lucide-react when the code it shows has icons, and only then', async () => {
  const { default: BlockPage } = await import('../../../app/blocks/[slug]/page');
  const { BLOCKS } = await import('../../../app/blocks/blocks');
  const wrong: string[] = [];
  let withIcons = 0;
  for (const { slug } of BLOCKS) {
    const html = renderAt(await BlockPage({ params: Promise.resolve({ slug }) }), `/blocks/${slug}`);
    const hasIcons = codeLines(codeOf(html)).some((line) => line.includes('from "lucide-react"'));
    if (hasIcons) withIcons++;
    // The page around the code, with inline code marked, so the package name has to be set as code
    const page = plainText(html.replace(/<pre\b.*?<\/pre>/gs, '').replace(/<code\b[^>]*>(.*?)<\/code>/gs, '`$1`')).replace(/\s+/g, ' ');
    const note = /Its icons come from `lucide-react`: install it\b/.test(page);
    if (hasIcons ? !note : page.includes('lucide-react')) wrong.push(`${slug}: ${hasIcons ? 'icons and no note' : 'a note and no icons'}`);
  }
  assert.ok(withIcons > 0 && withIcons < BLOCKS.length, `${withIcons} of ${BLOCKS.length} blocks show code with lucide-react icons`);
  assert.deepEqual(wrong, []);
});

test('the GitHub mark on a docs page is the one the landing draws', async () => {
  const { GitHubMark } = await import('../../../app/landing/frame');
  const path = (html: string) => html.match(/<path\b[^>]*\sd="([^"]+)"/)?.[1];
  const html = renderToStaticMarkup(createElement(MetaStrip, {
    frontmatter: { componentKey: 'table' }, slug: 'table', category: 'layout-components',
  } as never));
  const link = html.match(/<a\b[^>]*aria-label="View source on GitHub"[^>]*>.*?<\/a>/s)?.[0];
  assert.ok(link, 'the page links to the source on GitHub');
  assert.equal(path(link), path(renderToStaticMarkup(createElement(GitHubMark))));
});

test('the docs sidebar does not wrap, so its links stay inside the 16rem column', async () => {
  const { default: DocsLayout } = await import('../../../app/docs/layout');
  const html = renderAt(createElement(DocsLayout, null, 'page'), '/docs/guides/color-contrast-light-dark');
  const nav = html.match(/<nav\b[^>]*aria-label="Documentation"[^>]*>/)?.[0];
  assert.ok(nav, 'the sidebar nav is rendered');
  const classes = nav.match(/class="([^"]*)"/)![1].split(/\s+/);
  // A wrapping column flex sizes its line to the widest link, past the column, so no ellipsis showed
  assert.ok(classes.includes('flex-nowrap'), `sidebar classes: ${classes.join(' ')}`);
  assert.ok(!classes.includes('flex-wrap'), 'the sidebar must not wrap');
});

test('the import button in the page header wraps a long import', () => {
  const importPath = 'import { Table, Thead, Tbody, Tfoot, Tr, Th, Td, Caption } from "@vaneui/ui"';
  const html = renderToStaticMarkup(createElement(MetaStrip, {
    frontmatter: { componentKey: 'table', importPath }, slug: 'table', category: 'layout-components',
  }));
  // Its name starts with the import it shows (WCAG 2.5.3, label in name), so a voice command works
  const button = html.match(/<button\b[^>]*aria-label="import \{ Table[^"]*, copy"[^>]*>/)?.[0];
  assert.ok(button, 'the import button is rendered, named by the import it shows');
  const classes = button.match(/class="([^"]*)"/)![1].split(/\s+/);
  // On one line, the Table import made the button 583px wide on a 390px phone
  assert.ok(classes.includes('whitespace-normal'), `import button classes: ${classes.join(' ')}`);
  assert.ok(!classes.includes('whitespace-nowrap'), 'the import must be able to wrap');
});

test('the Copy as Markdown button is named by its text, and a status line reports the copy', () => {
  const html = renderToStaticMarkup(createElement(MetaStrip, {
    frontmatter: { componentKey: 'button' }, slug: 'button', category: 'basic-components',
  }));
  const button = html.match(/<button\b[^>]*>(?:(?!<\/button>).)*Copy as Markdown(?:(?!<\/button>).)*<\/button>/s)?.[0];
  assert.ok(button, 'the copy button is rendered');
  // A fixed aria-label="Copy page as Markdown" stayed the name while the text said "Copied!"
  assert.doesNotMatch(button.match(/<button\b[^>]*>/)![0], /\saria-label=/);
  assert.match(html, /<span\b[^>]*\bsr-only\b[^>]*role="status"[^>]*><\/span>|<span\b[^>]*role="status"[^>]*\bsr-only\b[^>]*><\/span>/);
});

test('Go Back on the 404 returns to the previous page, or goes to the docs when the tab has none', () => {
  const calls: string[] = [];
  const history = (length: number) => ({ length, back: () => { calls.push('back'); } });
  const navigate = (href: string) => { calls.push(href); };

  goBack(history(3), navigate);
  assert.deepEqual(calls, ['back']);

  // A dead link opened in a new tab: history.back() would do nothing
  calls.length = 0;
  goBack(history(1), navigate);
  assert.deepEqual(calls, [GO_BACK_FALLBACK]);
  assert.equal(GO_BACK_FALLBACK, '/docs');
});

test('the 404 page has the site header and footer, and its message is in <main> at the skip link target', async () => {
  const { default: NotFound } = await import('../../../app/not-found');
  const html = renderAt(createElement(NotFound), '/no-such-page');
  assert.match(html, /<header\b/);
  assert.match(html, /<footer\b/);
  const main = html.match(/<main\b[^>]*>(.*)<\/main>/s);
  assert.ok(main, 'the 404 page has a <main> landmark');
  assert.match(main[0], /^<main\b[^>]*\bid="main-content"/, 'the skip link target is the main region');
  assert.match(main[1], /<h1\b[^>]*>404<\/h1>/, 'the message is inside <main>');
  assert.match(html, /href="#main-content"/, 'the skip link is there');
});

test('a demo frame does not wrap, so a Col or a truncated Text in a demo takes the frame width', () => {
  const html = renderToStaticMarkup(createElement(LivePreview, { id: '0', slug: 'no-such-page' }));
  const frame = html.match(/<div\b[^>]*class="(vane-stack\b[^"]*)"/)?.[1].split(/\s+/);
  assert.ok(frame, 'the demo frame is a Stack');
  // A wrapping column is as wide as its widest child, so `truncate` never cut and a demo ran past the frame.
  assert.ok(frame.includes('flex-nowrap'), `demo frame classes: ${frame.join(' ')}`);
  assert.ok(!frame.includes('flex-wrap'), 'the demo frame must not wrap');
});

test('the props table summary holds no link; the Common Props link is in the details body', () => {
  const html = renderToStaticMarkup(createElement(DocsPropsTable, { node: 'button', title: 'Button Props' }));
  const details = html.match(/<details\b[^>]*>(.*)<\/details>/s)?.[1];
  assert.ok(details, 'the common props are in a <details>');
  const summary = details.match(/<summary\b[^>]*>(.*?)<\/summary>/s)?.[1] ?? '';
  // A summary is a button: a link inside it is nested interactive content (axe nested-interactive)
  assert.doesNotMatch(summary, /<(a|button|input|select|textarea)\b/, 'no interactive element in the summary');
  assert.match(details.slice(details.indexOf('</summary>')), /<a\b[^>]*href="\/docs\/reference\/common-props"/);
});

test('a props table scrolls sideways in a labelled region the keyboard can focus', () => {
  const html = renderToStaticMarkup(createElement(DocsPropsTable, { node: 'button', title: 'Button Props' }));
  const scrollers = [...html.matchAll(/<div\b[^>]*\boverflow-x-auto\b[^>]*>/g)].map((m) => m[0]);
  assert.equal(scrollers.length, 2, 'the Button table and its layout and utility table');
  // At 390px the tables scroll sideways inside the wrapper (axe scrollable-region-focusable)
  for (const scroller of scrollers) {
    assert.equal(attr(scroller, 'tabindex'), '0', scroller);
    assert.equal(attr(scroller, 'role'), 'region', scroller);
  }
  assert.deepEqual(scrollers.map((s) => attr(s, 'aria-label')), ['Button Props', 'Button Props: layout and utility']);
});

test('a props table is drawn with the Table of @vaneui/ui, and keeps its headers and its closed second table', () => {
  const html = renderToStaticMarkup(createElement(DocsPropsTable, { node: 'button', title: 'Button Props' }));
  const parts = [...html.matchAll(/<(table|thead|tbody|tr|th|td)\b[^>]*>/g)].map((m) => ({ tag: m[1], open: m[0] }));
  const drawnBySite = parts.filter(({ open }) => !/\bvane-table\b/.test(attr(open, 'class') ?? '')).map(({ tag }) => tag);
  assert.deepEqual([...new Set(drawnBySite)], [], 'the parts that are not the Table of the library');
  const headers = parts.filter(({ tag }) => tag === 'th');
  assert.equal(headers.length, 8, 'four headers in each of the two tables');
  for (const { open } of headers) assert.equal(attr(open, 'scope'), 'col', open);
  const details = html.match(/<details\b[^>]*>/g) ?? [];
  assert.equal(details.length, 1, 'the layout and utility props are in one <details>');
  assert.doesNotMatch(details[0], /\sopen\b/, 'which starts closed');
});

test('a default in a props table reads as yes, with no aria-label on a paragraph', () => {
  const html = renderToStaticMarkup(createElement(DocsPropsTable, { node: 'button', title: 'Button Props' }));
  assert.doesNotMatch(html, /<p\b[^>]*\saria-label=/, 'aria-label is not allowed on a <p>');
  const row = html.match(/<tr\b[^>]*>(?:(?!<\/tr>).)*<code\b[^>]*>sm<\/code>(?:(?!<\/tr>).)*<\/tr>/s)?.[0];
  assert.ok(row, 'the sm row is in the table');
  assert.match(row, /<(\w+)\b[^>]*\saria-hidden="true"[^>]*>✓<\/\1>/);
  assert.match(row, /<span\b[^>]*\bsr-only\b[^>]*>yes<\/span>/);
});

test('only the page link says aria-current="page": the TOC entry in view is a location', () => {
  const html = renderToStaticMarkup(createElement(NavLink, { href: '#sizes', tag: TocAnchor, active: true }, 'Sizes'));
  assert.match(html, /<a\b[^>]*aria-current="location"/);
  assert.match(html, /\bdata-active="true"/, 'the entry keeps its active style');
  const idle = renderToStaticMarkup(createElement(NavLink, { href: '#sizes', tag: TocAnchor }, 'Sizes'));
  assert.doesNotMatch(idle, /aria-current/);
});

test('a header nav cell is the current page only on its own page, and the current section below it', async () => {
  const { LandingHeader } = await import('../../../app/landing/LandingHeader');
  const currents = (pathname: string) => [...renderAt(createElement(LandingHeader), pathname)
    .matchAll(/<a\b[^>]*>/g)]
    .map((m) => m[0])
    .filter((a) => a.includes('aria-current'))
    .map((a) => `${a.match(/aria-current="([^"]*)"/)![1]} ${a.match(/href="([^"]*)"/)![1]}`);
  assert.deepEqual(currents('/docs/basic-components/button'), ['true /docs']);
  assert.deepEqual(currents('/docs'), ['page /docs']);
  assert.deepEqual(currents('/docs/reference/changelog'), ['page /docs/reference/changelog']);
  assert.deepEqual(currents('/playground'), ['page /playground']);
});

test('the "On this page" scroller leaves room for its links\' focus ring', () => {
  const html = renderToStaticMarkup(createElement(OnThisPage, {
    sections: [{ title: 'Button', id: 'button', level: 0 }, { title: 'Sizes', id: 'sizes', level: 1 }],
  }));
  const scroller = html.match(/<div\b[^>]*class="([^"]*\boverflow-y-auto\b[^"]*)"/)?.[1].split(/\s+/);
  assert.ok(scroller, 'the TOC scroller is rendered');
  // The links fill the scroller, which clips their 2px ring at a 2px offset without 4px of padding.
  const spacing = (prefixes: string[]) => Math.max(0, ...scroller
    .map((c) => c.match(/^(-?)([a-z-]+)-(\d+(?:\.\d+)?)$/))
    .filter((m): m is RegExpMatchArray => !!m && !m[1] && prefixes.includes(m[2]))
    .map((m) => Number(m[3]) * 4));
  assert.ok(spacing(['p', 'px']) >= 4, `inline padding: ${scroller.join(' ')}`);
  assert.ok(spacing(['p', 'py']) >= 4, `block padding: ${scroller.join(' ')}`);
  assert.ok(spacing(['scroll-p', 'scroll-py']) >= 4, `scroll padding: ${scroller.join(' ')}`);
});

/** The attributes of the opening tag of the element nearest before `marker` whose tag is `tag` */
function openingTagBefore(html: string, marker: string, tag: string): string {
  const at = html.indexOf(marker);
  assert.ok(at !== -1, `no ${marker} in the markup`);
  const start = html.lastIndexOf(`<${tag} `, at);
  assert.ok(start !== -1, `no <${tag}> before ${marker}`);
  return html.slice(start, html.indexOf('>', start) + 1);
}

const attr = (openingTag: string, name: string): string | undefined =>
  openingTag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

test('the install box is as tall as the Get started button next to it, at every width', async () => {
  const { Hero } = await import('../../../app/landing/Hero');
  const html = renderAt(createElement(Hero), '/');
  const button = openingTagBefore(html, 'Get started', 'a');
  const copy = openingTagBefore(html, 'aria-label="Copy install command"', 'button');
  // The copy button alone sets the box's height, so it takes the size of the Button next to it.
  assert.equal(attr(copy, 'data-size'), attr(button, 'data-size'));
  const box = openingTagBefore(html, 'aria-label="Copy install command"', 'div');
  const classes = (attr(box, 'class') ?? '').split(/\s+/);
  assert.ok(classes.includes('rounded-full'), `not the install box: ${classes.join(' ')}`);
  const height = classes.filter((c) => /(^|:)(p|py|pt|pb)-/.test(c) || /(^|:)border-\[length/.test(c));
  assert.deepEqual(height, [], 'vertical padding or a border would make the box taller than its copy button');
});
