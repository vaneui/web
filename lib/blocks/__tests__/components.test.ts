// What a block's page says of its components, held to the code it shows and to the docs that describe them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { createElement, type FunctionComponent } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import * as ui from '@vaneui/ui';
import { flattenBlock } from '../flatten';
import { parseFrontmatter } from '../../docs/frontmatter';
import { pagePropsTables } from '../../docs/propsTables';
import { BLOCKS } from '../../../app/blocks/blocks';
import { componentDocsHref } from '../../../app/blocks/componentDocs';
import { docsSectionsMeta } from '../../../app/docs/docsMetadata';

const ROOT = resolve(__dirname, '../../..');

/** The copy of each block, parsed */
const COPIES = new Map(BLOCKS.map(({ slug }) => {
  const code = flattenBlock(resolve(ROOT, `app/blocks/library/${slug}.tsx`));
  return [slug, ts.createSourceFile(`${slug}.tsx`, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)] as const;
}));

/** Every identifier under a node */
function identifiersIn(node: ts.Node): Set<string> {
  const names = new Set<string>();
  const visit = (n: ts.Node) => {
    if (ts.isIdentifier(n)) names.add(n.text);
    n.forEachChild(visit);
  };
  visit(node);
  return names;
}

/** `Grid2 to Grid6` as the five components it names */
function namesOf(table: string): string[] {
  const run = /^([A-Za-z]+)(\d+) to \1(\d+)$/.exec(table);
  if (!run) return [table];
  return Array.from({ length: Number(run[3]) - Number(run[2]) + 1 }, (_, i) => `${run[1]}${Number(run[2]) + i}`);
}

/** The docs page of each component: its own, else the one whose props table names it */
function documentedOn(): Map<string, string> {
  const own = new Map<string, string>();
  const part = new Map<string, string>();
  for (const section of docsSectionsMeta) {
    for (const page of section.pages.filter((p) => p.componentKey)) {
      const href = `/docs/${section.slug}/${page.slug}`;
      own.set(page.name, href);
      const { frontmatter } = parseFrontmatter(readFileSync(resolve(ROOT, `app/docs/data/${section.slug}/${page.slug}.md`), 'utf8'));
      for (const table of pagePropsTables(page, frontmatter)) for (const name of namesOf(table.name)) part.set(name, href);
    }
  }
  return new Map([...part, ...own]);
}

test('each component the docs describe links to its page, a part to the page of its whole', () => {
  const exported = new Set(Object.keys(ui));
  const pages = [...documentedOn()].filter(([name]) => exported.has(name));
  assert.ok(pages.some(([name]) => name === 'MenuItem'), `${pages.length} documented components`);
  const wrong = pages.filter(([name, href]) => componentDocsHref(name) !== href)
    .map(([name, href]) => `${name}: ${componentDocsHref(name) ?? 'no link'}, documented on ${href}`);
  assert.deepEqual(wrong, []);
});

test('every @vaneui/ui component on a block page links to its docs', () => {
  const listed = [...new Set(BLOCKS.flatMap((block) => block.components))].filter((name) => name in ui);
  assert.deepEqual(listed.filter((name) => !componentDocsHref(name)), []);
});

/** The block as the server renders it, for what another component draws: a Field its Select, Markdown its Table */
async function markupOf(slug: string): Promise<string> {
  const exported = await import(`../../../app/blocks/library/${slug}`) as Record<string, FunctionComponent>;
  return Object.values(exported).filter((part) => typeof part === 'function').map((part) => renderToStaticMarkup(createElement(part))).join('');
}
const classOf = (name: string) => `vane-${name.replace(/(?<=[a-z])([A-Z])/g, '-$1').toLowerCase()}`;

test('a block lists only components that it renders', async () => {
  const wrong: string[] = [];
  for (const { slug, components } of BLOCKS) {
    const used = new Set<string>();
    // A name counts where the code uses it, not where it is imported
    for (const statement of COPIES.get(slug)!.statements) {
      if (!ts.isImportDeclaration(statement)) for (const name of identifiersIn(statement)) used.add(name);
    }
    const unused = components.filter((name) => !used.has(name));
    const html = unused.length ? await markupOf(slug) : '';
    wrong.push(...unused.filter((name) => !new RegExp(`[" ]${classOf(name)}[" ]`).test(html)).map((name) => `${slug}: ${name}`));
  }
  assert.deepEqual(wrong, []);
});

test('the code of a block holds nothing it does not use', () => {
  const wrong: string[] = [];
  for (const [slug, source] of COPIES) {
    const statements = source.statements.map((statement) => {
      const names: string[] = [];
      if (ts.isImportDeclaration(statement)) names.push(...(statement.importClause ? identifiersIn(statement.importClause) : []));
      else if (ts.isVariableStatement(statement)) for (const { name } of statement.declarationList.declarations) names.push(...identifiersIn(name));
      else if ('name' in statement && statement.name) names.push((statement.name as ts.Identifier).text);
      const exported = ts.canHaveModifiers(statement) && ts.getModifiers(statement)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      return { names, exported: Boolean(exported), isImport: ts.isImportDeclaration(statement), uses: identifiersIn(statement) };
    });
    // From what the file exports, along the names each statement uses
    const reached = new Set(statements.filter((s) => s.exported));
    for (const statement of reached) {
      for (const other of statements) if (!other.isImport && other.names.some((name) => statement.uses.has(name))) reached.add(other);
    }
    const used = new Set([...reached].flatMap((s) => [...s.uses]));
    for (const { names, exported } of statements) for (const name of names) if (!exported && !used.has(name)) wrong.push(`${slug}: ${name}`);
  }
  assert.deepEqual(wrong, []);
});
