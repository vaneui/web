// The browser tests in this folder skip on a machine without Chromium, but never in CI: there a
// skip means they did not run, and the keyboard walk's tests skipped in every CI run while the
// workflows installed Chromium after `npm test`. Each browser test file (a *.test.mjs here that
// loads Playwright or chromium.mjs, by any path) runs here in a child process with a Chromium path
// that does not exist, once as CI (GitHub Actions sets CI=true) and once as a local run.
//
// One rule keeps every browser test among those, and follows no import: under scripts/__tests__
// and lib, subfolders included, chromium.mjs (by any path) is loaded only by a *.test.mjs file of
// this folder, and Playwright only by ./chromium.mjs, whose skip fails in CI, and by such a test
// that loads chromium.mjs itself. Any other source file there that loads either (a helper in any
// folder, any lib file or lib test) fails here by name: a test that starts the browser through a
// helper would not be checked. What a file loads is read from its syntax tree, so no spelling
// hides it (a static or multi-line import in either quotes, `import()`, `require()`). Modules
// outside those folders are the code under test and are not read: their exports take a browser
// and start none (audit-site.mjs loads Playwright when imported, so audit-console.test.mjs does
// too, but it never starts a browser).
//
// A second rule holds for every script and every test: a browser is started with the kind of letters
// it draws (browserWith in ../interaction-audit.mjs). Without it the machine decides how wide a text
// is, and a check of a size passes on one machine and fails on another.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { browserWith } from '../interaction-audit.mjs';
import { inCI } from './chromium.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SELF = path.basename(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '../..');

/** Playwright's packages and their subpaths: playwright, playwright-core, @playwright/test, ... */
const PLAYWRIGHT = /^(?:playwright(?:-(?:core|chromium|firefox|webkit))?|@playwright\/[^/]+)(?:\/.*)?$/;
/** The browser helper by any path: ./chromium.mjs, ../__tests__/chromium.mjs, a file URL, ... */
const HELPER = /(?:^|[/\\])chromium\.mjs(?:[?#].*)?$/;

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
 * Whether a source file loads a module whose name matches `pattern` itself. A module loaded by a
 * name computed at run time counts when the file holds a matching string or a part of a template
 * that matches (`import(new URL('./chromium.mjs', import.meta.url).href)`,
 * ``import(`${import.meta.dirname}/chromium.mjs`)``): that over-detects a file that does both for
 * unrelated reasons, which then has to keep to the rule.
 * @param {string} source
 * @param {string} fileName
 * @param {RegExp} pattern PLAYWRIGHT or HELPER
 */
function loadsModule(source, fileName, pattern) {
  const modules = loadedModules(source, fileName);
  if (modules.some((name) => name !== null && pattern.test(name))) return true;
  if (!modules.includes(null)) return false;
  let named = false;
  /** @param {ts.Node} node */
  const visit = (node) => {
    // the text of a string, or of a template's head, middle or tail around its substitutions
    const text = ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)
      || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node) ? node.text : null;
    if (text !== null && pattern.test(text)) named = true;
    ts.forEachChild(node, visit);
  };
  visit(parse(source, fileName));
  return named;
}

/**
 * The source files of a folder, those of its subfolders included, node_modules aside
 * @param {string} dir
 * @returns {string[]}
 */
const sourcesIn = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const file = path.join(dir, entry.name);
  if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : sourcesIn(file);
  return /\.(?:[cm]?[jt]s|[jt]sx)$/.test(entry.name) ? [file] : [];
});

/**
 * The source files under scripts/__tests__ and lib (subfolders included, node_modules aside) that
 * load Playwright or chromium.mjs themselves, each with whether it may. Only a
 * scripts/__tests__/*.test.mjs file may load chromium.mjs, and only scripts/__tests__/chromium.mjs
 * and such a test that loads it may load Playwright. No import is followed.
 * @param {string} root the repository, or a tree laid out like it
 * @returns {{ file: string, allowed: boolean }[]} paths relative to root, sorted
 */
