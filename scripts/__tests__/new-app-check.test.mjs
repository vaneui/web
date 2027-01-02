// The pure parts of the new app check. The check itself installs packages and builds an app, so `npm test` leaves it out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';
import {
  APP_PACKAGES, appCss, blockPage, collectPages, createAppArgs, docsPage, exitCode, formatReport, pageFindings, parseCheckArgs,
  readGuide, selectPages, typeFindings,
} from '../new-app-check.mjs';
import { extractFences } from '../lib/extract-fences.mjs';
import { expandPage, findPageFiles } from '../lib/doc-pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA = path.join(ROOT, 'app/docs/data');
const GENERATED = path.join(ROOT, 'app/blocks/.generated');
const GUIDE = fs.readFileSync(path.join(DATA, 'getting-started/nextjs.md'), 'utf8');
const lines = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean);

/* ---------- Arguments ---------- */

test('without arguments the check makes a new app and opens every page', () => {
  assert.deepEqual(parseCheckArgs([]), { only: null, dir: null });
});

test('--only takes slugs and --dir the folder of an app, in any order', () => {
  assert.deepEqual(parseCheckArgs(['--only', 'stat-goal, button,', '--dir', '/apps/one']), { only: ['stat-goal', 'button'], dir: '/apps/one' });
  assert.deepEqual(parseCheckArgs(['--dir', 'one', '--only', 'footer']), { only: ['footer'], dir: 'one' });
});

test('an argument it does not know, or one without its value, stops the check', () => {
  for (const [argv, pattern] of [[['--ony', 'button'], /--ony/], [['button'], /button/], [['--only'], /--only/], [['--dir', '--only', 'a'], /--dir/], [['--only', ','], /--only/]]) {
    assert.throws(() => parseCheckArgs(argv), pattern, argv.join(' '));
  }
});

test('--only keeps the pages of its slugs, and a slug that is no page is named', () => {
  const pages = [{ path: '/blocks/footer', files: {} }, { path: '/docs/button', files: {} }, { path: '/docs/card', files: {} }];
  assert.deepEqual(selectPages(pages, null), pages);
  assert.deepEqual(selectPages(pages, ['button', 'footer']).map((page) => page.path), ['/blocks/footer', '/docs/button']);
  assert.throws(() => selectPages(pages, ['button', 'buton']), /buton/);
});

/* ---------- The app, from the guide ---------- */

