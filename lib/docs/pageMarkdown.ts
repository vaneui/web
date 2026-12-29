import { readFileSync } from 'fs';
import { resolve } from 'path';
import type { DocPageMeta, DocSectionMeta } from '../../app/docs/docsMetadata';
import { expandDocIncludes } from './includes.mjs';

/** In the order of the page route: component file, package file, then mdPath. Null when there is none. */
export function readPageMarkdown(root: string, section: DocSectionMeta, page: DocPageMeta): string | null {
  const dataDir = resolve(root, 'app/docs/data');
  const candidates = [
    resolve(dataDir, section.slug, `${page.slug}.md`),
    ...(page.packageMdPath ? [resolve(root, 'node_modules', page.packageMdPath)] : []),
    ...(page.mdPath ? [resolve(dataDir, section.slug, page.mdPath)] : []),
  ];
  for (const path of candidates) {
    let md: string;
    try {
      md = readFileSync(path, 'utf-8');
    } catch {
      continue; // try next candidate
    }
    // Outside the try: a broken include must fail loudly, not fall through to the next candidate
    return path.startsWith(dataDir)
      ? expandDocIncludes(md, path, { dataDir })
      : packageMarkdownBody(md);
  }
  return null;
}

/** Its H1 goes, because the page has a title, and so does an "Unreleased" section with no entries. */
export function packageMarkdownBody(md: string): string {
  return md
    .replace(/\r\n/g, '\n')
    .replace(/^\s*#\s+.*\n/, '')
    .replace(/^##[ \t]+\[?Unreleased\]?[ \t]*\n(?:[ \t]*\n)*(?=##[ \t]|(?![\s\S]))/im, '');
}