function browserLoaders(root) {
  return ['scripts/__tests__', 'lib'].flatMap((dir) => sourcesIn(path.join(root, dir))).flatMap((file) => {
    const source = fs.readFileSync(file, 'utf8');
    const helper = loadsModule(source, file, HELPER);
    if (!helper && !loadsModule(source, file, PLAYWRIGHT)) return [];
    const name = path.relative(root, file).split(path.sep).join('/');
    const isTest = /^scripts\/__tests__\/[^/]+\.test\.mjs$/.test(name);
    return [{ file: name, allowed: helper ? isTest : name === 'scripts/__tests__/chromium.mjs' }];
  }).sort((a, b) => (a.file < b.file ? -1 : 1));
}

/**
 * The test files of a folder (not of its subfolders, which `npm test` does not run) that drive a
 * browser: they load Playwright or chromium.mjs, by any path
 * @param {string} dir
 */
function browserTests(dir) {
  return fs.readdirSync(dir).filter((name) => name.endsWith('.test.mjs')).sort().filter((name) => {
    const source = fs.readFileSync(path.join(dir, name), 'utf8');
    return loadsModule(source, name, PLAYWRIGHT) || loadsModule(source, name, HELPER);
  });
}

/** What starts a browser in Playwright, or takes one over that something else started */
const STARTS = new Set(['launch', 'launchPersistentContext', 'launchServer', 'connectOverCDP']);

/**
 * Where a source file starts a browser, read from its syntax tree: each mention of one of STARTS as a
 * property (`chromium.launch(...)`, `chromium['launch']`, `const { launch } = chromium`), and whether it
 * asks for the kind of letters. It does when it is called with `browserWith(...)` as an argument, or with an
 * object that spreads it and sets no `args` of its own, which would replace those of browserWith. A kind that
 * is given on (`browserWith(letters)`) counts, since browserWith throws on any other than the two.
 * @param {string} source
 * @param {string} fileName
 * @returns {{ line: number, asks: boolean }[]}
 */