test("the stylesheet and the root layout are the guide's own", () => {
  const { css, layout } = readGuide(GUIDE);
  assert.deepEqual(lines(css), ['@import "tailwindcss";', '@import "@vaneui/ui/tokens";', '@import "@vaneui/ui/vars";', '@source "../node_modules/@vaneui/ui";']);
  assert.match(layout, /import \{ ThemeProvider \} from '@vaneui\/ui';/);
  assert.match(layout, /import '\.\/globals\.css';/);
  assert.match(layout, /export default function RootLayout/);
  assert.match(layout, /<ThemeProvider>\{children\}<\/ThemeProvider>/);
  assert.ok(GUIDE.includes(css.trim()) && GUIDE.includes(layout.trim()), 'copied as the guide shows them');
  assert.doesNotMatch(css + layout, /```/);
});

test('an edit of the guide reaches the app', () => {
  const { css, layout } = readGuide(GUIDE.replace('@import "@vaneui/ui/vars";', '@import "@vaneui/ui/vars";\n@import "@vaneui/ui/extra";').replace('<html lang="en"', '<html lang="nl"'));
  assert.match(css, /@vaneui\/ui\/extra/);
  assert.match(layout, /lang="nl"/);
});

test('a guide that lost its stylesheet or its layout stops the check and says which', () => {
  assert.throws(() => readGuide(GUIDE.replaceAll('```css', '```text')), /nextjs\.md.*globals\.css/s);
  assert.throws(() => readGuide(GUIDE.replaceAll('RootLayout', 'Other')), /nextjs\.md.*layout\.tsx/s);
});

test('the stylesheets that blocks need go after the imports of the guide, before everything else', () => {
  const { css } = readGuide(GUIDE);
  const styles = ['@vaneui/charts/css', '@vaneui/md/styles'];
  const all = lines(appCss(css, styles));
  const added = styles.map((style) => `@import "${style}";`);
  assert.deepEqual(all.filter((line) => !added.includes(line)), lines(css), 'the lines of the guide stay as they are');
  const last = all.findLastIndex((line) => line.startsWith('@import'));
  assert.ok(all.slice(0, last + 1).every((line) => line.startsWith('@import')), `a browser ignores an @import after another rule:\n${all.join('\n')}`);
  assert.deepEqual(all.slice(last - 1, last + 1), added);
  assert.deepEqual(lines(appCss(css, [])), lines(css));
});

test('the new app is made as the guide says, without a question', () => {
  const args = createAppArgs('/apps/one');
  const [, flags] = /npx create-next-app@latest my-app ((?:--[\w-]+ ?)+)/.exec(GUIDE);
  assert.ok(args.includes('create-next-app@latest'), args.join(' '));
  assert.ok(args.includes('/apps/one'), args.join(' '));
  for (const flag of [...flags.trim().split(' '), '--typescript', '--tailwind', '--app', '--no-src-dir', '--yes']) assert.ok(args.includes(flag), `${flag} is not in ${args.join(' ')}`);
});

/* ---------- The pages ---------- */

const parsed = (name, source) => ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true, name.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
const isClient = (source) => parsed('a.tsx', source).statements.some((statement, i, all) => all.slice(0, i + 1).every((each) => ts.isExpressionStatement(each) && ts.isStringLiteral(each.expression)) && statement.expression.text === 'use client');

/** The names a file exports; `default` for its default export */
function exportsOf(source) {
  return parsed('a.tsx', source).statements.flatMap((statement) => {
    if (ts.isExportAssignment(statement)) return ['default'];
    const modifiers = (ts.canHaveModifiers(statement) && ts.getModifiers(statement)) || [];
    if (!modifiers.some((each) => each.kind === ts.SyntaxKind.ExportKeyword)) return [];
    if (modifiers.some((each) => each.kind === ts.SyntaxKind.DefaultKeyword)) return ['default'];
    return ts.isVariableStatement(statement) ? statement.declarationList.declarations.map((each) => each.name.text) : [statement.name.text];
  });
}

/** The component files of a page; fails unless its server page draws each of them once, by the name it exports */
function drawn({ path: route, files }) {
  const pageFile = `app${route}/page.tsx`;
  const page = files[pageFile];
  assert.ok(page, `no ${pageFile} in ${Object.keys(files).join(', ')}`);
  assert.equal(isClient(page), false, `${pageFile} is not a server page`);
  assert.deepEqual(exportsOf(page).filter((name) => name === 'default'), ['default'], pageFile);
  const imported = new Map();
  for (const statement of parsed('page.tsx', page).statements) {
    if (!ts.isImportDeclaration(statement) || !statement.moduleSpecifier.text.startsWith('.')) continue;
    const file = `${path.posix.join(path.posix.dirname(pageFile), statement.moduleSpecifier.text)}.tsx`;
    assert.ok(files[file], `${pageFile} imports ${file}, which is not there`);
    const { name, namedBindings } = statement.importClause;
    const found = name ? [[name.text, 'default']] : namedBindings.elements.map((each) => [each.name.text, (each.propertyName ?? each.name).text]);
    assert.equal(found.length, 1, `${pageFile} imports one component from ${file}`);
    assert.ok(exportsOf(files[file]).includes(found[0][1]), `${file} exports ${exportsOf(files[file])}, not ${found[0][1]}`);
    assert.equal([...page.matchAll(new RegExp(`<${found[0][0]}\\s*/>`, 'g'))].length, 1, `${pageFile} draws ${found[0][0]} once`);
    imported.set(file, files[file]);
  }
  assert.deepEqual([...imported.keys()].sort(), Object.keys(files).filter((file) => file !== pageFile).sort(), 'a file that the page does not draw');
  return [...imported.values()];
}

const NAMED = '"use client";\n\nimport { Button } from "@vaneui/ui";\n\nconst LABEL = "Go";\n\n/** A button */\nexport function GoButton() {\n  return <Button onClick={() => alert(LABEL)}>{LABEL}</Button>;\n}\n';

test('the page of a block holds the copied code byte for byte', () => {
  for (const code of [NAMED, NAMED.replace('export function', 'export default function'), NAMED.replace('"use client";\n\n', ''), NAMED.replace(/\n$/, '')]) {
    const page = blockPage('go-button', code);
    assert.equal(page.path, '/blocks/go-button');
    assert.deepEqual(drawn(page), [code]);
  }
  assert.deepEqual(drawn(blockPage('arrow', 'export const Arrow = () => <p>a</p>;\n')), ['export const Arrow = () => <p>a</p>;\n']);
});

test('a type exported next to the component of a block is not drawn', () => {
  const code = `export interface Plan { name: string }\nexport type Plans = Plan[];\n${NAMED.replace('"use client";\n\n', '')}`;
  const page = blockPage('go-button', code);
  assert.deepEqual(drawn(page), [code]);
  assert.match(page.files['app/blocks/go-button/page.tsx'], /GoButton/);
});

test('code without a component to draw names its block', () => {
  assert.throws(() => blockPage('no-component', 'const a = 1;\n'), /no-component/);
});

const fence = (info, body) => `\`\`\`${info}\n${body}\n\`\`\`\n`;

test('the page of a docs page draws its demo samples, and no other fence', () => {
  const page = docsPage('button', [
    'Text.', fence('tsx demo', '<Button>First</Button>'), fence('tsx', '<Button>Inline</Button>'), fence('tsx preview', '<Button>Preview</Button>'),
    fence('tsx hide', '<Button>Hidden</Button>'), fence('bash', 'npm install'), fence('tsx demo id="last"', '<Row>\n  <Button>Second</Button>\n</Row>'),
  ].join('\n'));
  assert.equal(page.path, '/docs/button');
  const samples = drawn(page);
  assert.equal(samples.length, 2);
  assert.match(samples[0], /<Button>First<\/Button>/);
  assert.match(samples[1], /<Row>\n\s+<Button>Second<\/Button>\n\s+<\/Row>/);
  assert.match(samples[1], /import \{ (Button, Row|Row, Button) \} from ['"]@vaneui\/ui['"];/);
  assert.doesNotMatch(samples.join(), /Inline|Preview|Hidden/);
});

test('a docs page without a demo has no page', () => {
  assert.equal(docsPage('nextjs', GUIDE), null);
});

test('a sample takes its names from the packages a reader installs, and the setup of its page', () => {
  const [sample] = drawn(docsPage('title', [fence('tsx setup', "const people = ['Ada'];"), fence('tsx demo', '<Card>\n  <Title><Bell /> {people[0]}</Title>\n  <BarChart data={[]} x="a" />\n</Card>')].join('\n')));
  assert.match(sample, /const people = \['Ada'\];/);
  const from = Object.fromEntries(parsed('a.tsx', sample).statements.filter(ts.isImportDeclaration).flatMap(({ importClause, moduleSpecifier }) => (
    importClause.namedBindings?.elements?.map((each) => [each.name.text, moduleSpecifier.text]) ?? [])));
  assert.deepEqual(from, { Card: '@vaneui/ui', Title: '@vaneui/ui', Bell: 'lucide-react', BarChart: '@vaneui/charts' });
});

test('a sample that runs in a server page as written stays one, and one that needs the browser says so once', () => {
  const sample = (body) => drawn(docsPage('button', fence('tsx demo', body)))[0];
  assert.equal(isClient(sample('<Button>Go</Button>')), false);
  for (const body of ['<Button onClick={() => alert(1)}>Go</Button>', "const [open, setOpen] = useState(false);\n\nreturn <Button onClick={() => setOpen(true)}>{String(open)}</Button>;"]) {
    const written = sample(body);
    assert.equal(isClient(written), true, written);
    assert.equal([...written.matchAll(/use client/g)].length, 1);
  }
});

test('a sample that is a whole file is written as it is, with a default or a named export', () => {
  const named = NAMED.trim();
  for (const body of [named, named.replaceAll('"', "'"), named.replace('export function', 'export default function')]) {
    const [written] = drawn(docsPage('button', fence('tsx demo', body)));
    assert.equal(written.trim(), body);
  }
});

test('every block and every docs page with a demo has a page, whose files all parse', async () => {
  const pages = await collectPages();
  const blocks = fs.readdirSync(GENERATED).filter((file) => file.endsWith('.tsx')).map((file) => `/blocks/${file.slice(0, -4)}`);
  const docs = [];
  for (const file of await findPageFiles(DATA)) {
    const { source } = expandPage(fs.readFileSync(file, 'utf8'), file, DATA);
    const demos = extractFences(source).fences.filter(({ kind }) => kind === 'demo').length;
    if (demos) docs.push([`/docs/${path.basename(file, '.md')}`, demos]);
  }
  assert.ok(blocks.length > 100 && docs.length > 50, `${blocks.length} blocks and ${docs.length} docs pages: run npm run build:blocks and npm run build:examples`);
  assert.deepEqual(pages.map((page) => page.path).sort(), [...blocks, ...docs.map(([route]) => route)].sort());
  for (const [route, demos] of docs) assert.equal(drawn(pages.find((page) => page.path === route)).length, demos, route);

  const packages = new Set();
  for (const page of pages) {
    if (page.path.startsWith('/blocks/')) assert.deepEqual(drawn(page), [fs.readFileSync(path.join(GENERATED, `${path.basename(page.path)}.tsx`), 'utf8')], page.path);
    for (const [file, source] of Object.entries(page.files)) {
      const tree = parsed(file, source);
      assert.deepEqual(tree.parseDiagnostics.map(({ messageText }) => messageText), [], file);
      for (const { moduleSpecifier } of tree.statements.filter(ts.isImportDeclaration)) {
        if (!moduleSpecifier.text.startsWith('.')) packages.add(moduleSpecifier.text.split('/').slice(0, moduleSpecifier.text.startsWith('@') ? 2 : 1).join('/'));
      }
    }
  }
  for (const own of ['react', 'react-dom', 'next']) packages.delete(own);
  assert.deepEqual([...APP_PACKAGES].sort(), [...packages].map((name) => `${name}@latest`).sort(), 'the app installs what its pages import');
});

/* ---------- Findings ---------- */

const CLEAN = { status: 200, pageErrors: [], console: [], overlay: null };
const errors = (result, mode = 'dev') => pageFindings('/blocks/footer', mode, { ...CLEAN, ...result }).map(({ error }) => error);

test('a page that opens without an error has no finding', () => {
  assert.deepEqual(errors({}), []);
  assert.deepEqual(errors({ console: [
    { type: 'info', text: 'Download the React DevTools for a better development experience', url: '' },
    { type: 'log', text: '[HMR] connected', url: '' },
    { type: 'log', text: '[Fast Refresh] done in 90ms', url: '' },
  ] }), []);
});

test('each kind of error is a finding with its page and its mode', () => {
  assert.deepEqual(pageFindings('/blocks/footer', 'start', { ...CLEAN, pageErrors: ['x is not defined'] }).map(({ page, mode }) => [page, mode]), [['/blocks/footer', 'start']]);
  for (const [what, result, pattern] of [
    ['the status', { status: 500 }, /\b500\b/],
    ['no answer at all', { status: null }, /did not|no answer|no response/i],
    ['a page error', { pageErrors: ['x is not defined'] }, /x is not defined/],
    ['a console error', { console: [{ type: 'error', text: 'Each child in a list should have a unique "key" prop.', url: '' }] }, /unique "key" prop/],
    ['a file that is missing', { console: [{ type: 'error', text: 'Failed to load resource: the server responded with a status of 404 (Not Found)', url: 'http://localhost:3000/images/a.png' }] }, /404.*\/images\/a\.png|\/images\/a\.png.*404/],
    ['the overlay', { overlay: 'Event handlers cannot be passed to Client Component props.' }, /overlay.*Event handlers cannot be passed/is],
    ['a page without the styles', { unstyled: true }, /no styles/],
    ['a hydration warning in dev', { console: [{ type: 'error', text: "A tree hydrated but some attributes of the server rendered HTML didn't match the client properties.", url: '' }] }, /hydration/i],
    ['a hydration error of a build', { pageErrors: ['Minified React error #418; visit https://react.dev/errors/418 for the full message'] }, /hydration/i],
  ]) {
    const found = errors(result);
    assert.equal(found.length, 1, `${what}: ${JSON.stringify(found)}`);
    assert.match(found[0], pattern, what);
  }
  assert.equal(errors({ status: 500, pageErrors: ['a', 'b'], overlay: 'c' }).length, 4);
});

test('the picture that the avatar page leaves out on purpose is no finding, and another one is', () => {
  const missing = (url) => ({ console: [{ type: 'error', text: 'Failed to load resource: the server responded with a status of 404 (Not Found)', url }] });
  assert.match(fs.readFileSync(path.join(DATA, 'basic-components/avatar.md'), 'utf8'), /\/missing-photo\.png/);
  assert.deepEqual(errors(missing('http://localhost:3000/missing-photo.png')), []);
  assert.equal(errors(missing('http://localhost:3000/images/missing-photo.png.webp')).length, 1);
});

test('a type error is a finding of the page that holds the file', () => {
  const [file] = Object.keys(blockPage('footer', NAMED).files).filter((name) => !name.endsWith('/page.tsx'));
  const output = [
    `${file}(3,10): error TS2305: Module '"@vaneui/ui"' has no exported member 'Buton'.`,
    "app/docs/button/page.tsx(7,4): error TS2322: Type 'string' is not assignable to type 'number'.",
    "  The expected type comes from property 'value'.",
    "app/layout.tsx(1,1): error TS2307: Cannot find module './globals.css'.",
    '', 'Found 3 errors in 3 files.',
  ].join('\n');
  const found = typeFindings(output);
  assert.equal(found.length, 3, JSON.stringify(found));
  assert.deepEqual(found.slice(0, 2).map(({ page, mode }) => [page, mode]), [['/blocks/footer', 'types'], ['/docs/button', 'types']]);
  assert.match(found[0].error, /no exported member 'Buton'/);
  assert.match(found[0].error, /:3\b|\(3,/, 'the line');
  assert.match(found[1].error, /not assignable/);
  assert.match(`${found[2].page} ${found[2].error}`, /app\/layout\.tsx/);
  assert.deepEqual(typeFindings(''), []);
});

test('the report has a line for each error, with its page and its mode, and says the same thing once', () => {
  const findings = [
    { page: '/blocks/footer', mode: 'dev', error: 'console error: a' },
    { page: '/blocks/footer', mode: 'dev', error: 'console error: a' },
    { page: '/blocks/footer', mode: 'start', error: 'console error: a' },
    { page: '/docs/button', mode: 'types', error: 'has no exported member' },
  ];
  const report = formatReport(findings);
  const found = (...words) => report.split('\n').filter((line) => words.every((word) => line.includes(word))).length;
  assert.equal(found('/blocks/footer', 'dev', 'console error: a'), 1, report);
  assert.equal(found('/blocks/footer', 'start', 'console error: a'), 1, report);
  assert.equal(found('/docs/button', 'types', 'has no exported member'), 1, report);
  assert.match(report, /\b3\b/, 'how many');
  assert.doesNotMatch(formatReport([]), /error/i);
});

test('the check ends with 1 when it found something and with 0 when it did not', () => {
  assert.equal(exitCode([{ page: '/', mode: 'dev', error: 'a' }]), 1);
  assert.equal(exitCode([]), 0);
});

test('a wrong argument ends the script with an error before it makes an app', { timeout: 30_000 }, () => {
  const run = spawnSync(process.execPath, [path.join(ROOT, 'scripts/new-app-check.mjs'), '--ony', 'button'], { encoding: 'utf8', timeout: 20_000 });
  assert.equal(run.status, 1, run.stderr);
  assert.match(run.stderr, /--ony/);
});
