/**
 * Writes app/blocks/.generated/<slug>.tsx for every block: the one file its page shows and copies.
 * A page imports the sections and cards it is built from, and blocks share helpers and sample data
 * (app/blocks/library/_shared.tsx, _data.ts); lib/blocks/flatten.ts inlines all of that. The files
 * are type-checked with the rest of the app (`npm run typecheck`), so a copy that would not compile
 * fails the build.
 */

import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { BLOCKS } from '../app/blocks/blocks';
import { directParts, flattenBlock } from '../lib/blocks/flatten';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LIBRARY = resolve(ROOT, 'app/blocks/library');
const OUT = resolve(ROOT, 'app/blocks/.generated');

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const problems: string[] = [];
for (const block of BLOCKS) {
  const file = resolve(LIBRARY, `${block.slug}.tsx`);
  const imported = directParts(file);
  const listed = block.parts ?? [];
  if (imported.join() !== listed.join()) {
    problems.push(`${block.slug}: parts in blocks.ts [${listed.join(', ')}] differ from the file's imports [${imported.join(', ')}]`);
  }
  try {
    writeFileSync(resolve(OUT, `${block.slug}.tsx`), flattenBlock(file));
  } catch (error) {
    problems.push(`${block.slug}: ${(error as Error).message}`);
  }
}

// Every file in the library is a block or a shared module
const slugs = new Set(BLOCKS.map(b => b.slug));
for (const name of readdirSync(LIBRARY)) {
  const slug = name.replace(/\.tsx?$/, '');
  if (!slug.startsWith('_') && !slugs.has(slug)) problems.push(`${name} is in the library but not in blocks.ts`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Flattened ${BLOCKS.length} blocks into app/blocks/.generated`);
