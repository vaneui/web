// The browser tests in this folder skip on a machine without Chromium, but never in CI: there a
// skip means they did not run, and the keyboard walk's tests skipped in every CI run while the
// workflows installed Chromium after `npm test`. Each browser test file (a *.test.mjs here that
// loads Playwright or imports ./chromium.mjs) runs here in a child process with a Chromium path
// that does not exist, once as CI (GitHub Actions sets CI=true) and once as a local run.
//
// One rule keeps every browser test among those, and follows no import: under scripts/__tests__
// and lib, subfolders included, Playwright is loaded only by ./chromium.mjs, whose skip fails in
// CI, and by a *.test.mjs file of this folder that imports ./chromium.mjs itself. Any other source
// file there that loads it (a helper in any folder, any lib file or lib test) fails here by name.
// What a file loads is read from its syntax tree, so no spelling hides it (a static or multi-line
// import in either quotes, `import()`, `require()`). Modules outside those folders are the code
// under test and are not read: their exports take a browser and start none (audit-site.mjs loads
// Playwright when imported, so audit-console.test.mjs does too, but it never starts a browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { inCI } from './chromium.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SELF = path.basename(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '../..');

/** Playwright's packages and their subpaths: playwright, playwright-core, @playwright/test, ... */
const PLAYWRIGHT = /^(?:playwright(?:-(?:core|chromium|firefox|webkit))?|@playwright\/[^/]+)(?:\/.*)?$/;

/**
 * The syntax tree of a module
 * @param {string} source
 * @param {string} fileName its extension decides JavaScript, TypeScript or TSX
 */
function parse(source, fileName) {
  const kind = /\.tsx$/.test(fileName) ? ts.ScriptKind.TSX : /\.[cm]?ts$/.test(fileName) ? ts.ScriptKind.TS : ts.ScriptKind.JS;
  return ts.createSourceFile(fileName, source, { languageVersion: ts.ScriptTarget.Latest, impliedNodeFormat: ts.ModuleKind.ESNext }, true, kind);
}

/**
 * The modules a source file loads, read from its syntax tree, so a comment, a string, a template
 * holding sample source or a JSDoc type names none: static imports and re-exports (not `import
 * type`), `import()`, and `require()`, also under another name from `createRequire` or called on
 * its result. A specifier that is not a literal is listed as null.
 * @param {string} source
 * @param {string} fileName
 * @returns {(string | null)[]}
 */
function loadedModules(source, fileName) {
  const sf = parse(source, fileName);
  /** @param {ts.Node | undefined} node */
  const literal = (node) => (node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : null);
  /** @param {ts.Node} node a call of createRequire, module.createRequire, ... */
  const isCreateRequire = (node) => ts.isCallExpression(node)
    && (ts.isIdentifier(node.expression) ? node.expression : ts.isPropertyAccessExpression(node.expression) ? node.expression.name : null)?.text === 'createRequire';
  const requireNames = new Set(['require']);
  /** @type {(string | null)[]} */
  const found = [];
  /** @type {{ name: string, specifier: string | null }[]} */
  const calls = [];
  /** @param {ts.Node} node */
  const visit = (node) => {
    if (ts.isImportDeclaration(node)) {
      if (!node.importClause?.isTypeOnly) found.push(literal(node.moduleSpecifier));
    } else if (ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier && !node.isTypeOnly) found.push(literal(node.moduleSpecifier));
    } else if (ts.isImportEqualsDeclaration(node)) {
      if (ts.isExternalModuleReference(node.moduleReference) && !node.isTypeOnly) found.push(literal(node.moduleReference.expression));
    } else if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && isCreateRequire(node.initializer)) {
      requireNames.add(node.name.text);
    } else if (ts.isCallExpression(node)) {
      const callee = node.expression;
      if (callee.kind === ts.SyntaxKind.ImportKeyword || isCreateRequire(callee)) found.push(literal(node.arguments[0]));
      else if (ts.isIdentifier(callee)) calls.push({ name: callee.text, specifier: literal(node.arguments[0]) });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return [...found, ...calls.filter((call) => requireNames.has(call.name)).map((call) => call.specifier)];
}

/**
 * Whether a source file loads Playwright itself. A module loaded by a name computed at run time
 * counts as Playwright when the file names a Playwright package in a string: that over-detects a
 * file that does both for unrelated reasons, which then has to load ./chromium.mjs.
 * @param {string} source
 * @param {string} fileName
 */
