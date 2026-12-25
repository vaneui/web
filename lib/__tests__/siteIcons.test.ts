// One icon set on the whole site: lucide-react, imported by name. The icons of the blocks have their own
// test (lib/blocks/__tests__/icons.test.ts), the docs demos too (lib/docs/__tests__/docsIcons.test.ts).
// Run with:
//   npx tsx --test lib/__tests__/siteIcons.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import ts from 'typescript';
import { currentName, handDrawnIcons, iconImports, parse } from './lucideIcons';

const ROOT = resolve(__dirname, '../..');

/** `git grep` and `git ls-files` with files not added yet, so a new file counts before its commit */
function git(...args: string[]): string[] {
  const { status, stdout, stderr } = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  assert.ok(status === 0 || (status === 1 && !stderr), stderr);
  return stdout.split('\n').filter(Boolean);
}

const naming = (...paths: string[]) => git('grep', '-lI', '--untracked', 'react-feather', '--', ...paths);

// What installs the package or tells an agent it is there
const SETUP = ['package.json', 'package-lock.json', '.claude'];

test('no source file, docs page or note names react-feather', () => {
  assert.deepEqual(naming('.', ':!lib/__tests__/siteIcons.test.ts', ...SETUP.map((path) => `:!${path}`)), []);
  assert.match(readFileSync(resolve(ROOT, 'CLAUDE.md'), 'utf8'), /^- `lucide-react`/m, 'the stack list names lucide-react');
});

test('react-feather is not installed, and no agent file allows it', () => {
  assert.deepEqual(naming(...SETUP), []);
});

/** The site's own source files: app and lib without the blocks, tests and build output */
const site = git('ls-files', '--cached', '--others', '--exclude-standard', '--', 'app', 'lib')
  .filter((file) => /\.tsx?$/.test(file) && !/^app\/blocks\/library\/|__tests__\/|\.d\.ts$/.test(file) && ts.sys.fileExists(resolve(ROOT, file)))
  .map((file) => ({ file, source: parse(file, readFileSync(resolve(ROOT, file), 'utf8')) }));

test('the site imports its icons by name and by their current names, and only the playground loads the whole set', () => {
  const wrong: string[] = [];
  let files = 0;
  for (const { file, source } of site) {
    const imports = iconImports(source);
    if (imports.length) files++;
    if (file.startsWith('app/playground/')) continue;
    for (const { from, names, whole } of imports) {
      if (whole || from !== 'lucide-react') wrong.push(`${file}: loads more than the icons it uses from ${from}`);
      for (const { name } of names) {
        // `icons` and the like give undefined: `icons` holds every icon there is
        const current = currentName(name);
        if (!current) wrong.push(`${file}: ${name} is not an icon`);
        else if (name !== current && name !== `${current}Icon`) wrong.push(`${file}: ${name} is an old name of ${current}`);
      }
    }
    // The playground's modules bring its scope, and with it every icon
    if (/(?:from|import\()\s*['"][^'"]*playground\/(scope|compile|Preview|Playground)['"]/.test(source.text)) wrong.push(`${file}: imports the playground`);
  }
  assert.deepEqual(wrong, []);
  assert.ok(files >= 15, `${files} files of the site import icons from lucide-react`);
});

/** Drawings that are not interface icons: "file function-or-const" */
const STAYS_DRAWN: Record<string, string> = {
  'app/components/Logo.tsx Logo': "the site's logo",
  'app/components/og.tsx LogoMark': "the site's logo in the share images",
  'app/landing/frame.tsx GitHubMark': 'company mark',
  'app/landing/frame.tsx BrandMark': 'company marks',
};

test('the site draws no interface icon by hand', () => {
  const drawn = site.flatMap(({ file, source }) => handDrawnIcons(source)
    .filter(({ owner }) => !STAYS_DRAWN[`${file} ${owner}`])
    .map(({ owner, line }) => `${file}:${line} ${owner}`));
  assert.deepEqual(drawn, []);
});
