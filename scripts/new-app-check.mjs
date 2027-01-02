// Opens every block and docs sample in a new Next.js app, set up as our guide says. Options: --only, --dir.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import ts from 'typescript';
import { isBrowserCode, packagesOf, stylesOf } from '../lib/blocks/needs.ts';
import { expandPage, findPageFiles } from './lib/doc-pages.mjs';
import { emitWrapper } from './lib/emit-wrapper.mjs';
import { extractFences } from './lib/extract-fences.mjs';
import { extractFreeIdentifiers } from './lib/extract-identifiers.mjs';
import { loadSymbolTables } from './lib/load-symbol-tables.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'app/docs/data');
const GENERATED = path.join(ROOT, 'app/blocks/.generated');
const PUBLIC = path.join(ROOT, 'public');
const GUIDE = path.join(DATA, 'getting-started/nextjs.md');
const SITE = 'https://vaneui.com';

/** What the pages import; the test compares it with them */
export const APP_PACKAGES = ['@vaneui/ui@latest', '@vaneui/md@latest', '@vaneui/charts@latest', 'lucide-react@latest'];

/** In each app this script makes: it empties `app/blocks` and `app/docs`, so it takes no other folder */
const MARKER = '.made-by-new-app-check';
const TABS = 5;
const PAGE_TIMEOUT = 60_000;
const SERVER_TIMEOUT = 120_000;
/** A build stops at the first page that fails, which is then left out of the next one */
const MAX_BUILDS = 12;

/**
 * @typedef {{ path: string, files: Record<string, string> }} Page its route, and its files by their path in the app
 * @typedef {{ page: string, mode: string, error: string }} Finding
 * @typedef {{ status: number | null, pageErrors: string[], console: { type: string, text: string, url: string }[], overlay: string | null, unstyled?: boolean }} Opened
 */

/* ---------- Arguments ---------- */

/** @param {string[]} argv */
export function parseCheckArgs(argv) {
  const { values } = parseArgs({ args: argv, options: { only: { type: 'string' }, dir: { type: 'string' } } });
  const only = values.only?.split(',').map((slug) => slug.trim()).filter(Boolean) ?? null;
  if (only && !only.length) throw new Error('--only needs at least one slug');
  return { only, dir: values.dir ?? null };
}

const slugOf = (page) => path.posix.basename(page.path);

/**
 * @param {Page[]} pages
 * @param {string[] | null} only slugs; a block and a docs page can share one
 */
export function selectPages(pages, only) {
  if (!only) return pages;
  const unknown = only.filter((slug) => !pages.some((page) => slugOf(page) === slug));
  if (unknown.length) throw new Error(`No block and no docs page with a demo is called ${unknown.join(', ')}`);
  return pages.filter((page) => only.includes(slugOf(page)));
}

/* ---------- The app, from the guide ---------- */

/** The stylesheet and the root layout that the Next.js guide gives its readers */
export function readGuide(markdown) {
  const fences = [...markdown.matchAll(/^```(\w+)[^\n]*\n([\s\S]*?)^```/gm)].map(([, language, body]) => ({ language, body }));
  const css = fences.find(({ language, body }) => language === 'css' && body.includes('@import "tailwindcss"'))?.body;
  const layout = fences.find(({ language, body }) => language === 'tsx' && body.includes('function RootLayout'))?.body;
  if (!css) throw new Error('nextjs.md no longer shows the contents of app/globals.css');
  if (!layout) throw new Error('nextjs.md no longer shows a RootLayout for app/layout.tsx');
  return { css, layout };
}

/** The guide's stylesheet with the lines that block pages add to it, right after its own imports */
export function appCss(css, styles) {
  const lines = css.split('\n');
  const last = lines.findLastIndex((line) => line.startsWith('@import'));
  return lines.toSpliced(last + 1, 0, ...styles.map((style) => `@import "${style}";`)).join('\n');
}

/** For npx. The flags are the guide's; the others answer what create-next-app would ask. */
export const createAppArgs = (dir) => ['--yes', 'create-next-app@latest', dir, '--typescript', '--tailwind', '--app', '--no-src-dir', '--use-npm', '--disable-git', '--yes'];

/* ---------- The pages ---------- */