function loadsPlaywright(source, fileName) {
  const modules = loadedModules(source, fileName);
  if (modules.some((name) => name !== null && PLAYWRIGHT.test(name))) return true;
  if (!modules.includes(null)) return false;
  const sf = parse(source, fileName);
  let named = false;
  /** @param {ts.Node} node */
  const visit = (node) => {
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && PLAYWRIGHT.test(node.text)) named = true;
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return named;
}

/**
 * The source files under scripts/__tests__ and lib (subfolders included, node_modules aside) that
 * load Playwright themselves, each with whether it may: only scripts/__tests__/chromium.mjs and a
 * scripts/__tests__/*.test.mjs file that imports ./chromium.mjs. No import is followed.
 * @param {string} root the repository, or a tree laid out like it
 * @returns {{ file: string, allowed: boolean }[]} paths relative to root, sorted
 */
function playwrightLoaders(root) {
  /** @param {string} dir @returns {string[]} */
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : walk(file);
    return /\.(?:[cm]?[jt]s|[jt]sx)$/.test(entry.name) ? [file] : [];
  });
  return ['scripts/__tests__', 'lib'].flatMap((dir) => walk(path.join(root, dir))).flatMap((file) => {
    const source = fs.readFileSync(file, 'utf8');
    if (!loadsPlaywright(source, file)) return [];
    const name = path.relative(root, file).split(path.sep).join('/');
    const allowed = name === 'scripts/__tests__/chromium.mjs'
      || (/^scripts\/__tests__\/[^/]+\.test\.mjs$/.test(name) && loadedModules(source, file).includes('./chromium.mjs'));
    return [{ file: name, allowed }];
  }).sort((a, b) => (a.file < b.file ? -1 : 1));
}

/**
 * The test files of a folder (not of its subfolders, which `npm test` does not run) that drive a
 * browser: they load Playwright or import ./chromium.mjs
 * @param {string} dir
 */
function browserTests(dir) {
  return fs.readdirSync(dir).filter((name) => name.endsWith('.test.mjs')).sort().filter((name) => {
    const source = fs.readFileSync(path.join(dir, name), 'utf8');
    return loadsPlaywright(source, name) || loadedModules(source, name).includes('./chromium.mjs');
  });
}

/** This folder's browser tests; this file imports ./chromium.mjs for inCI only */
const BROWSER_TESTS = browserTests(here).filter((name) => name !== SELF);

/**
 * Runs one test file with Node's test runner, with no Chromium to start, and counts its results.
 * @param {string} file
 * @param {Record<string, string | undefined>} env variables to set (undefined: unset)
 */
function runWithoutChromium(t, file, env) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'no-chromium-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const childEnv = { ...process.env, ...env, CHROMIUM_PATH: path.join(dir, 'chrome') };
  // set by the test runner around this file; the child must run as a test runner of its own
  delete childEnv.NODE_TEST_CONTEXT;
  for (const [key, value] of Object.entries(childEnv)) if (value === undefined) delete childEnv[key];
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', path.join(here, file)], {
    env: childEnv,
    encoding: 'utf8',
    timeout: 120_000,
  });
  const count = (name) => Number(new RegExp(`^# ${name} (\\d+)$`, 'm').exec(result.stdout)?.[1]);
  return {
    status: result.status,
    tests: count('tests'),
    fail: count('fail'),
    skipped: count('skipped'),
    output: `${result.stdout}\n${result.stderr}`.slice(-4000),
  };
}

