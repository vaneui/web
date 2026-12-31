#!/usr/bin/env node
// Turns every demo fence of the docs into a wrapper module, plus one module per page and a registry.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

import { extractFences } from './lib/extract-fences.mjs';
import { extractFreeIdentifiers } from './lib/extract-identifiers.mjs';
import { loadSymbolTables } from './lib/load-symbol-tables.mjs';
import { emitWrapper } from './lib/emit-wrapper.mjs';
import { PAGES_DIR, groupByPage, renderPageRegistry, renderRegistry } from './lib/emit-registry.mjs';
import {
  describeOrigin,
  expandPage,
  findPageFiles,
  findPartialFiles,
  locateFences,
  rejectPartialSetup,
  rejectQuotedFences,
  unreferencedPartials,
  wrapperKeyChecker,
} from './lib/doc-pages.mjs';
import { displayPath } from '../lib/docs/includes.mjs';
import { findReferenceFences, isReferenceBlock, REFERENCE_BLOCK_NAMES } from '../lib/reference/blocks.mjs';
import { ANATOMY_KEYS, findAnatomyFences, isAnatomy } from '../lib/docs/anatomy.mjs';
import { CHART_PALETTE_NAMES, chartPaletteFrom } from '../lib/reference/chartPalette.mjs';

const __filename = fileURLToPath(import.meta.url);
// scripts/build-examples.mjs -> repo root is one level up.
const REPO_ROOT = path.resolve(__filename, '..', '..');
const DATA_DIR = path.join(REPO_ROOT, 'app', 'docs', 'data');
const OUT_DIR = path.join(REPO_ROOT, 'app', 'docs', '.generated', 'examples');
// The chart tokens of the installed @vaneui/charts, for the chart-palette block (lib/reference/chartPalette.mjs)
const CHART_PALETTE_FILE = path.join(REPO_ROOT, 'app', 'docs', '.generated', 'chart-palette.json');
// The page color of the installed @vaneui/ui in each scheme, for the color tools (lib/color/theme.ts)
const LIBRARY_PAGES_FILE = path.join(REPO_ROOT, 'app', 'docs', '.generated', 'library-pages.json');

function safeSlug(s) {
  return String(s).replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
}

async function resetOutDir() {
  await fs.rm(OUT_DIR, { recursive: true, force: true });
  await fs.mkdir(OUT_DIR, { recursive: true });
}

/** Writes each chart token's light and dark color from the installed stylesheet; one it no longer declares fails */
async function writeChartPalette() {
  const css = await fs.readFile(createRequire(import.meta.url).resolve('@vaneui/charts/css'), 'utf8');
  const palette = chartPaletteFrom(css);
  const missing = CHART_PALETTE_NAMES.filter((token) => !palette.some((p) => p.token === token));
  if (missing.length) throw new Error(`The installed @vaneui/charts stylesheet declares no color for ${missing.join(', ')}.`);
  await fs.mkdir(path.dirname(CHART_PALETTE_FILE), { recursive: true });
  await fs.writeFile(CHART_PALETTE_FILE, `${JSON.stringify(palette, null, 2)}\n`, 'utf8');
}

/** Writes the page color of both schemes with its name on the neutral ramp, so a tool need not load all tokens */
async function writeLibraryPages() {
  const require = createRequire(import.meta.url);
  const tokens = JSON.parse(await fs.readFile(require.resolve('@vaneui/ui/tokens.json'), 'utf8'));
  const page = (scheme) => {
    let token = tokens[scheme].color['bg-primary'];
    let name = 'white';
    while (typeof token.$value === 'string') {
      const keys = token.$value.slice(1, -1).split('.');
      if (keys[0] === 'palette') name = keys.slice(1).join('-');
      token = keys.reduce((node, key) => node[key], tokens);
    }
    const [l, c, h] = token.$value.components;
    return { name, hex: token.$value.hex, oklch: { l, c, h: typeof h === 'number' ? h : 0 } };
  };
  await fs.writeFile(LIBRARY_PAGES_FILE, `${JSON.stringify({ light: page('light'), dark: page('dark') }, null, 2)}\n`, 'utf8');
}