function browserStarts(source, fileName) {
  const sf = parse(source, fileName);
  /** @param {ts.Node} node */
  const isBrowserWith = (node) => ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'browserWith' && node.arguments.length === 1;
  /** @param {ts.Node} node */
  const asksFor = (node) => isBrowserWith(node) || (ts.isObjectLiteralExpression(node)
    && node.properties.some((property) => ts.isSpreadAssignment(property) && isBrowserWith(property.expression))
    && !node.properties.some((property) => !ts.isSpreadAssignment(property) && property.name?.getText(sf).replace(/['"]/g, '') === 'args'));
  /** @type {{ line: number, asks: boolean }[]} */
  const starts = [];
  /** @param {ts.Node} node @param {boolean} asks */
  const add = (node, asks) => starts.push({ line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1, asks });
  /** @param {ts.Node} node */
  const visit = (node) => {
    const name = ts.isPropertyAccessExpression(node) ? node.name.text
      : ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression) ? node.argumentExpression.text : null;
    if (name !== null && STARTS.has(name)) add(node, ts.isCallExpression(node.parent) && node.parent.expression === node && node.parent.arguments.some(asksFor));
    else if (ts.isBindingElement(node) && STARTS.has((node.propertyName ?? node.name).getText(sf))) add(node, false);
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return starts;
}

/** This folder's browser tests; this file loads ./chromium.mjs for inCI only */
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
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', path.join(here, file)], { env: childEnv, encoding: 'utf8', timeout: 120_000 });
  const count = (name) => Number(new RegExp(`^# ${name} (\\d+)$`, 'm').exec(result.stdout)?.[1]);
  const output = `${result.stdout}\n${result.stderr}`.slice(-4000);
  return { status: result.status, tests: count('tests'), fail: count('fail'), skipped: count('skipped'), output };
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
  'a dynamic import of a subpath built in a template with a substitution': 'const sub = "test";\nconst pw = await import(`playwright/${sub}`);',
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
  'a template with a substitution naming Playwright in a file that loads nothing by a computed name': 'const sub = "test";\nconst name = `playwright/${sub}`;\nimport { test } from "node:test";',
};

test('the browser test files are found', () => {
  assert.ok(BROWSER_TESTS.includes('keyboard-walk.test.mjs'), BROWSER_TESTS.join(', '));
  assert.ok(BROWSER_TESTS.includes('sidebar-check.test.mjs'), BROWSER_TESTS.join(', '));
});

test('under scripts/__tests__ and lib only the *.test.mjs files here load chromium.mjs, and only it and those of them that load it load Playwright', () => {
  const loaders = browserLoaders(ROOT);
  assert.ok(loaders.some((loader) => loader.file === 'scripts/__tests__/chromium.mjs'), loaders.map((loader) => loader.file).join(', '));
  const misplaced = loaders.filter((loader) => !loader.allowed).map((loader) => loader.file);
  assert.deepEqual(misplaced, [], `these files load Playwright or chromium.mjs outside a browser test of scripts/__tests__, so a browser they start is not checked here and can skip in CI unnoticed: load both only in a *.test.mjs file of scripts/__tests__, and start the browser there with launchChromium and skipWithoutChromium from ./chromium.mjs\n${misplaced.join('\n')}`);
});

test('every way of loading Playwright is found', () => {
  const missed = Object.entries(LOADS).filter(([, source]) => !loadsModule(source, 'sample.test.mjs', PLAYWRIGHT)).map(([form]) => form);
  assert.deepEqual(missed, []);
});

test('a test that only names Playwright in a comment, a string or a type does not load it', () => {
  const found = Object.entries(LOADS_NOTHING).filter(([, source]) => loadsModule(source, 'sample.test.mjs', PLAYWRIGHT)).map(([form]) => form);
  assert.deepEqual(found, []);
  // `import type` is removed when TypeScript runs, so it loads nothing; a value import still does
  assert.equal(loadsModule(`import type { Browser } from 'playwright';\nexport type { Page } from 'playwright';`, 'sample.test.ts', PLAYWRIGHT), false);
  assert.equal(loadsModule(`import { chromium, type Browser } from 'playwright';`, 'sample.test.ts', PLAYWRIGHT), true);
  // and this file, which names Playwright in its samples only
  assert.equal(loadsModule(fs.readFileSync(path.join(here, SELF), 'utf8'), SELF, PLAYWRIGHT), false);
});

test('the rule names every file that loads Playwright or chromium.mjs outside a browser test of this folder, whatever imports it, and checks every test here that loads either', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'browser-tests-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  // each file: what the rule says of it, and its source. 'allowed' or 'named': it loads Playwright or
  // chromium.mjs, and may or may not; 'checked': a test of the folder the child-process checks run on
  const files = {
    // allowed: the helper, and the tests of the folder that load it by any path
    'scripts/__tests__/chromium.mjs': ['allowed', `import { chromium } from 'playwright';\nexport const launchChromium = () => chromium.launch();`],
    'scripts/__tests__/both.test.mjs': ['allowed, checked', `import { chromium } from 'playwright';\nimport { launchChromium } from './chromium.mjs';`],
    'scripts/__tests__/helper-only.test.mjs': ['allowed, checked', `const { launchChromium } = await import("./chromium.mjs");`],
    'scripts/__tests__/other-path.test.mjs': ['allowed, checked', `import { launchChromium } from '../__tests__/chromium.mjs';`],
    'scripts/__tests__/subfolder-helper.test.mjs': ['allowed, checked', `import { open } from './helpers/pw.mjs';\nimport { launchChromium } from './chromium.mjs';`],
    'scripts/__tests__/template.test.mjs': ['allowed, checked', 'const { launchChromium } = await import(`${import.meta.dirname}/chromium.mjs`);'],
    // named for Playwright: a test without the helper, helpers in any folder and with any extension, lib files
    'scripts/__tests__/no-helper.test.mjs': ['named, checked', `import {\n  chromium,\n} from "playwright";`],
    'scripts/__tests__/helpers/pw.mjs': ['named', `import { chromium } from 'playwright';\nexport const open = () => chromium.launch();`],
    'scripts/__tests__/helpers/chromium.mjs': ['named', `export { chromium } from 'playwright';`],
    'scripts/__tests__/helpers/nested.test.mjs': ['named', `import { chromium } from 'playwright';\nimport { launchChromium } from '../chromium.mjs';`],
    'scripts/__tests__/mts.test.mjs': ['', `import { open } from './browser.mjs';`],
    'scripts/__tests__/browser.mts': ['named', `import { chromium } from 'playwright';\nexport const open = (): Promise<unknown> => chromium.launch();`],
    'scripts/__tests__/typescript.test.ts': ['named', `import { chromium } from 'playwright';\nimport { launchChromium } from './chromium.mjs';`],
    'lib/docs/__tests__/pw-helper.test.ts': ['', `import { open } from './pw.js';`],
    'lib/docs/__tests__/pw.ts': ['named', `import { chromium } from 'playwright';\nexport const open = () => chromium.launch();`],
    'lib/blocks/__tests__/render.test.tsx': ['', `import { Page } from './page';\nconst page = <Page />;`],
    'lib/blocks/__tests__/page.jsx': ['named', `export const Page = () => <div />;\nexport const open = async () => (await import('playwright')).chromium.launch();`],
    'lib/docs/__tests__/direct.test.ts': ['named', `import { chromium, type Browser } from 'playwright';`],
    'lib/docs/launch.cjs': ['named', `module.exports = () => require('playwright').chromium.launch();`],
    // named for chromium.mjs alone, by any path: helpers here and in a subfolder that start the browser for a test that is not checked, a lib test
    'scripts/__tests__/page.test.mjs': ['', `import { open } from './page-helper.mjs';`],
    'scripts/__tests__/page-helper.mjs': ['named', `import { launchChromium, skipWithoutChromium } from './chromium.mjs';\nexport const open = launchChromium;`],
    'scripts/__tests__/helpers/browser.mjs': ['named', `export const open = async () => (await import('../chromium.mjs?fresh')).launchChromium();`],
    'scripts/__tests__/helpers/url.mjs': ['named', `export const open = async () => (await import(new URL('../chromium.mjs', import.meta.url).href)).launchChromium();`],
    // a path built in a template with substitutions: the name is in its head, a middle part or its tail
    'scripts/__tests__/helpers/dirname.mjs': ['named', 'export const open = async () => (await import(`${import.meta.dirname}/chromium.mjs`)).launchChromium();'],
    'scripts/__tests__/helpers/fresh.mjs': ['named', 'export const open = async () => (await import(`../chromium.mjs?t=${Date.now()}`)).launchChromium();'],
    'scripts/__tests__/helpers/middle.mjs': ['named', 'const dir = import.meta.dirname;\nexport const open = async () => (await import(`${dir}/../chromium.mjs?t=${Date.now()}`)).launchChromium();'],
    'lib/docs/__tests__/dirname.test.ts': ['named', 'const { launchChromium } = require(`${__dirname}/chromium.mjs`);\nexport const open = launchChromium;'],
    'lib/seo/__tests__/browser.test.ts': ['named', `import { launchChromium } from '../../../scripts/__tests__/chromium.mjs';`],
    // not named: either named only in a comment or a string, a look-alike, a package's own files, code under test
    'scripts/__tests__/helpers/headless.mjs': ['', `// see ../chromium.mjs\nimport { name } from './headless-chromium.mjs';\nexport const file = '../chromium.mjs';`],
    'lib/docs/parse.ts': ['', `// npx playwright install chromium\nexport const parse = (source: string): string => source;`],
    'lib/node_modules/playwright/index.js': ['', `module.exports = require('playwright-core');`],
    'scripts/audit.mjs': ['', `import { chromium } from 'playwright';\nexport const audit = (browser) => browser;`],
    'scripts/__tests__/code-under-test.test.mjs': ['', `import { audit } from '../audit.mjs';`],
  };
  for (const [name, [, source]] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), source);
  }
  const loaders = new Map(browserLoaders(root).map((loader) => [loader.file, loader.allowed ? 'allowed' : 'named']));
  const checked = browserTests(path.join(root, 'scripts', '__tests__')).map((name) => `scripts/__tests__/${name}`);
  const said = Object.keys(files).map((name) => [name, [loaders.get(name), checked.includes(name) && 'checked'].filter(Boolean).join(', ')]);
  assert.deepEqual(Object.fromEntries(said), Object.fromEntries(Object.entries(files).map(([name, [expected]]) => [name, expected])));
});