// Each way a test can load Playwright, and look-alikes that load nothing
const LOADS = {
  'a static import in single quotes': `import { chromium } from 'playwright';`,
  'a static import in double quotes': `import { chromium } from "playwright";`,
  'a static import without a semicolon': `import { chromium } from 'playwright'\nconst x = 1;`,
  'an indented static import': `  import { chromium } from 'playwright';`,
  'a multi-line import': `import {\n  chromium,\n  firefox,\n} from 'playwright';`,
  'a namespace import': `import * as pw from "playwright";`,
  'an import for its side effects': `import 'playwright';`,
  'an import of playwright-core': `import { chromium } from 'playwright-core';`,
  'an import of @playwright/test': `import { test, expect } from '@playwright/test';`,
  'an import of a subpath': `import { test } from 'playwright/test';`,
  'a re-export': `export { chromium } from 'playwright';`,
  'a dynamic import at the top level': `const { chromium } = await import('playwright');`,
  'a dynamic import in double quotes inside a function': `export async function open() {\n  const { chromium } = await import("playwright");\n  return chromium.launch();\n}`,
  'a dynamic import with a template literal': 'const pw = await import(`playwright`);',
  'a dynamic import split over lines': `const pw = await import(\n  'playwright'\n);`,
  'require from createRequire': `import { createRequire } from 'node:module';\nconst require = createRequire(import.meta.url);\nconst { chromium } = require('playwright');`,
  'require under another name': `import { createRequire } from 'node:module';\nconst load = createRequire(import.meta.url);\nconst { chromium } = load("playwright");`,
  'the function createRequire returns, called at once': `import module from 'node:module';\nconst { chromium } = module.createRequire(import.meta.url)('playwright');`,
  'a dynamic import of a computed name (over-detected on purpose)': `const name = 'playwright';\nconst pw = await import(name);`,
};
const LOADS_NOTHING = {
  'a line comment': `// run npx playwright install chromium first\nimport { test } from 'node:test';`,
  'a block comment holding an import': `/*\nimport { chromium } from 'playwright';\n*/\nimport { test } from 'node:test';`,
  'a JSDoc type': `/** @type {import('playwright').Browser | undefined} */\nlet browser;`,
  'a string': `const step = 'npx playwright install --with-deps chromium';\nconst name = 'playwright';`,
  'a template holding sample source': `const sample = \`\nimport { chromium } from 'playwright';\nconst pw = await import('playwright');\n\`;`,
  'require.resolve, which loads nothing': `import { createRequire } from 'node:module';\nconst require = createRequire(import.meta.url);\nconst file = require.resolve('playwright');`,
  'a call of another function with the name': `const pkg = lookup('playwright');`,
  'a package with a name like it': `import { AxeBuilder } from '@axe-core/playwright';\nimport x from 'playwrights';`,
  'a dynamic import of a computed name in a file that never names Playwright': `const pw = await import(process.env.MODULE);`,
};

test('the browser test files are found', () => {
  assert.ok(BROWSER_TESTS.includes('keyboard-walk.test.mjs'), BROWSER_TESTS.join(', '));
  assert.ok(BROWSER_TESTS.includes('sidebar-check.test.mjs'), BROWSER_TESTS.join(', '));
});

test('under scripts/__tests__ and lib only ./chromium.mjs and the *.test.mjs files here that import it load Playwright', () => {
  const loaders = playwrightLoaders(ROOT);
  assert.ok(loaders.some((loader) => loader.file === 'scripts/__tests__/chromium.mjs'), loaders.map((loader) => loader.file).join(', '));
  const misplaced = loaders.filter((loader) => !loader.allowed).map((loader) => loader.file);
  assert.deepEqual(misplaced, [], `these files load Playwright outside a browser test of scripts/__tests__, so a browser they start is not checked here and can skip in CI unnoticed: load Playwright only in the test file, and start the browser there with launchChromium and skipWithoutChromium from ./chromium.mjs\n${misplaced.join('\n')}`);
});

test('every way of loading Playwright is found', () => {
  const missed = Object.entries(LOADS).filter(([, source]) => !loadsPlaywright(source, 'sample.test.mjs')).map(([form]) => form);
  assert.deepEqual(missed, []);
});

test('a test that only names Playwright in a comment, a string or a type does not load it', () => {
  const found = Object.entries(LOADS_NOTHING).filter(([, source]) => loadsPlaywright(source, 'sample.test.mjs')).map(([form]) => form);
  assert.deepEqual(found, []);
  // `import type` is removed when TypeScript runs, so it loads nothing; a value import still does
  assert.equal(loadsPlaywright(`import type { Browser } from 'playwright';\nexport type { Page } from 'playwright';`, 'sample.test.ts'), false);
  assert.equal(loadsPlaywright(`import { chromium, type Browser } from 'playwright';`, 'sample.test.ts'), true);
  // and this file, which names Playwright in its samples only
  assert.equal(loadsPlaywright(fs.readFileSync(path.join(here, SELF), 'utf8'), SELF), false);
});

