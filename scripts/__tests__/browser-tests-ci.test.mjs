// The browser tests in this folder skip on a machine without Chromium, but never in CI: there a
// skip means they did not run, and the keyboard walk's tests skipped in every CI run while the
// workflows installed Chromium after `npm test`. Each browser test file runs here in a child
// process with a Chromium path that does not exist, once as CI (GitHub Actions sets CI=true) and
// once as a local run.
//
// A browser test is found by what it loads, read from its syntax tree, so no spelling of the import
// hides it: every test file that loads Playwright (a static or multi-line import in either quotes,
// `import()`, `require()`), itself or through a module of this folder or its subfolders, must load
// ./chromium.mjs, whose skip fails in CI, and every test file that loads ./chromium.mjs runs the two
// checks below. No test under lib loads Playwright, itself or through a module of lib. Modules
// outside those folders are the code under test and are not followed: their exports take a browser
// and start none (audit-site.mjs loads Playwright when imported, so audit-console.test.mjs does
// too, but it never starts a browser).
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

/** The extensions tsx tries for a specifier without one, also on `index` for a folder */
const EXTENSIONS = ['.ts', '.tsx', '.mjs', '.js'];

/**
 * A module and every module inside `scope` (subfolders included) it loads through relative
 * imports, which may import each other. A specifier resolves as written, else with an extension,
 * else to the folder's index; one that names no file is not followed.
 * @param {string} file
 * @param {string} scope
 * @param {Set<string>} [seen]
 */
function reach(file, scope, seen = new Set()) {
  if (seen.has(file)) return seen;
  seen.add(file);
  for (const specifier of loadedModules(fs.readFileSync(file, 'utf8'), file)) {
    if (!specifier?.startsWith('.')) continue;
    const base = path.resolve(path.dirname(file), specifier);
    const target = [base, ...EXTENSIONS.map((ext) => base + ext), ...EXTENSIONS.map((ext) => path.join(base, `index${ext}`))]
      .find((candidate) => fs.statSync(candidate, { throwIfNoEntry: false })?.isFile());
    if (target && path.relative(scope, target).split(path.sep)[0] !== '..') reach(target, scope, seen);
  }
  return seen;
}

/**
 * The test files of a folder, each with what it loads through its own imports and the modules of
 * the folder and its subfolders it imports.
 * @param {string} dir
 * @returns {{ name: string, playwright: string[], helper: boolean }[]} `playwright`: the files that
 *   load Playwright themselves (./chromium.mjs aside), relative to the folder; `helper`: whether
 *   ./chromium.mjs is loaded
 */
function surveyTests(dir) {
  const helper = path.join(dir, 'chromium.mjs');
  return fs.readdirSync(dir).filter((name) => name.endsWith('.test.mjs')).sort().map((name) => {
    const files = [...reach(path.join(dir, name), dir)];
    return {
      name,
      playwright: files.filter((file) => file !== helper && loadsPlaywright(fs.readFileSync(file, 'utf8'), file)).map((file) => path.relative(dir, file)),
      helper: files.includes(helper),
    };
  });
}

/**
 * The test files under lib (in its __tests__ folders), each with the files that load Playwright:
 * itself and the modules of lib it imports
 * @param {string} lib
 * @returns {{ name: string, playwright: string[] }[]} paths relative to lib
 */
function surveyLib(lib) {
  /** @param {string} dir @returns {string[]} */
  const testFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : testFiles(file);
    return path.basename(dir) === '__tests__' && /\.test\.[cm]?[jt]sx?$/.test(entry.name) ? [file] : [];
  });
  return testFiles(lib).sort().map((file) => ({
    name: path.relative(lib, file),
    playwright: [...reach(file, lib)].filter((module) => loadsPlaywright(fs.readFileSync(module, 'utf8'), module)).map((module) => path.relative(lib, module)),
  }));
}

const SURVEY = surveyTests(here);

/** Every test file in this folder that drives a browser: it loads Playwright or ./chromium.mjs */
const BROWSER_TESTS = SURVEY
  .filter((file) => file.name !== SELF && (file.helper || file.playwright.length > 0))
  .map((file) => file.name);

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

test('every test file in this folder that loads Playwright loads ./chromium.mjs, which fails in CI without Chromium', () => {
  const missing = SURVEY.filter((file) => file.playwright.length > 0 && !file.helper)
    .map((file) => `${file.name} (Playwright from ${file.playwright.join(', ')})`);
  assert.deepEqual(missing, [], `these test files load Playwright without ./chromium.mjs, so in CI they can skip unnoticed: start the browser with launchChromium and skipWithoutChromium from ./chromium.mjs\n${missing.join('\n')}`);
});