const parsed = (source) => ts.createSourceFile('file.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

/** The component a file exports last, after the parts and constants it is made of: `default`, its name, or undefined */
function exportedComponent(source) {
  const names = parsed(source).statements.flatMap((statement) => {
    if (ts.isExportAssignment(statement)) return ['default'];
    const modifiers = (ts.canHaveModifiers(statement) && ts.getModifiers(statement)) || [];
    const has = (kind) => modifiers.some((modifier) => modifier.kind === kind);
    if (!has(ts.SyntaxKind.ExportKeyword) || !(ts.isFunctionDeclaration(statement) || ts.isVariableStatement(statement))) return [];
    if (has(ts.SyntaxKind.DefaultKeyword)) return ['default'];
    return ts.isVariableStatement(statement) ? statement.declarationList.declarations.map(({ name }) => name.getText()) : [statement.name.text];
  });
  // `FREE_SHIPPING` is a number
  return names.includes('default') ? 'default' : names.findLast((name) => /^[A-Z]\w*[a-z]/.test(name));
}

/**
 * A server page that draws each file once, under the others.
 * @param {string} route
 * @param {{ name: string, source: string }[]} files
 * @returns {Page}
 */
function pageOf(route, files) {
  const parts = files.map(({ name, source }, i) => {
    const component = exportedComponent(source);
    if (!component) throw new Error(`${route}: ${name}.tsx exports no component`);
    const drawn = component === 'default' ? `Sample${i + 1}` : component;
    return { drawn, line: `import ${component === 'default' ? drawn : `{ ${component} }`} from './${name}';` };
  });
  const page = `${parts.map(({ line }) => line).join('\n')}

export default function Page() {
  return (
    <main>
${parts.map(({ drawn }) => `      <${drawn} />`).join('\n')}
    </main>
  );
}
`;
  const at = `app${route}`;
  return { path: route, files: { [`${at}/page.tsx`]: page, ...Object.fromEntries(files.map(({ name, source }) => [`${at}/${name}.tsx`, source])) } };
}

/**
 * The file is not named after its block: Next.js gives `loading.tsx` and `not-found.tsx` next to a page a meaning.
 * @param {string} slug
 * @param {string} code the file a block's page copies
 */
export const blockPage = (slug, code) => pageOf(`/blocks/${slug}`, [{ name: 'block', source: code }]);

let symbolTables;

/** The file a reader makes of a demo: a whole file as it is, a piece of JSX in a component with its imports */
function sampleFile(slug, setup, { body, line }, idx) {
  if (parsed(body).statements.some((statement) => ts.isImportDeclaration(statement) || ts.isExportAssignment(statement)
    || (ts.canHaveModifiers(statement) && ts.getModifiers(statement)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword)))) return `${body}\n`;
  const source = emitWrapper({
    slug, idx, body, setupBody: setup, standalone: true, mdSourcePath: `${slug}.md`, mdLine: line,
    identifiers: extractFreeIdentifiers(setup ? `${setup}\n${body}` : body), symbolTables: symbolTables ??= loadSymbolTables(),
  });
  // Not for a Tooltip or a Menu: a reader of the docs is not told that they need the line
  return isBrowserCode(source) ? `'use client';\n\n${source}` : source;
}

/**
 * @param {string} markdown the page's text, with its includes expanded
 * @returns {Page | null} null for a page without a demo
 */
export function docsPage(slug, markdown) {
  const { setup, fences } = extractFences(markdown);
  const files = fences.filter(({ kind }) => kind === 'demo').map((fence, i) => ({ name: `sample-${i + 1}`, source: sampleFile(slug, setup, fence, i) }));
  return files.length ? pageOf(`/docs/${slug}`, files) : null;
}

/** Every block and every docs page with a demo */
export async function collectPages() {
  if (!fs.existsSync(GENERATED)) throw new Error('The code of the blocks is not there: run npm run build:blocks');
  const blocks = fs.readdirSync(GENERATED).filter((file) => file.endsWith('.tsx')).sort()
    .map((file) => blockPage(file.slice(0, -4), fs.readFileSync(path.join(GENERATED, file), 'utf8')));
  const docs = (await findPageFiles(DATA)).sort()
    .map((file) => docsPage(path.basename(file, '.md'), expandPage(fs.readFileSync(file, 'utf8'), file, DATA).source));
  return [...blocks, ...docs.filter((page) => page !== null)];
}

/* ---------- Findings ---------- */

