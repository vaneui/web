// The icons in the docs' code: current lucide-react names, in the live demos, the visible code and the
// prose. Whether each demo compiles is checked by `npm run check:examples`. Run with:
//   npx tsx --test lib/docs/__tests__/docsIcons.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import * as React from 'react';
import * as charts from '@vaneui/charts';
import * as ui from '@vaneui/ui';
import { expandPage, findPageFiles, findPartialFiles } from '../../../scripts/lib/doc-pages.mjs';
import { extractFences } from '../../../scripts/lib/extract-fences.mjs';
import { extractFreeIdentifiers } from '../../../scripts/lib/extract-identifiers.mjs';
import { currentName, handDrawnIcons, iconImports, parse } from '../../__tests__/lucideIcons';

const DATA = path.resolve(__dirname, '../../../app/docs/data');
/** What a name in a demo means before it means an icon */
const OURS = new Set([ui, charts, React].flatMap((module) => Object.keys(module)));

/** `Home is House now` for an icon's old name, else undefined */
function outdated(name: string): string | undefined {
  const current = currentName(name);
  return current && name !== current && name !== `${current}Icon` && !OURS.has(name) ? `${name} is ${current} now` : undefined;
}

async function pages() {
  return [...await findPageFiles(DATA), ...await findPartialFiles(DATA)].map((file) => {
    const { source } = expandPage(readFileSync(file, 'utf8'), file, DATA);
    return { page: path.relative(DATA, file), source, ...extractFences(source) };
  });
}

test('the docs use the current names of the icons', async () => {
  const wrong = new Set<string>();
  for (const { page, source, setup, fences } of await pages()) {
    for (const { kind, body } of fences) {
      const names = [
        ...extractFreeIdentifiers(kind !== 'inline' && setup ? `${setup}\n${body}` : body),
        ...iconImports(parse('fence.tsx', body)).flatMap((i) => i.names.map(({ name }) => name)),
      ];
      for (const name of names) if (outdated(name)) wrong.add(`${page}: ${outdated(name)}`);
    }
    // In prose only names of two words: `Home` is also a key, and `Grid` a component family
    for (const [, name] of source.replace(/```[\s\S]*?```/g, '').matchAll(/`<?([A-Z][a-z]+[A-Z0-9]\w*)[^`]*`/g)) {
      if (outdated(name)) wrong.add(`${page}: ${outdated(name)}`);
    }
  }
  assert.deepEqual([...wrong], []);
});

test('no demo uses a company mark or draws an icon by hand', async () => {
  const wrong: string[] = [];
  for (const { page, fences } of await pages()) {
    for (const { kind, body } of fences.filter((fence) => fence.kind !== 'inline')) {
      // Lucide has no company marks, so a demo that uses one does not compile
      for (const mark of ['Codepen', 'GitHub']) if (new RegExp(`<${mark}\\b`).test(body)) wrong.push(`${page}: <${mark}> in a ${kind} fence`);
      if (handDrawnIcons(parse('fence.tsx', body)).length) wrong.push(`${page}: an <svg> icon in a ${kind} fence`);
    }
  }
  assert.deepEqual(wrong, []);
});
