// The pictures of the blocks: a copied file loads them from vaneui.com, so they show in any project, and
// an avatar finds its picture by the person's name, or has the address where the markup names one. Run with:
//   npx tsx --test lib/blocks/__tests__/pictures.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import * as ui from '@vaneui/ui';
import { flattenBlock } from '../flatten';
import { SITE_URL } from '../../seo/structuredData';
import { parse } from '../../__tests__/lucideIcons';
import { BLOCKS } from '../../../app/blocks/blocks';
import { BlockRender } from '../../../app/blocks/BlockRender';
import { face } from '../../../app/blocks/library/_shared';

const ROOT = resolve(__dirname, '../../..');
const LIBRARY = join(ROOT, 'app/blocks/library');
const load = createRequire(__filename);

/** The avatars a copied file shows and its markup: the file runs by itself, as in another project */
function run(slug: string, code: string): { avatars: ui.AvatarProps[]; html: string } {
  const avatars: ui.AvatarProps[] = [];
  const library = {
    ...ui,
    Avatar: (props: ui.AvatarProps) => {
      avatars.push(props);
      return React.createElement(ui.Avatar, props);
    },
    // A dialog block opens with its page, but a Modal draws nothing on the server
    Modal: ({ open, children }: ui.ModalProps) => (open ? children : null),
  };
  const { outputText } = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const exported: Record<string, React.ComponentType<object>> = {};
  new Function('require', 'exports', outputText)((id: string) => (id === '@vaneui/ui' ? library : load(id)), exported);
  // The component and props the preview page renders
  const preview = BlockRender({ slug }) as React.ReactElement<object, React.ComponentType>;
  const html = renderToStaticMarkup(React.createElement(exported[preview.type.name], preview.props));
  return { avatars, html };
}

/** The one file each block page offers to copy, made here from the library, so it is never stale, and what it shows */
const copies = BLOCKS.map(({ slug }) => {
  const code = flattenBlock(join(LIBRARY, `${slug}.tsx`));
  try {
    return { slug, code, ...run(slug, code) };
  } catch (cause) {
    throw new Error(`${slug}: the copied file does not run`, { cause });
  }
});

