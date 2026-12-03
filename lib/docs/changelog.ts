/**
 * The changelog page in parts: the newest minor version stays on /docs/reference/changelog, and
 * each older minor gets a page of its own at /docs/reference/changelog/<major>-<minor>. The
 * Markdown is the package's CHANGELOG.md as the docs show it (packageMarkdownBody); the `.md`
 * route and llms.txt keep serving the whole file.
 */
import { toHtmlId } from '../../app/utils/stringUtils';

export interface ChangelogRelease {
  /** `1.7.2` */
  version: string;
  /** The heading's id on its page, `id-1-7-2` */
  id: string;
  /** `2026-11-22`, from the date line under the heading */
  date?: string;
}

export interface ChangelogMinor {
  /** `1.7` */
  minor: string;
  /** URL segment of its page, `1-7` */
  slug: string;
  /** Newest first, as the changelog lists them */
  releases: ChangelogRelease[];
  /** Its releases' Markdown, headings included */
  md: string;
}

/** One minor version of the changelog, as the pages link to it */
export interface ChangelogMinorLink {
  /** `1.7` */
  minor: string;
  href: string;
  /** `3 releases: 1.7.2, 1.7.1, 1.7.0 · 2026-11-20 to 2026-11-22` */
  summary: string;
}

export interface ChangelogParts {
  /** The Markdown before the first release */
  intro: string;
  /** Newest first. The first one is the newest minor, shown on the changelog page itself */
  minors: ChangelogMinor[];
}

const RELEASE = /^##[ \t]+(\d+)\.(\d+)\.(\d+)[ \t]*$/;
const DATE = /^`?(\d{4}-\d{2}-\d{2})`?[ \t]*$/;
const FENCE = /^\s{0,3}(`{3,}|~{3,})/;

export const minorSlug = (minor: string) => minor.replace(/\./g, '-');

/** Split the changelog's Markdown at its release headings (`## 1.8.5`), outside code fences */
export function splitChangelog(body: string): ChangelogParts {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const intro: string[] = [];
  const minors: Array<ChangelogMinor & { lines: string[] }> = [];
  let fence: string | null = null;
  let pendingDate: ChangelogRelease | null = null;

  for (const line of lines) {
    const fenceMatch = line.match(FENCE);
    const release = fence ? null : line.match(RELEASE);
    if (fenceMatch) {
      if (!fence) fence = fenceMatch[1];
      else if (fenceMatch[1][0] === fence[0] && fenceMatch[1].length >= fence.length) fence = null;
    }

    if (release) {
      const version = `${release[1]}.${release[2]}.${release[3]}`;
      const minor = `${release[1]}.${release[2]}`;
      let group = minors[minors.length - 1];
      if (group?.minor !== minor) {
        group = { minor, slug: minorSlug(minor), releases: [], md: '', lines: [] };
        minors.push(group);
      }
      pendingDate = { version, id: toHtmlId(version) };
      group.releases.push(pendingDate);
      group.lines.push(line);
      continue;
    }

    const group = minors[minors.length - 1];
    if (!group) {
      intro.push(line);
      continue;
    }
    group.lines.push(line);
    if (pendingDate && line.trim()) {
      const date = line.trim().match(DATE);
      if (date) pendingDate.date = date[1];
      pendingDate = null;
    }
  }

  return {
    intro: intro.join('\n').trim(),
    minors: minors.map(({ lines: groupLines, ...minor }) => ({ ...minor, md: groupLines.join('\n').trim() })),
  };
}

/** The changelog page's own Markdown: the intro and the newest minor */
export function latestChangelogMarkdown(parts: ChangelogParts): string {
  return [parts.intro, parts.minors[0]?.md ?? ''].filter(Boolean).join('\n\n') + '\n';
}

/** The first and last release dates of a minor, `2026-11-20 to 2026-11-22` */
export function minorDateRange(minor: ChangelogMinor): string | undefined {
  const dates = minor.releases.map(r => r.date).filter((d): d is string => Boolean(d));
  if (!dates.length) return undefined;
  const first = dates[dates.length - 1];
  const last = dates[0];
  return first === last ? first : `${first} to ${last}`;
}

/** `1.7.0 to 1.7.2`, or the one version */
export function minorVersionRange(minor: ChangelogMinor): string {
  const first = minor.releases[minor.releases.length - 1]?.version;
  const last = minor.releases[0]?.version;
  return first === last ? first : `${first} to ${last}`;
}

/**
 * Where a link to a release that moved off the changelog page goes: `#id-1-6-0` on the changelog
 * page is now `<base>/1-6#id-1-6-0`. Null for anything else, a release of the newest minor included.
 */
export function movedReleaseHref(hash: string, base: string, olderSlugs: readonly string[]): string | null {
  const match = hash.replace(/^#/, '').match(/^id-(\d+)-(\d+)-\d+$/);
  if (!match) return null;
  const slug = `${match[1]}-${match[2]}`;
  return olderSlugs.includes(slug) ? `${base}/${slug}#${hash.replace(/^#/, '')}` : null;
}

/** A minor's link: `<base>/1-7`, or the changelog page itself for the newest minor */
export function minorLink(minor: ChangelogMinor, base: string, latest = false): ChangelogMinorLink {
  const count = minor.releases.length;
  const dates = minorDateRange(minor);
  const releases = `${count} ${count === 1 ? 'release' : 'releases'}: ${minor.releases.map(r => r.version).join(', ')}`;
  return {
    minor: minor.minor,
    href: latest ? base : `${base}/${minor.slug}`,
    summary: dates ? `${releases} · ${dates}` : releases,
  };
}

/** The changelog's minor pages: every minor but the newest, each with its neighbours */
export function olderMinorPages(parts: ChangelogParts, base: string): Array<{
  minor: ChangelogMinor;
  newer: ChangelogMinorLink & { latest?: boolean };
  older?: ChangelogMinorLink;
}> {
  return parts.minors.slice(1).map((minor, i) => {
    const newerMinor = parts.minors[i];
    const olderMinor = parts.minors[i + 2];
    return {
      minor,
      newer: { ...minorLink(newerMinor, base, i === 0), ...(i === 0 ? { latest: true } : {}) },
      older: olderMinor ? minorLink(olderMinor, base) : undefined,
    };
  });
}

/** The name, title and description of an older minor's page */
export function minorPageText(minor: ChangelogMinor, packageName: string) {
  const versions = minorVersionRange(minor);
  const dates = minorDateRange(minor);
  return {
    name: `Changelog ${minor.minor}`,
    seoTitle: `${packageName} ${minor.minor} Release Notes | VaneUI`,
    description: `Release notes for ${packageName} ${versions}${dates ? `, released ${dates}` : ''}: `
      + `added props and components, changes and fixes. The changelog page has the latest version.`,
  };
}
