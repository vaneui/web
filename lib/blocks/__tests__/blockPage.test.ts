// What a block page says above its code: install, styles, which setup, then the file. Each step has a `data-block-step`.

import test from 'node:test';
import assert from 'node:assert/strict';
import Module from 'node:module';
import { readFileSync } from 'fs';
import { join, resolve } from 'path';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppRouterContext, type AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { PathnameContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import { BLOCKS } from '../../../app/blocks/blocks';
import { extractMarkdownHeadings } from '../../../app/utils/stringUtils';
import { blockNeeds } from '../needs';
import { packageOf, PREBUILT } from './stylesheets';

const ROOT = resolve(__dirname, '../../..');
const INSTALLATION = '/docs/getting-started/installation';

// Node cannot load a stylesheet. Set before the page is imported.
(Module as unknown as { _extensions: Record<string, (m: { exports: unknown }) => void> })
  ._extensions['.css'] = (m) => { m.exports = {}; };

const router = { push() {}, replace() {}, back() {}, forward() {}, refresh() {}, prefetch() {} } as unknown as AppRouterInstance;

async function pageOf(slug: string): Promise<string> {
  const { default: BlockPage } = await import('../../../app/blocks/[slug]/page');
  const element: ReactElement = await BlockPage({ params: Promise.resolve({ slug }) });
  return renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router },
    createElement(PathnameContext.Provider, { value: `/blocks/${slug}` }, element)));
}

const pages = new Map<string, Promise<string>>();
/** The server markup of a block's page, rendered once */
const html = (slug: string) => pages.get(slug) ?? pages.set(slug, pageOf(slug)).get(slug)!;
const source = (slug: string) => readFileSync(join(ROOT, 'app/blocks/.generated', `${slug}.tsx`), 'utf8');

const unescape = (text: string) => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
/** The text a reader sees, a line per paragraph, button or line of code, without the prompt sign of a command */
const textLines = (markup: string) => unescape(markup.replace(/<\/(p|div|pre|h\d|li|button)>/g, '\n').replace(/<[^>]+>/g, ''))
  .split('\n').map(line => line.replace(/\u00a0/g, ' ').replace(/^\s*\$ /, '').trimEnd()).filter(line => line.trim());
const prose = (markup: string) => textLines(markup).join(' ').replace(/\s+/g, ' ');

/** The steps in the order of the page, each with what is inside its element */
function stepsOf(markup: string): { name: string; at: number; inner: string }[] {
  return [...markup.matchAll(/<([a-z0-9]+)\b[^>]*\sdata-block-step="([^"]*)"[^>]*>/g)].map(match => {
    const from = match.index + match[0].length;
    let depth = 1;
    for (const tag of markup.slice(from).matchAll(new RegExp(`<(/?)${match[1]}\\b[^>]*>`, 'g'))) {
      depth += tag[1] ? -1 : 1;
      if (depth === 0) return { name: match[2], at: match.index, inner: markup.slice(from, from + tag.index) };
    }
    assert.fail(`the step ${match[2]} does not end`);
  });
}

async function step(slug: string, name: string): Promise<string> {
  const found = stepsOf(await html(slug)).filter(each => each.name === name);
  assert.equal(found.length, 1, `${slug}: ${found.length} elements with data-block-step="${name}"`);
  return found[0].inner;
}

const commandsIn = (markup: string) => textLines(markup).filter(line => /^(npm|npx|yarn|pnpm) /.test(line));

test('every block page: the steps stand under "Copy the code" in the order a person follows them', async () => {
  const wrong: string[] = [];
  for (const { slug } of BLOCKS) {
    const markup = await html(slug);
    const steps = stepsOf(markup);
    const expected = ['install', ...(blockNeeds(source(slug), PREBUILT).styles.length ? ['styles'] : []), 'tailwind', 'code'];
    const heading = [...markup.matchAll(/<h2\b[^>]*>(.*?)<\/h2>/gs)].find(match => prose(match[1]) === 'Copy the code');
    if (steps.map(({ name }) => name).join() !== expected.join()) wrong.push(`${slug}: ${steps.map(({ name }) => name).join() || 'no steps'}, not ${expected.join()}`);
    else if (!heading || heading.index > steps[0].at) wrong.push(`${slug}: the steps do not stand under "Copy the code"`);
  }
  assert.deepEqual(wrong, []);
});

test('every block page: one install command, with the packages its code imports and no others', async () => {
  const wrong: string[] = [];
  for (const { slug } of BLOCKS) {
    const imported = new Set([...source(slug).matchAll(/^(?:import|\}).* from "([^"]+)";$/gm)].map(([, from]) => packageOf(from)));
    for (const given of ['react', 'react-dom', 'next']) imported.delete(given);
    const commands = commandsIn(await step(slug, 'install'));
    const named = commands[0]?.replace(/^npm install /, '').split(' ') ?? [];
    if (commands.length !== 1 || !commands[0].startsWith('npm install @vaneui/ui')) wrong.push(`${slug}: ${commands.join(' | ') || 'no command'}`);
    else if (named.sort().join() !== [...imported].sort().join()) wrong.push(`${slug}: "${commands[0]}" for ${[...imported].join(', ')}`);
  }
  assert.deepEqual(wrong, []);
});

