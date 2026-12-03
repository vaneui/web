import Markdoc, { type RenderableTreeNode, type Tag } from '@markdoc/markdoc';
import { renderedText, toHtmlId } from '../../app/utils/stringUtils';

/** The component name `DocsMarkdown` maps to the collapsed card of one older minor version */
export const CHANGELOG_MINOR = 'ChangelogMinor';

/** A release heading in the changelog: `## 1.8.5` */
const VERSION = /^(\d+)\.(\d+)\.(\d+)$/;
/** The release date on its own line under the heading: `2026-12-03` */
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export interface ChangelogRelease {
  version: string;
  id: string;
  date?: string;
}

export interface ChangelogMinorGroup {
  /** `1.7` */
  minor: string;
  /** Id of the collapsed card, `id-1-7-x` */
  id: string;
  /** Newest first, as the changelog lists them */
  releases: ChangelogRelease[];
}

function isTag(node: unknown): node is Tag {
  return typeof node === 'object' && node !== null && (node as { $$mdtype?: unknown }).$$mdtype === 'Tag';
}

function versionOf(node: RenderableTreeNode): string | null {
  if (!isTag(node) || node.name !== 'MdHeading' || node.attributes.level !== 2) return null;
  const text = renderedText(node.children).trim();
  return VERSION.test(text) ? text : null;
}

const minorOf = (version: string) => version.split('.').slice(0, 2).join('.');

/** Id of an older minor's card. The `-x` keeps it apart from a release heading of the same name. */
export const minorId = (minor: string) => `${toHtmlId(minor)}-x`;

/**
 * The releases of a changelog's Markdown, grouped by minor version, newest first. The table of
 * contents uses this to list the current minor's releases and one entry per older minor.
 */
export function changelogMinors(headings: Array<{ title: string; id: string; level: number }>): ChangelogMinorGroup[] {
  const groups: ChangelogMinorGroup[] = [];
  for (const heading of headings) {
    if (heading.level !== 1 || !VERSION.test(heading.title)) continue;
    const minor = minorOf(heading.title);
    let group = groups[groups.length - 1];
    if (group?.minor !== minor) {
      group = { minor, id: minorId(minor), releases: [] };
      groups.push(group);
    }
    group.releases.push({ version: heading.title, id: heading.id });
  }
  return groups;
}

/**
 * Collapse every minor version but the newest one in a rendered changelog. The releases of each
 * older minor move, unchanged, into one `ChangelogMinor` tag that carries the minor, the number of
 * releases and the first and last date; `DocsMarkdown` renders it as a closed `<details>`. Run it
 * after the heading ids are set, so every id stays what it was on the one-page changelog.
 */
export function collapseOlderMinors<T extends RenderableTreeNode>(tree: T): T {
  if (!isTag(tree)) return tree;

  const out: RenderableTreeNode[] = [];
  type Current = { minor: string; tag: Tag | null };
  let current = null as Current | null;
  let seenMinors = 0;
  let pendingDate: ChangelogRelease | null = null;

  for (const node of tree.children) {
    const version = versionOf(node);
    if (version) {
      const minor = minorOf(version);
      if (current?.minor !== minor) {
        seenMinors += 1;
        // The newest minor stays on the page as it is; each older one gets its own card
        const tag: Tag | null = seenMinors === 1 ? null : new Markdoc.Tag(CHANGELOG_MINOR, {
          minor, id: minorId(minor), releases: [] as ChangelogRelease[],
        }, []);
        if (tag) out.push(tag);
        current = { minor, tag };
      }
      const release: ChangelogRelease = { version, id: String((node as Tag).attributes.id ?? toHtmlId(version)) };
      if (current.tag) (current.tag.attributes.releases as ChangelogRelease[]).push(release);
      pendingDate = release;
    } else if (pendingDate) {
      // The first block after a heading is the release date, when the release has one
      const text = renderedText(node).trim();
      if (DATE.test(text)) pendingDate.date = text;
      pendingDate = null;
    }

    if (current?.tag) current.tag.children.push(node);
    else out.push(node);
  }

  tree.children = out;
  return tree;
}