// Starts of a browser: `true` for one that asks for the kind of letters it draws
const STARTED = {
  "await chromium.launch(browserWith('exact'));": [true],
  "await chromium.launch({ ...browserWith('rounded'), headless: false });": [true],
  "await chromium.launchPersistentContext(dir, browserWith('exact'));": [true],
  'export const open = (letters) => chromium.launch(browserWith(letters));': [true],
  'await chromium.launch();': [false],
  'await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });': [false],
  "await chromium.launch({ args: ['--font-render-hinting=none'] });": [false],
  "await chromium.launch({ ...browserWith('exact'), args: ['--no-sandbox'] });": [false],
  'await chromium.launch(browserWith());': [false],
  'await chromium.launch(options);': [false],
  "await playwright['chromium']['launch']();": [false],
  'await chromium?.launch();': [false],
  'const { launch } = chromium;': [false],
  'const { launch: start } = chromium;': [false],
  'export const start = chromium.launch.bind(chromium);': [false],
  "await firefox.launchServer({ port: 0 });": [false],
  "await chromium.connectOverCDP('http://localhost:9222');": [false],
  "await chromium.launch(browserWith('exact'));\nawait chromium.launch();": [true, false],
  "// chromium.launch()\nconst how = 'chromium.launch()'; const launch = 1; net.connect(port);": [],
};