test('the rule names every file that loads Playwright outside ./chromium.mjs and a browser test of this folder, whatever imports it', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'browser-tests-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const files = {
    // allowed: the helper and a test that loads it
    'scripts/__tests__/chromium.mjs': `import { chromium } from 'playwright';\nexport const launchChromium = () => chromium.launch();`,
    'scripts/__tests__/both.test.mjs': `import { chromium } from 'playwright';\nimport { launchChromium } from './chromium.mjs';`,
    'scripts/__tests__/helper-only.test.mjs': `const { launchChromium } = await import("./chromium.mjs");`,
    // reported: a test without the helper, helpers in any folder and with any extension, lib files
    'scripts/__tests__/no-helper.test.mjs': `import {\n  chromium,\n} from "playwright";`,
    'scripts/__tests__/subfolder-helper.test.mjs': `import { open } from './helpers/pw.mjs';\nimport { launchChromium } from './chromium.mjs';`,
    'scripts/__tests__/helpers/pw.mjs': `import { chromium } from 'playwright';\nexport const open = () => chromium.launch();`,
    'scripts/__tests__/helpers/chromium.mjs': `export { chromium } from 'playwright';`,
    'scripts/__tests__/helpers/nested.test.mjs': `import { chromium } from 'playwright';\nimport { launchChromium } from '../chromium.mjs';`,
    'scripts/__tests__/mts.test.mjs': `import { open } from './browser.mjs';`,
    'scripts/__tests__/browser.mts': `import { chromium } from 'playwright';\nexport const open = (): Promise<unknown> => chromium.launch();`,
    'scripts/__tests__/typescript.test.ts': `import { chromium } from 'playwright';\nimport { launchChromium } from './chromium.mjs';`,
    'lib/docs/__tests__/pw-helper.test.ts': `import { open } from './pw.js';`,
    'lib/docs/__tests__/pw.ts': `import { chromium } from 'playwright';\nexport const open = () => chromium.launch();`,
    'lib/blocks/__tests__/render.test.tsx': `import { Page } from './page';\nconst page = <Page />;`,
    'lib/blocks/__tests__/page.jsx': `export const Page = () => <div />;\nexport const open = async () => (await import('playwright')).chromium.launch();`,
    'lib/docs/__tests__/direct.test.ts': `import { chromium, type Browser } from 'playwright';`,
    'lib/docs/launch.cjs': `module.exports = () => require('playwright').chromium.launch();`,
    // not reported: Playwright named only in a comment, a package's own files, code under test
    'lib/docs/parse.ts': `// npx playwright install chromium\nexport const parse = (source: string): string => source;`,
    'lib/node_modules/playwright/index.js': `module.exports = require('playwright-core');`,
    'scripts/audit.mjs': `import { chromium } from 'playwright';\nexport const audit = (browser) => browser;`,
    'scripts/__tests__/code-under-test.test.mjs': `import { audit } from '../audit.mjs';`,
  };
  for (const [name, source] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), source);
  }
  const loaders = playwrightLoaders(root);
  assert.deepEqual(loaders.filter((loader) => loader.allowed).map((loader) => loader.file), ['scripts/__tests__/both.test.mjs', 'scripts/__tests__/chromium.mjs']);
  assert.deepEqual(loaders.filter((loader) => !loader.allowed).map((loader) => loader.file), [
    'lib/blocks/__tests__/page.jsx',
    'lib/docs/__tests__/direct.test.ts',
    'lib/docs/__tests__/pw.ts',
    'lib/docs/launch.cjs',
    'scripts/__tests__/browser.mts',
    'scripts/__tests__/helpers/chromium.mjs',
    'scripts/__tests__/helpers/nested.test.mjs',
    'scripts/__tests__/helpers/pw.mjs',
    'scripts/__tests__/no-helper.test.mjs',
    'scripts/__tests__/typescript.test.ts',
  ]);
  // the child-process checks run on the tests of the folder itself that load Playwright or ./chromium.mjs
  assert.deepEqual(browserTests(path.join(root, 'scripts', '__tests__')), ['both.test.mjs', 'helper-only.test.mjs', 'no-helper.test.mjs', 'subfolder-helper.test.mjs']);
});

test('CI is a CI variable set to anything but empty, 0 or false', () => {
  for (const value of ['true', '1', 'yes', 'TRUE']) assert.equal(inCI({ CI: value }), true, value);
  for (const value of [undefined, '', '0', 'false', 'False']) assert.equal(inCI({ CI: value }), false, String(value));
});

for (const file of BROWSER_TESTS) {
  test(`${file} fails in CI when Chromium does not start, instead of skipping`, { timeout: 150_000 }, (t) => {
    const run = runWithoutChromium(t, file, { CI: 'true' });
    assert.ok(run.tests > 0, `no tests counted\n${run.output}`);
    assert.equal(run.skipped, 0, `tests were skipped in CI\n${run.output}`);
    assert.equal(run.fail, run.tests, `not every test failed\n${run.output}`);
    assert.notEqual(run.status, 0);
    assert.match(run.output, /Chromium did not start/);
  });

  test(`${file} skips its tests on a machine without Chromium`, { timeout: 150_000 }, (t) => {
    const run = runWithoutChromium(t, file, { CI: undefined });
    assert.ok(run.tests > 0, `no tests counted\n${run.output}`);
    assert.equal(run.skipped, run.tests, `not every test was skipped\n${run.output}`);
    assert.equal(run.status, 0, run.output);
  });
}