const MISSING = /Failed to load resource/;
/** The avatar page shows what a picture that does not load looks like */
const MISSING_ON_PURPOSE = '/missing-photo.png';
/** React's words in development, and its codes in a build */
const HYDRATION = /hydrat|did(?:n't| not) match|Minified React error #(418|419|42[1-5])\b/i;

/**
 * @param {string} page
 * @param {string} mode
 * @param {Opened} opened
 * @returns {Finding[]}
 */
export function pageFindings(page, mode, { status, pageErrors, console: messages, overlay, unstyled }) {
  const kind = (what, text) => `${HYDRATION.test(text) ? 'hydration' : what} error: ${text}`;
  const errors = [
    ...(status === 200 ? [] : [status === null ? 'no answer from the server' : `HTTP status ${status}`]),
    ...pageErrors.map((text) => kind('page', text)),
    ...messages.filter(({ type, text, url }) => type === 'error' && !(MISSING.test(text) && URL.parse(url)?.pathname === MISSING_ON_PURPOSE))
      .map(({ text, url }) => kind('console', MISSING.test(text) ? `${text} ${url}` : text)),
    ...(overlay === null ? [] : [`error overlay: ${overlay}`]),
    ...(unstyled ? ['no styles: a button has no padding, so the CSS lines of the guide do not work'] : []),
  ];
  return errors.map((error) => ({ page, mode, error }));
}

const ROUTE = /^app(\/(?:blocks|docs)\/[\w-]+)\//;

/**
 * @param {string} output what `tsc --pretty false` wrote
 * @returns {Finding[]}
 */
export function typeFindings(output) {
  return [...output.matchAll(/^(?:(\S.*?)\((\d+),\d+\): )?error (TS\d+: .*)$/gm)].map(([, file = 'the app', line, text]) => {
    const route = ROUTE.exec(file)?.[1];
    return { page: route ?? file, mode: 'types', error: `${line ? `${path.posix.basename(file)}:${line} ` : ''}${text}` };
  });
}

/** @param {Finding[]} findings */
export function formatReport(findings) {
  const lines = [...new Set(findings.map(({ page, mode, error }) => `${page}  ${mode}  ${error.replace(/\s+/g, ' ').trim().slice(0, 500)}`))];
  if (!lines.length) return 'Every page works in a new app.';
  return `${lines.join('\n')}\n\n${lines.length} finding${lines.length > 1 ? 's' : ''}`;
}

/** @param {Finding[]} findings */
export const exitCode = (findings) => (findings.length ? 1 : 0);

/* ---------- The app on disk ---------- */

const say = (text) => process.stderr.write(`${text}\n`);
/** The servers and commands that still run, each the leader of its own process group */
const running = new Set();

function start(command, args, cwd) {
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1', NO_COLOR: '1' };
  for (const name of ['NODE_ENV', 'PORT', 'FORCE_COLOR']) delete env[name];
  const child = spawn(command, args, { cwd, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
  running.add(child);
  child.output = '';
  for (const stream of [child.stdout, child.stderr]) stream.setEncoding('utf8').on('data', (text) => { child.output += text; });
  child.ended = new Promise((resolve) => {
    const end = (code) => { running.delete(child); resolve(code); };
    child.once('close', end);
    child.once('error', (error) => { child.output += error.message; end(1); });
  });
  return child;
}

/** A server's own children are in its group, so they end with it */
function signal(child, name) {
  try {
    if (child.pid) process.kill(-child.pid, name);
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
}

async function stop(child) {
  signal(child, 'SIGTERM');
  const force = setTimeout(() => signal(child, 'SIGKILL'), 5_000);
  await child.ended;
  clearTimeout(force);
}

async function run(command, args, cwd) {
  const child = start(command, args, cwd);
  return { code: await child.ended, output: child.output };
}

async function runOrThrow(command, args, cwd) {
  const { code, output } = await run(command, args, cwd);
  if (code !== 0) throw new Error(`${command} ${args.join(' ')} ended with ${code}:\n${output.slice(-3_000)}`);
}

/** Makes the app, or takes the one that is there, with the newest packages and the files of the guide */
async function prepareApp(dir, styles) {
  const isThere = fs.existsSync(dir) && fs.readdirSync(dir).length > 0;
  if (isThere && !fs.existsSync(path.join(dir, MARKER))) throw new Error(`${dir} is not an app this script made, and it would overwrite its files`);
  if (!isThere) {
    say(`Making a new app in ${dir}`);
    fs.mkdirSync(path.dirname(dir), { recursive: true });
    await runOrThrow('npx', createAppArgs(dir), path.dirname(dir));
    fs.writeFileSync(path.join(dir, MARKER), '');
  }
  say(`Installing ${APP_PACKAGES.join(' ')}`);
  await runOrThrow('npm', ['install', ...APP_PACKAGES], dir);
  const { css, layout } = readGuide(fs.readFileSync(GUIDE, 'utf8'));
  fs.writeFileSync(path.join(dir, 'app/globals.css'), appCss(css, styles));
  fs.writeFileSync(path.join(dir, 'app/layout.tsx'), layout);
  // Tailwind would read class names in the docs text, and hide that the guide's `@source` line does not work
  const isDocsText = (file) => /^llms.*\.txt$/.test(path.basename(file));
  fs.cpSync(PUBLIC, path.join(dir, 'public'), { recursive: true, filter: (file) => !isDocsText(file) });
  // Next.js refuses a page and a public file at one address
  if (fs.existsSync(path.join(dir, 'app/favicon.ico'))) fs.rmSync(path.join(dir, 'public/favicon.ico'), { force: true });
}

function writePages(dir, pages) {
  // `.next` keeps the types of pages an earlier run drew
  for (const folder of ['app/blocks', 'app/docs', '.next']) fs.rmSync(path.join(dir, folder), { recursive: true, force: true });
  for (const [file, source] of pages.flatMap(({ files }) => Object.entries(files))) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), source);
  }
}

/* ---------- Opening the pages ---------- */

const nextBin = (dir) => path.join(dir, 'node_modules/next/dist/bin/next');

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer().once('error', reject).listen(0, () => {
    const { port } = server.address();
    server.close(() => resolve(port));
  });
});

