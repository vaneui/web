#!/usr/bin/env node
// Orchestrator that composes Tasks 2-5 (extract-fences, extract-identifiers,
// load-symbol-tables, emit-wrapper) into a runnable build step.
//
// Walks app/docs/data/**/*.md, extracts every demo, preview and hide fence,
// emits a per-fence wrapper TSX into app/docs/.generated/examples/, one module
// per page that bundles that page's wrappers (_pages/<slug>.tsx), and a registry
// that loads each page's module with next/dynamic (scripts/lib/emit-registry.mjs),
// so a docs page downloads its own demos only.
//
// Pages have their `{% include %}` tags expanded first (lib/docs/includes.mjs,
// through scripts/lib/doc-pages.mjs), so fences from an included file get
// wrappers keyed by the including page, matching what DocsMarkdown pairs at
// runtime. Partials (`_`-prefixed files and directories) are not pages and are
// skipped; one that no page includes gets a warning, since its demos are never
// type-checked. A `tsx setup` fence in an included file, a tsx/jsx demo,
// preview, hide or setup fence inside a blockquote (fence extraction skips
// blockquotes) and two fences with the same wrapper key fail the build, naming
// the files and lines.
//
// The .generated/ directory is gitignored — every run wipes and rebuilds it.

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

/**
 * Convert an arbitrary string into a filesystem-safe slug fragment. Keeps
 * alphanumerics, dash, and underscore; collapses everything else into `-`.
 */
function safeSlug(s) {
  return String(s).replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
}

/**
 * Reset the output directory so each run is hermetic.
 */
async function resetOutDir() {
  await fs.rm(OUT_DIR, { recursive: true, force: true });
  await fs.mkdir(OUT_DIR, { recursive: true });
}

/**
 * Write the light and dark color of every token a chart reads, as the installed @vaneui/charts
 * stylesheet declares them. A token the stylesheet no longer declares fails the build, so the
 * chart-palette block never shows a color the charts do not paint.
 */
async function writeChartPalette() {
  const css = await fs.readFile(createRequire(import.meta.url).resolve('@vaneui/charts/css'), 'utf8');
  const palette = chartPaletteFrom(css);
  const missing = CHART_PALETTE_NAMES.filter((token) => !palette.some((p) => p.token === token));
  if (missing.length) throw new Error(`The installed @vaneui/charts stylesheet declares no color for ${missing.join(', ')}.`);
  await fs.mkdir(path.dirname(CHART_PALETTE_FILE), { recursive: true });
  await fs.writeFile(CHART_PALETTE_FILE, `${JSON.stringify(palette, null, 2)}\n`, 'utf8');
}

async function main() {
  await resetOutDir();
  await writeChartPalette();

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
    // A `reference` fence places a block of the token reference by name: a name that is no block fails here, before the page build
    // (included files too; the line is the page's own when the fence is in the page)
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

    // Inline fences (illustrative-only) are tracked by extractFences for
    // runtime fence-index pairing, but skipped here — only `demo`, `preview`
    // and `hide` get wrappers and registry entries.
    const extractable = fences.filter((f) => f.kind !== 'inline');
    // Fence lines in the expanded text are off once a page includes a file, so
    // locate each fence in the page or partial that holds it.
    const origins = locateFences({ path: mdAbs, source: rawSource }, extractable, DATA_DIR);

    for (let i = 0; i < extractable.length; i += 1) {
      const fence = extractable[i];
      // Identifiers used in the fence may be DECLARED in the setup block. Run
      // the extractor over the concatenation so setup-declared names don't get
      // mistakenly flagged as free.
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
