import { docsSections } from '../../app/docs/docsSections';
import { readPageMarkdown } from './pageMarkdown';
import { olderMinorPages, splitChangelog, type ChangelogParts } from './changelog';
import type { DocsPage, DocsSection } from '../../app/docs/types';

export type MinorParams = { category: string; slug: string; minor: string };

/** The docs pages whose Markdown is a package's changelog, split into minor versions */
export function changelogPages(): Array<{ section: DocsSection; page: DocsPage; base: string; parts: ChangelogParts }> {
  return docsSections.flatMap(section => section.pages
    .filter(page => page.packageMdPath)
    .map(page => ({
      section,
      page,
      base: `/docs/${section.slug}/${page.slug}`,
      parts: splitChangelog(readPageMarkdown(process.cwd(), section, page) ?? ''),
    })));
}

/** Every older minor's page, for generateStaticParams */
export function minorParams(): MinorParams[] {
  return changelogPages().flatMap(({ section, page, parts }) =>
    parts.minors.slice(1).map(minor => ({ category: section.slug, slug: page.slug, minor: minor.slug })));
}

/** One older minor's page, or undefined for any other URL */
export function findMinorPage({ category, slug, minor }: MinorParams) {
  const found = changelogPages().find(p => p.section.slug === category && p.page.slug === slug);
  if (!found) return undefined;
  const entry = olderMinorPages(found.parts, found.base).find(e => e.minor.slug === minor);
  return entry && { ...found, ...entry, path: `${found.base}/${minor}` };
}

/** The changelog's package name, from its path (`@vaneui/ui/CHANGELOG.md`) */
export function packageNameOf(page: DocsPage): string {
  return (page.packageMdPath ?? '').split('/').slice(0, -1).join('/');
}