test('every way of starting a browser is found, with whether it asks for the kind of letters', () => {
  const said = Object.keys(STARTED).map((source) => [source, browserStarts(source, 'sample.mjs').map(({ asks }) => asks)]);
  assert.deepEqual(Object.fromEntries(said), STARTED);
});

test('no browser of the audit or of a test leaves it to the machine how wide letters are', () => {
  // It takes pictures for a person to look at, on the machine of that person, and checks nothing
  const PICTURES = 'scripts/screenshot.ts';
  const starts = sourcesIn(path.join(ROOT, 'scripts')).flatMap((file) => {
    const name = path.relative(ROOT, file).split(path.sep).join('/');
    return browserStarts(fs.readFileSync(file, 'utf8'), file).map((start) => ({ ...start, file: name }));
  });
  const files = new Set(starts.map((start) => start.file));
  for (const file of ['scripts/audit-site.mjs', 'scripts/interaction-audit.mjs', 'scripts/__tests__/chromium.mjs']) assert.ok(files.has(file), `no browser start found in ${file}: ${[...files].join(', ')}`);
  const silent = starts.filter((start) => !start.asks && start.file !== PICTURES).map(({ file, line }) => `${file}:${line}`);
  assert.deepEqual(silent, [], `these start a browser that draws letters as the machine likes, so what it finds is true on this machine only: pass browserWith('exact') of scripts/interaction-audit.mjs\n${silent.join('\n')}`);
});

test('a browser is asked for one of the two kinds of letters, and never for none', () => {
  const [exact, rounded] = ['exact', 'rounded'].map((letters) => browserWith(letters).args);
  assert.ok(exact.includes('--font-render-hinting=none'), exact.join(' '));
  assert.ok(rounded.includes('--font-render-hinting=full'), rounded.join(' '));
  // A machine that draws the edges of letters in red and blue gave gray words a color
  for (const args of [exact, rounded]) assert.ok(args.includes('--disable-lcd-text'), args.join(' '));
  for (const kind of [undefined, '', 'medium', 'constructor']) assert.throws(() => browserWith(kind), /needs the kind of letters: exact or rounded/, String(kind));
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
