/**
 * Builds the docs search index from docsSectionsMeta, the page markdown and the installed
 * @vaneui/ui props. Runs at build time (app/search-index.json/route.ts); reads the file system.
 */

import { docsSectionsMeta, type DocPageMeta } from '../../app/docs/docsMetadata';
import { getPropTableRows } from '../../app/docs/propTableRows';
import { createHeadingSlugger, toHtmlId } from '../../app/utils/stringUtils';
import { parseFrontmatter } from '../docs/frontmatter';
import { readPageMarkdown } from '../docs/pageMarkdown';
import { latestChangelogMarkdown, minorPageText, splitChangelog } from '../docs/changelog';
import { pagePropsTables, propsTableTitle, type PropsTable } from '../docs/propsTables';
import { findReferenceFences } from '../reference/blocks.mjs';
import { referenceBlockMarkdown } from '../reference/markdown';
import { TOOLS, toolHref } from '../../app/tools/tools';
import { BLOCKS, blockHref } from '../../app/blocks/blocks';
import type { SearchEntry, SearchIndex } from './types';

export interface MarkdownSection {
  level: number;
  title: string;
  /** Anchor id on the rendered page */
  id: string;
  text: string;
}

/** Inline markdown to plain text: link and image text, code without backticks, no emphasis marks */
export function inlineToText(line: string): string {
  return line
    .replace(/\{%[^%]*%\}/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(`+)(.+?)\1/g, '$2')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(^|[^\w*])\*(?!\s)([^*]+?)\*(?=[^\w*]|$)/g, '$1$2')
    .replace(/\\([\\`*_{}[\]()#+\-.!|<>])/g, '$1');
}

const FENCE = /^\s{0,3}(`{3,}|~{3,})/;
const HEADING = /^\s{0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
const TABLE_RULE = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;
const THEMATIC_BREAK = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;

/**
 * Split page markdown (frontmatter already removed) into the intro before the first heading and
 * one section per heading. Code fences are skipped. Heading ids come from the same slugger the
 * rendered page uses (DocsMarkdown's addHeadingIds), so `#id` links land on the heading.
 */
export function splitMarkdown(md: string): { intro: string; sections: MarkdownSection[] } {
  const slug = createHeadingSlugger();
  const headings: Omit<MarkdownSection, 'text'>[] = [];
  // Body lines before the first heading, then one list per heading
  const bodies: string[][] = [[]];
  let fence: string | null = null;

  for (const line of md.split('\n')) {
    const fenceMatch = line.match(FENCE);
    if (fence) {
      if (fenceMatch && fenceMatch[1][0] === fence[0] && fenceMatch[1].length >= fence.length) fence = null;
      continue;
    }
    if (fenceMatch) {
      fence = fenceMatch[1];
      continue;
    }
    const heading = line.match(HEADING);
    if (heading) {
      const title = inlineToText(heading[2]).trim();
      if (!title) continue;
      // The rendered id is slugged from the same text, inline code included (addHeadingIds)
      headings.push({ level: heading[1].length, title, id: slug(title) });
      bodies.push([]);
      continue;
    }
    if (TABLE_RULE.test(line) || THEMATIC_BREAK.test(line) || /^\s*<!--.*-->\s*$/.test(line)) continue;
    bodies[bodies.length - 1].push(inlineToText(
      line
        .replace(/^\s*>\s?/, '')
        .replace(/^\s*([-*+]|\d+[.)])\s+/, '')
        .replace(/\|/g, ' '),
    ));
  }

  const join = (lines: string[]) => lines.join(' ').replace(/\s+/g, ' ').trim();
  return {
    intro: join(bodies[0]),
    sections: headings.map((h, i) => ({ ...h, text: join(bodies[i + 1]) })),
  };
}

/** Heading trail for each section: its own title after every open ancestor's */
function headingTrails(sections: MarkdownSection[]): string[][] {
  const stack: MarkdownSection[] = [];
  return sections.map((s) => {
    while (stack.length && stack[stack.length - 1].level >= s.level) stack.pop();
    stack.push(s);
    return stack.map((h) => h.title);
  });
}

/** A docs page as the index reads it: its markdown body and the props tables under it */
interface PageSource {
  sectionIndex: number;
  page: DocPageMeta;
  body: string;
  tables: PropsTable[];
}

/** Every docs page in sidebar order, with the props tables the page itself renders (pagePropsTables) */
function readPages(root: string): PageSource[] {
  return docsSectionsMeta.flatMap((section, sectionIndex) => section.pages.map((page) => {
    const { frontmatter, body } = parseFrontmatter(readPageMarkdown(root, section, page) ?? '');
    return { sectionIndex, page, body, tables: pagePropsTables(page, frontmatter) };
  }));
}

/**
 * The text of the blocks of the visual token reference in each part of a page (0 is the intro, then
 * one per heading, as splitMarkdown counts them), read as the tables the `.md` route prints for each
 * block (expandReferenceFences), so its token names and values are found under the heading it sits in.
 * splitMarkdown skips the fences themselves, as it skips any code fence.
 */
function referenceTexts(body: string): string[] {
  const parts: string[] = [];
  for (const fence of findReferenceFences(body)) {
    // A block has no headings of its own, so all of its text is the intro
    const text = splitMarkdown(referenceBlockMarkdown(fence.name)).intro;
    const part = splitMarkdown(body.slice(0, fence.start)).sections.length;
    parts[part] = parts[part] ? `${parts[part]} ${text}` : text;
  }
  return parts;
}

/**
 * Props that only some components take (`loading`, `tabletStack`, `textInput`). Size, appearance and
 * variant props are on nearly every component, so listing them would match every props table.
 */
function distinctiveProps(pages: PageSource[]): Set<string> {
  const nodes = [...new Set(pages.flatMap((p) => p.tables.map((t) => t.node)))];
  const counts = new Map<string, number>();
  for (const node of nodes) {
    for (const row of getPropTableRows(node)) {
      if (!row.isCommon) counts.set(row.prop, (counts.get(row.prop) ?? 0) + 1);
    }
  }
  return new Set([...counts].filter(([, n]) => n <= nodes.length / 4).map(([prop]) => prop));
}

/** A props table section the page renders under its markdown, listing the props that set it apart */
function propsEntry(base: Omit<SearchEntry, 'path' | 'text'>, table: PropsTable, distinct: Set<string>): SearchEntry {
  const title = propsTableTitle(table);
  const props = getPropTableRows(table.node).filter((r) => !r.isCommon && distinct.has(r.prop)).map((r) => r.prop);
  return { ...base, url: `${base.url}#${toHtmlId(title)}`, path: [title], text: props.join(' ') };
}

/**
 * A page's own entry and one per heading, each heading linked by the id its page gives it; `references`
 * holds the reference block text of each part (referenceTexts)
 */
function markdownEntries(base: Omit<SearchEntry, 'path' | 'text'>, description: string, body: string, references: string[] = []): SearchEntry[] {
  const { intro, sections } = splitMarkdown(body);
  const trails = headingTrails(sections);
  const reference = (part: number) => (references[part] ? { reference: references[part] } : {});
  return [
    { ...base, path: [], text: [description, intro].filter(Boolean).join(' '), ...reference(0) },
    ...sections.map((s, i) => ({ ...base, url: s.id ? `${base.url}#${s.id}` : base.url, path: trails[i], text: s.text, ...reference(i + 1) })),
  ];
}

function pageEntries({ sectionIndex, page, body, tables }: PageSource, distinct: Set<string>): SearchEntry[] {
  const section = docsSectionsMeta[sectionIndex];
  const url = `/docs/${section.slug}/${page.slug}`;
  // The changelog repeats "Added" and "Fixed" for every release; rank it under the guides
  const base = { url, page: page.name, section: sectionIndex, ...(page.packageMdPath ? { weight: 0.4 } : {}) };

  if (page.packageMdPath) {
    // The changelog page holds the newest minor version, and each older one has its own page
    const parts = splitChangelog(body);
    const packageName = page.packageMdPath.split('/').slice(0, -1).join('/');
    return [
      ...markdownEntries(base, page.description, latestChangelogMarkdown(parts)),
      ...parts.minors.slice(1).flatMap((minor) => {
        const text = minorPageText(minor, packageName);
        return markdownEntries({ ...base, url: `${url}/${minor.slug}`, page: text.name }, text.description, minor.md);
      }),
    ];
  }

  const entries = markdownEntries(base, page.description, body, referenceTexts(body));
  entries.push(...tables.map((table) => propsEntry(base, table, distinct)));
  return entries;
}

/** Every docs page, its headings and its props tables, in sidebar order */
/** The free tools and the UI blocks, one entry per page, in a section after the docs categories */
function toolAndBlockEntries(section: number): SearchEntry[] {
  return [
    ...TOOLS.map((t) => ({ url: toolHref(t.slug), page: t.name, section, path: [], text: `${t.summary} ${t.description}` })),
    ...BLOCKS.map((b) => ({ url: blockHref(b.slug), page: `${b.name} block`, section, path: [], text: b.description })),
  ];
}

export function buildSearchIndex(root: string): SearchIndex {
  const pages = readPages(root);
  const distinct = distinctiveProps(pages);
  const sections = docsSectionsMeta.map((s, i) => ({ name: s.name, index: String(i + 1).padStart(2, '0') }));
  return {
    sections: [...sections, { name: 'Tools and blocks', index: String(sections.length + 1).padStart(2, '0') }],
    entries: [...pages.flatMap((page) => pageEntries(page, distinct)), ...toolAndBlockEntries(sections.length)],
  };
}
