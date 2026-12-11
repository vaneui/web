import type { MetadataRoute } from 'next';
import { docsSections } from './docs/docsSections';
import { docPageDates, lastPathsDate } from '../lib/docs/gitDate';
import { TOOLS, toolHref } from './tools/tools';
import { BLOCK_KINDS, BLOCKS, blockHref, blockKindHref } from './blocks/blocks';
import { changelogPages } from '../lib/docs/changelogPages';

const BASE_URL = 'https://vaneui.com';

/** A sitemap entry with lastModified only when the date is known: no date beats a wrong one */
function entry(url: string, lastModified: Date | undefined): MetadataRoute.Sitemap[number] {
  return lastModified ? { url, lastModified } : { url };
}

// Auto-derived from docsSections so new pages appear in the sitemap without
// manual edits. Each date is the last commit to the files behind the page, never
// the build time. Google ignores changefreq and priority, so they are left out.
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    entry(BASE_URL, lastPathsDate(['app/page.tsx', 'app/landing'])),
    entry(`${BASE_URL}/docs`, lastPathsDate(['app/docs/page.tsx', 'app/docs/DocsIndex.tsx', 'app/docs/docsMetadata.ts'])),
    entry(`${BASE_URL}/playground`, lastPathsDate(['app/playground'])),
    entry(`${BASE_URL}/tools`, lastPathsDate(['app/tools/page.tsx', 'app/tools/ToolsHub.tsx', 'app/tools/tools.ts'])),
    entry(`${BASE_URL}/blocks`, lastPathsDate(['app/blocks/page.tsx', 'app/blocks/BlocksIndex.tsx', 'app/blocks/BlocksGallery.tsx', 'app/blocks/blocks.ts'])),
    // The gallery filtered to pages, sections or cards
    ...BLOCK_KINDS.map(({ kind }) =>
      entry(`${BASE_URL}${blockKindHref(kind)}`, lastPathsDate([`app${blockKindHref(kind)}`, 'app/blocks/BlocksIndex.tsx', 'app/blocks/BlocksGallery.tsx', 'app/blocks/blocks.ts']))),
  ];

  // The preview pages under /blocks/<slug>/preview are noindex and stay out
  const toolPages: MetadataRoute.Sitemap = TOOLS.map(tool =>
    entry(`${BASE_URL}${toolHref(tool.slug)}`, lastPathsDate([`app/tools/${tool.slug}`, 'app/tools/ToolShell.tsx', 'lib/color'])));
  const blockPages: MetadataRoute.Sitemap = BLOCKS.map(block =>
    entry(`${BASE_URL}${blockHref(block.slug)}`, lastPathsDate([
      `app/blocks/library/${block.slug}.tsx`,
      ...(block.parts ?? []).map(part => `app/blocks/library/${part}.tsx`),
      'app/blocks/[slug]',
    ])));

  const docPages: MetadataRoute.Sitemap = docsSections.flatMap(section =>
    section.pages.map(page =>
      entry(`${BASE_URL}/docs/${section.slug}/${page.slug}`, docPageDates(section.slug, page).modified)),
  );

  // The changelog's older minor versions, each on its own page, dated by its newest release
  const changelogMinorPages: MetadataRoute.Sitemap = changelogPages().flatMap(({ base, parts }) =>
    parts.minors.slice(1).map(minor => {
      const date = minor.releases.find(r => r.date)?.date;
      return entry(`${BASE_URL}${base}/${minor.slug}`, date ? new Date(`${date}T00:00:00Z`) : undefined);
    }));

  return [...staticPages, ...toolPages, ...blockPages, ...docPages, ...changelogMinorPages];
}