async function main() {
  await resetOutDir();
  await writeChartPalette();
  await writeLibraryPages();

  const symbolTables = loadSymbolTables();
  const mdFiles = await findPageFiles(DATA_DIR);

  /** @type {Array<{ slug: string, key: string }>} */
  const wrappers = [];
  const claimKey = wrapperKeyChecker();
  /** @type {Set<string>} */
  const included = new Set();
  let wrapperCount = 0;
  let mdWithFences = 0;

  for (const mdAbs of mdFiles) {
    const rawSource = await fs.readFile(mdAbs, 'utf8');
    const { source: mdSource, includes } = expandPage(rawSource, mdAbs, DATA_DIR);
    for (const file of includes) included.add(file);
    // The setup comes from the expanded page, so only the page may hold one.
    rejectPartialSetup(includes);
    // A demo or preview fence in a blockquote (say, from `> {% include %}`) is never extracted.
    rejectQuotedFences({ path: mdAbs, source: rawSource }, mdSource, DATA_DIR);
    // A name that is no block fails here, before the page build.
    for (const fence of findReferenceFences(mdSource)) {
      if (isReferenceBlock(fence.name)) continue;
      const own = findReferenceFences(rawSource).find((f) => f.name === fence.name);
      throw new Error(`${displayPath(mdAbs)}${own ? `:${own.line}` : ''}: a \`reference\` fence names "${fence.name}", which is no block. The blocks are ${REFERENCE_BLOCK_NAMES.join(', ')}.`);
    }
    // An `anatomy` fence draws a component's parts by key: a key that is no anatomy fails here too
    for (const fence of findAnatomyFences(mdSource)) {
      if (isAnatomy(fence.key)) continue;
      const own = findAnatomyFences(rawSource).find((f) => f.key === fence.key);
      throw new Error(`${displayPath(mdAbs)}${own ? `:${own.line}` : ''}: an \`anatomy\` fence names "${fence.key}", which is no anatomy. The anatomies are ${ANATOMY_KEYS.join(', ')}.`);
    }
    const { setup, fences } = extractFences(mdSource);
    if (fences.length === 0) continue;
    mdWithFences += 1;

    const slug = safeSlug(path.basename(mdAbs, '.md'));

    const extractable = fences.filter((f) => f.kind !== 'inline');
    // A page's line numbers shift once it includes a file, so find each fence in the file that holds it.
    const origins = locateFences({ path: mdAbs, source: rawSource }, extractable, DATA_DIR);

    for (let i = 0; i < extractable.length; i += 1) {
      const fence = extractable[i];
      // The setup block may declare what the fence uses.
      const combined = setup ? `${setup}\n${fence.body}` : fence.body;
      const identifiers = extractFreeIdentifiers(combined);

      const origin = origins[i];
      const fenceId = safeSlug(fence.id);
      const fileSlug = `${slug}-${fenceId}`;
      claimKey(fileSlug, describeOrigin(origin, mdAbs), fence.kind);

      const wrapper = emitWrapper({
        slug,
        idx: i,
        body: fence.body,
        identifiers,
        symbolTables,
        // Forward slashes in the @vane-source header regardless of platform.
        mdSourcePath: path.relative(REPO_ROOT, origin.path).split(path.sep).join('/'),
        mdLine: origin.line,
        setupBody: setup,
      });

      const outPath = path.join(OUT_DIR, `${fileSlug}.tsx`);
      await fs.writeFile(outPath, wrapper, 'utf8');
      wrappers.push({ slug, key: fileSlug });
      wrapperCount += 1;
    }
  }

  // One module per page with that page's wrappers, and the registry of loaders.
  const pages = groupByPage(wrappers);
  await fs.mkdir(path.join(OUT_DIR, PAGES_DIR), { recursive: true });
  for (const [slug, keys] of pages) {
    await fs.writeFile(path.join(OUT_DIR, PAGES_DIR, `${slug}.tsx`), renderPageRegistry(keys), 'utf8');
  }
  await fs.writeFile(path.join(OUT_DIR, 'registry.ts'), renderRegistry([...pages.keys()]), 'utf8');

  console.log(`Built ${wrapperCount} wrappers from ${mdWithFences} markdown files`);

  for (const file of unreferencedPartials(await findPartialFiles(DATA_DIR), included)) {
    console.warn(`Warning: ${displayPath(file)} is not included by any page, so its demos are never type-checked.`);
  }
}

main().catch((err) => {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