test('the command has a copy button named by what it copies, and a status line that says how the copy went', async () => {
  const install = await step('stat-goal', 'install');
  const buttons = [...install.matchAll(/<button\b([^>]*)>(.*?)<\/button>/gs)].map(([, tag, inner]) => /\saria-label="([^"]*)"/.exec(tag)?.[1] ?? prose(inner));
  // The button of the code below is called "Copy": a list of buttons has to tell the two apart
  assert.equal(buttons.length, 1, buttons.join(', '));
  assert.match(buttons[0], /^copy\b.*\binstall/i);
  assert.match(install, /role="status"/);
});

test('every block page: the stylesheet lines of the charts and of Markdown, each on a line to copy, and only when needed', async () => {
  const wrong: string[] = [];
  let withStyles = 0;
  for (const { slug } of BLOCKS) {
    const { styles } = blockNeeds(source(slug), PREBUILT);
    if (!styles.length) {
      if (/@vaneui\/(charts|md)/.test(prose((await html(slug)).replace(/<pre\b.*?<\/pre>/gs, '')))) wrong.push(`${slug}: names a package the code does not use`);
      continue;
    }
    withStyles++;
    const lines = textLines(await step(slug, 'styles')).filter(line => line.startsWith('@import'));
    if (lines.join() !== styles.map(name => `@import "${name}";`).join()) wrong.push(`${slug}: ${lines.join(' ') || 'no @import line'} for ${styles.join(', ')}`);
  }
  assert.ok(withStyles > 0 && withStyles < BLOCKS.length);
  assert.deepEqual(wrong, []);
});

test('every block page: says it needs the Tailwind setup, with a link to it, or that it works with either', async () => {
  const option = extractMarkdownHeadings(readFileSync(join(ROOT, 'app/docs/data/getting-started/installation.md'), 'utf8'))
    .find(heading => /^Option 1\b.*Tailwind/.test(heading.title));
  assert.ok(option, 'the installation guide has a heading for the Tailwind setup');
  const wrong: string[] = [];
  let needing = 0;
  for (const { slug } of BLOCKS) {
    const note = await step(slug, 'tailwind');
    const needs = blockNeeds(source(slug), PREBUILT).tailwind.length > 0;
    const says = { needs: /\bneeds?\b(?! no\b)[^.]*\bTailwind/i.test(prose(note)), either: /\b(either|both)\b[^.]*\bsetups?\b/i.test(prose(note)) };
    if (needs) needing++;
    if (says.needs !== needs || says.either === needs) wrong.push(`${slug} (${needs ? 'needs Tailwind' : 'works with either'}): ${prose(note)}`);
    if (needs && !note.includes(`href="${INSTALLATION}#${option.id}"`)) wrong.push(`${slug}: no link to ${INSTALLATION}#${option.id}`);
    if (!needs && !note.includes(`href="${INSTALLATION}`)) wrong.push(`${slug}: no link to the setups`);
  }
  assert.ok(needing > 0 && needing < BLOCKS.length);
  assert.deepEqual(wrong, []);
});

test('every block page: the "use client" line is the first line of the code, and no sentence tells the reader to add it', async () => {
  const wrong: string[] = [];
  let client = 0;
  for (const { slug } of BLOCKS) {
    const first = textLines(await step(slug, 'code')).find(line => /^(["']use client["']|import\b)/.test(line));
    const needed = blockNeeds(source(slug), PREBUILT).useClient;
    if (needed) client++;
    if ((first === '"use client";') !== needed) wrong.push(`${slug}: the code starts with ${first}`);
    if (/use client/.test(prose((await html(slug)).replace(/<pre\b.*?<\/pre>/gs, '')))) wrong.push(`${slug}: a sentence about "use client"`);
  }
  assert.ok(client > 0 && client < BLOCKS.length);
  assert.deepEqual(wrong, []);
});

test('the sentences of the steps are short and have no dash between words', async () => {
  const wrong: string[] = [];
  for (const slug of ['dashboard', 'article', 'stat-goal']) {
    for (const { name, inner } of stepsOf(await html(slug)).filter(each => each.name !== 'code')) {
      const text = prose(inner.replace(/<pre\b.*?<\/pre>/gs, ''));
      if (/[\u2013\u2014]| - /.test(text)) wrong.push(`${slug}, ${name}: a dash in "${text}"`);
      for (const sentence of text.split(/(?<=[.:])\s/)) if (sentence.split(' ').length > 25) wrong.push(`${slug}, ${name}: ${sentence}`);
    }
  }
  assert.deepEqual(wrong, []);
});