test('no test under lib loads Playwright, itself or through the modules of lib it imports: a browser test goes in scripts/__tests__ with ./chromium.mjs', () => {
  const survey = surveyLib(path.join(ROOT, 'lib'));
  assert.ok(survey.length > 0, 'no test files found under lib');
  const loading = survey.filter((file) => file.playwright.length > 0)
    .map((file) => `lib/${file.name} (Playwright from ${file.playwright.map((module) => `lib/${module}`).join(', ')})`);
  assert.deepEqual(loading, []);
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

test('a test file loads Playwright or ./chromium.mjs through the modules of its folder and subfolders too, and a lib test through those of lib', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'browser-tests-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, 'scripts', '__tests__');
  const lib = path.join(root, 'lib');
  /** @param {string} base @param {Record<string, string>} files */
  const write = (base, files) => {
    for (const [name, source] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(base, name)), { recursive: true });
      fs.writeFileSync(path.join(base, name), source);
    }
  };
  // code under test outside the folder: it loads Playwright when imported but starts no browser
  write(root, { 'scripts/audit.mjs': `import { chromium } from 'playwright';\nexport const audit = (browser) => browser;` });
  await t.test('in scripts/__tests__, subfolders included', () => {
    write(dir, {
      'chromium.mjs': `import { chromium } from 'playwright';\nexport const launchChromium = () => chromium.launch();`,
      'helper-double-quotes.test.mjs': `import { launchChromium } from "./chromium.mjs";`,
      'helper-dynamic.test.mjs': `const { launchChromium } = await import('./chromium.mjs');`,
      'direct.test.mjs': `import {\n  chromium,\n} from "playwright";`,
      'both.test.mjs': `import { chromium } from 'playwright';\nimport { launchChromium } from './chromium.mjs';`,
      'own-helper.test.mjs': `import { page } from './page.mjs';`,
      'page.mjs': `import { first } from './cycle.mjs';\nexport const page = async () => (await import('playwright')).chromium.launch();`,
      'cycle.mjs': `import { page } from './page.mjs';\nexport const first = 1;`,
      'good-helper.test.mjs': `import { open } from './browser.mjs';`,
      'browser.mjs': `import { launchChromium } from './chromium.mjs';\nexport const open = launchChromium;`,
      'other-folder.test.mjs': `import { launchChromium } from '../chromium.mjs';`,
      'plain.test.mjs': `// npx playwright install chromium\nconst step = 'npx playwright install';\nimport { thing } from './missing.mjs';`,
      'subfolder-helper.test.mjs': `import { open } from './helpers/pw.mjs';`,
      'helpers/pw.mjs': `import { chromium } from 'playwright';\nexport const open = () => chromium.launch();`,
      'subfolder-good-helper.test.mjs': `import { open } from './helpers/browser.mjs';`,
      'helpers/browser.mjs': `import { launchChromium } from '../chromium.mjs';\nexport const open = launchChromium;`,
      'code-under-test.test.mjs': `import { audit } from '../audit.mjs';`,
    });
    assert.deepEqual(surveyTests(dir), [
      { name: 'both.test.mjs', playwright: ['both.test.mjs'], helper: true },
      { name: 'code-under-test.test.mjs', playwright: [], helper: false },
      { name: 'direct.test.mjs', playwright: ['direct.test.mjs'], helper: false },
      { name: 'good-helper.test.mjs', playwright: [], helper: true },
      { name: 'helper-double-quotes.test.mjs', playwright: [], helper: true },
      { name: 'helper-dynamic.test.mjs', playwright: [], helper: true },
      { name: 'other-folder.test.mjs', playwright: [], helper: false },
      { name: 'own-helper.test.mjs', playwright: ['page.mjs'], helper: false },
      { name: 'plain.test.mjs', playwright: [], helper: false },
      { name: 'subfolder-good-helper.test.mjs', playwright: [], helper: true },
      { name: 'subfolder-helper.test.mjs', playwright: ['helpers/pw.mjs'], helper: false },
    ]);
  });
  await t.test('under lib, through modules of lib named without an extension or by their folder', () => {
    // lib tests run under tsx, so a specifier may leave out the extension or name a folder's index
    write(lib, {
      'docs/__tests__/extensionless.test.ts': `import { open } from './pw-helper';`,
      'docs/__tests__/pw-helper.ts': `import { chromium } from 'playwright';\nexport const open = () => chromium.launch();`,
      'docs/__tests__/index.test.ts': `import { browser } from '../browser';`,
      'docs/browser/index.js': `export { chromium as browser } from 'playwright';`,
      'docs/__tests__/chain.test.tsx': `import { Page } from './page';\nconst page = <Page />;`,
      'docs/__tests__/page.tsx': `import { launch } from '../launch';\nexport const Page = () => <div>{String(launch)}</div>;`,
      'docs/launch.mjs': `export const launch = async () => (await import('playwright')).chromium.launch();`,
      'docs/__tests__/plain.test.ts': `import { parse } from '../parse';\nimport { stub } from './stub.mjs';\nimport { missing } from './missing';`,
      'docs/parse.ts': `// npx playwright install chromium\nexport const parse = (source: string) => source;`,
      'docs/__tests__/stub.mjs': `export const stub = 'playwright';`,
      'seo/__tests__/code-under-test.test.ts': `import { audit } from '../../../scripts/audit.mjs';`,
    });
    assert.deepEqual(surveyLib(lib), [
      { name: 'docs/__tests__/chain.test.tsx', playwright: ['docs/launch.mjs'] },
      { name: 'docs/__tests__/extensionless.test.ts', playwright: ['docs/__tests__/pw-helper.ts'] },
      { name: 'docs/__tests__/index.test.ts', playwright: ['docs/browser/index.js'] },
      { name: 'docs/__tests__/plain.test.ts', playwright: [] },
      { name: 'seo/__tests__/code-under-test.test.ts', playwright: [] },
    ]);
  });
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