/** The addresses in the markup's attributes that lead to a picture of the site */
const picturesIn = (html: string) => (html.match(/<[^>]+>/g) ?? []).flatMap(tag => tag.match(/[^\s"'(),;&]*\/images\/[^\s"'(),&]*/g) ?? []);

const onDisk = (address: string) => existsSync(join(ROOT, 'public', address));

/** The picture of a person, by the name the page shows: Lucía Fernández is lucia-fernandez.svg */
const pictureOf = (name: string) =>
  `/images/avatars/${name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll(' ', '-')}.svg`;

/** Every string of a file and the start of every template, with its text */
function strings(source: ts.SourceFile): { node: ts.LiteralLikeNode; text: string; line: number }[] {
  const found: { node: ts.LiteralLikeNode; text: string; line: number }[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node)) {
      found.push({ node, text: node.text, line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1 });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

test('every picture of a copied file loads from vaneui.com, and is there', () => {
  const wrong: string[] = [];
  let count = 0;
  for (const { slug, code, html } of copies) {
    const addresses = new Set(picturesIn(html));
    count += addresses.size;
    for (const address of addresses) {
      if (!address.startsWith(`${SITE_URL}/images/`)) wrong.push(`${slug}: ${address} exists on this site only`);
      else if (!onDisk(address.slice(SITE_URL.length))) wrong.push(`${slug}: no file for ${address}`);
    }
    // And those a visitor sees only after a click: an address starts the string, or follows a `(`, quote, space or comma
    for (const { text, line } of strings(parse(`${slug}.tsx`, code))) {
      if (/(^|[\s"'(,])\/images\//.test(text)) wrong.push(`${slug}:${line}: "${text}" exists on this site only`);
    }
  }
  assert.ok(count > 200, `the blocks show ${count} pictures`);
  assert.equal(wrong.length, 0, `${wrong.length} pictures a copied file cannot show, among them:\n${wrong.slice(0, 20).join('\n')}`);
});

test('an avatar shows the picture of the person it names, and initials where there is none', () => {
  const wrong: string[] = [];
  const people = new Set<string>();
  for (const { slug, avatars } of copies) {
    for (const { name = '', src } of avatars) {
      const expected = onDisk(pictureOf(name)) ? pictureOf(name) : 'initials';
      const shown = src ? src.replace(SITE_URL, '') : 'initials';
      people.add(name);
      if (shown !== expected) wrong.push(`${slug}: ${name} shows ${shown}, not ${expected}`);
    }
  }
  assert.deepEqual(wrong, []);
  // One with accents, one without a picture, and a mark that is no person
  for (const name of ['Lucía Fernández', 'Kwame Asante', 'Fieldnote']) assert.ok(people.has(name), `no block shows ${name}`);
});

test('the photo on a profile stays while its name is typed', () => {
  const code = copies.find(c => c.slug === 'profile')!.code;
  // What the form holds after one Backspace in "Last name"
  const typing = code.replace('last: "Diaz"', 'last: "Dia"');
  assert.notEqual(typing, code);
  const photos = run('profile', typing).avatars.filter(a => a.name === 'Ana Dia');
  assert.ok(photos.length, 'no avatar follows the name');
  for (const { src } of photos) assert.equal(src?.replace(SITE_URL, ''), '/images/avatars/ana-diaz.svg');
});

test('the blocks name people, not picture files, and one helper finds the picture', () => {
  const files = new Set(readdirSync(join(ROOT, 'public/images/avatars')).map(file => file.replace(/\.svg$/, '')));
  const wrong: string[] = [];
  for (const file of readdirSync(LIBRARY)) {
    const source = parse(file, readFileSync(join(LIBRARY, file), 'utf8'));
    for (const { node, text, line } of strings(source)) {
      const at = `${file}:${line}`;
      const name = text.replace(/^.*\//, '').replace(/\.svg$/, '');
      // A person written into the markup, not into the data, has the address there: <Avatar src="/images/avatars/ana-diaz.svg" />
      if (ts.isJsxAttribute(node.parent) && node.parent.name.getText() === 'src' && files.has(name) && text === `/images/avatars/${name}.svg`) {
        // The right one also in a view that opens after a click, which the test of the avatars does not see
        const person = node.parent.parent.getText().match(/\bname="([^"]+)"/)?.[1];
        if (person && text !== pictureOf(person)) wrong.push(`${at} ${person} has the picture ${text}`);
      } else if (files.has(name)) wrong.push(`${at} "${text}" is a file name`);
      else if (text.includes('/images/avatars/') && file !== '_shared.tsx') wrong.push(`${at} writes out the address: use face(name)`);
      // The previews load from the page's own host
      if (text.startsWith(`${SITE_URL}/images/`)) wrong.push(`${at} "${text}" needs vaneui.com`);
      // A face that shows only after a click too
      if (ts.isCallExpression(node.parent) && node.parent.expression.getText() === 'face' && !onDisk(pictureOf(text))) wrong.push(`${at} no picture of "${text}"`);
    }
    const visit = (node: ts.Node) => {
      const declares = (ts.isVariableDeclaration(node) || ts.isFunctionDeclaration(node)) && node.name?.getText() === 'face';
      if (declares && file !== '_shared.tsx') wrong.push(`${file} declares its own face: import the shared one`);
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  assert.equal(wrong.length, 0, `${wrong.length} places that do not name a person:\n${wrong.join('\n')}`);
  assert.equal(face('Ana Diaz'), '/images/avatars/ana-diaz.svg');
  assert.equal(face('Lucía Fernández'), '/images/avatars/lucia-fernandez.svg');
});

test('the copied helper is one line, under a comment that says whose faces these are', () => {
  const { code } = copies.find(c => c.slug === 'notification-list')!;
  const [, comment, helper] = code.match(/((?:^(?:\/\/|\/?\*).*\n)+)(^(?:const|function) face\b.*)$/m) ?? [];
  assert.ok(helper, 'no face helper with a comment above it');
  assert.match(helper, /[;}]$/, 'the helper runs on to a second line');
  // Free to use, where they load from, and that a reader brings their own
  for (const said of [/\bCC0\b/, /\bvaneui\.com\b/, /\bphotos?\b/]) assert.match(comment, said);
});

test('a copied file holds the face helper only when it finds a face from data', () => {
  const wrong = copies.filter(({ slug, code }) => {
    let helper = false;
    let fromData = false;
    const visit = (node: ts.Node) => {
      if (ts.isIdentifier(node) && node.text === 'face') {
        const { parent } = node;
        if (ts.isVariableDeclaration(parent) || ts.isFunctionDeclaration(parent)) helper = true;
        // face("Sofia Rossi") needs no helper: her address fits in the markup
        else if (ts.isCallExpression(parent) && ts.isStringLiteralLike(parent.arguments[0])) helper = true;
        else fromData = true;
      }
      ts.forEachChild(node, visit);
    };
    visit(parse(`${slug}.tsx`, code));
    return helper && !fromData;
  });
  assert.deepEqual(wrong.map(({ slug }) => slug), [], 'their people are all written into the markup, so the address goes there: src="/images/avatars/sofia-rossi.svg"');
});