/** Runs `next dev` or `next start` while `work` runs */
async function withServer(dir, command, work) {
  const port = await freePort();
  const server = start(process.execPath, [nextBin(dir), command, '--port', String(port)], dir);
  let ended = false;
  server.ended.then(() => { ended = true; });
  try {
    const base = `http://localhost:${port}`;
    const until = Date.now() + SERVER_TIMEOUT;
    // Any answer will do: the page asked for is opened later
    while (!(await fetch(`${base}/favicon.svg`).then(() => true, () => false))) {
      if (ended || Date.now() > until) throw new Error(`next ${command} did not start:\n${server.output.slice(-3_000)}`);
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    return await work(base);
  } finally {
    await stop(server);
  }
}

/** Runs in the page: the error that the overlay of `next dev` shows and where it is from, or null */
function readOverlay() {
  const dialog = document.querySelector('nextjs-portal')?.shadowRoot?.querySelector('[role=dialog][data-nextjs-dialog]');
  if (!dialog) return null;
  const parts = ['#nextjs__container_errors_label', '#nextjs__container_errors_desc', '[data-nextjs-codeframe] [data-text]'];
  const texts = parts.map((part) => dialog.querySelector(part)?.textContent.trim()).filter(Boolean);
  return texts.join(': ') || dialog.textContent.trim();
}

/** Runs in the page: whether a button of the library has no padding, as with no stylesheet or a wrong `@source` path */
function readUnstyled() {
  const button = document.querySelector('button.vane-button:not(.vane-icon-button)');
  return !!button && getComputedStyle(button).paddingInlineStart === '0px';
}

/** @returns {Promise<Opened>} */
async function openPage(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  /** @type {Opened} */
  const opened = { status: null, pageErrors: [], console: [], overlay: null, unstyled: false };
  try {
    // The copied code names pictures on the site: this checkout's own, so a new one need not be online yet
    await context.route(`${SITE}/**`, (route) => {
      const file = path.join(PUBLIC, decodeURIComponent(new URL(route.request().url()).pathname));
      return fs.existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404, body: '' });
    });
    const page = await context.newPage();
    page.on('pageerror', (error) => opened.pageErrors.push(String(error?.message ?? error)));
    page.on('console', (message) => opened.console.push({ type: message.type(), text: message.text(), url: message.location().url }));
    const response = await page.goto(url, { waitUntil: 'load', timeout: PAGE_TIMEOUT });
    opened.status = response?.status() ?? null;
    await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => {});
    // React reports a failed hydration, and `next dev` opens its overlay, after the page has loaded
    await page.waitForTimeout(400);
    opened.overlay = await page.evaluate(readOverlay);
    opened.unstyled = await page.evaluate(readUnstyled);
  } catch (error) {
    opened.pageErrors.push(`the page did not open: ${error.message.split('\n')[0]}`);
  } finally {
    await context.close();
  }
  return opened;
}

/** Opens the pages in a few tabs. One that fails is opened again on its own, so a busy machine fails none. */
async function openPages(browser, base, mode, pages) {
  const check = async (page) => pageFindings(page.path, mode, await openPage(browser, base + page.path));
  const failed = new Set();
  const queue = [...pages];
  let done = 0;
  await Promise.all(Array.from({ length: TABS }, async () => {
    for (let page = queue.shift(); page; page = queue.shift()) {
      if ((await check(page)).length) failed.add(page);
      done++;
      if (done % 25 === 0 || done === pages.length) say(`${mode}: ${done} of ${pages.length} pages, ${failed.size} to open again`);
    }
  }));
  const findings = [];
  for (const page of pages.filter((each) => failed.has(each))) findings.push(...await check(page));
  return findings;
}

/** The pages a failed build names, with what it says about each */
export function buildFindings(output) {
  const lines = output.split('\n');
  const found = new Map();
  lines.forEach((line, i) => {
    const route = /Error occurred prerendering page "([^"]+)"/.exec(line)?.[1] ?? /\bapp(\/(?:blocks|docs)\/[\w-]+)\/[\w.-]+\.tsx/.exec(line)?.[1];
    if (route && !found.has(route)) found.set(route, { page: route, mode: 'build', error: lines.slice(i, i + 6).join(' ') });
  });
  return [...found.values()];
}

/** Builds the app without the pages that stop it. The pages it built, or none when something else is wrong. */
async function buildApp(dir, pages, findings) {
  let left = pages;
  for (let build = 1; build <= MAX_BUILDS && left.length; build++) {
    writePages(dir, left);
    say(`Building ${left.length} pages`);
    const { code, output } = await run(process.execPath, [nextBin(dir), 'build'], dir);
    if (code === 0) return left;
    const stopped = buildFindings(output).filter(({ page }) => left.some((each) => each.path === page));
    if (!stopped.length) {
      findings.push({ page: 'the app', mode: 'build', error: `next build failed: ${output.trim().slice(-400)}` });
      return [];
    }
    findings.push(...stopped);
    left = left.filter((page) => !stopped.some((each) => each.page === page.path));
  }
  if (left.length) findings.push({ page: 'the app', mode: 'build', error: `next build still failed after ${MAX_BUILDS} builds, so the built pages were not opened` });
  return [];
}

async function checkPages(dir, pages) {
  const { chromium } = await import('playwright');
  const { browserWith } = await import('./interaction-audit.mjs');
  const packages = [...new Set((await collectPages()).flatMap(({ files }) => Object.values(files)).flatMap(packagesOf))];
  await prepareApp(dir, stylesOf(packages));
  writePages(dir, pages);

  say('Checking the types');
  const findings = typeFindings((await run('npx', ['--no-install', 'tsc', '--noEmit', '--pretty', 'false'], dir)).output);
  const wrong = new Set(findings.map(({ page }) => page));

  const browser = await chromium.launch(browserWith('exact'));
  try {
    findings.push(...await withServer(dir, 'dev', (base) => openPages(browser, base, 'dev', pages)));
    // A type error stops `next build`, and it is on the list already
    const built = await buildApp(dir, pages.filter((page) => !wrong.has(page.path)), findings);
    if (built.length) findings.push(...await withServer(dir, 'start', (base) => openPages(browser, base, 'start', built)));
  } finally {
    await browser.close();
  }
  return findings;
}

async function main() {
  const { only, dir } = parseCheckArgs(process.argv.slice(2));
  const pages = selectPages(await collectPages(), only);
  const temporary = dir ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'new-app-'));
  const stopAll = () => { for (const child of running) signal(child, 'SIGKILL'); };
  process.once('exit', stopAll);
  for (const name of ['SIGINT', 'SIGTERM']) process.once(name, () => process.exit(1));
  try {
    const findings = await checkPages(dir ? path.resolve(dir) : path.join(temporary, 'new-app'), pages);
    console.log(formatReport(findings));
    process.exitCode = exitCode(findings);
  } finally {
    if (temporary) fs.rmSync(temporary, { recursive: true, force: true });
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
