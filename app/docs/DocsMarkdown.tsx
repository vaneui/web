'use client'

import React from 'react';
import { CodeBlock } from '../components/CodeBlock';
import { Col, Title, SectionTitle } from '@vaneui/ui';
import { Md, type MdTransform } from "@vaneui/md";
import { addHeadingIds } from '../utils/stringUtils';
import { CHANGELOG_MINOR, collapseOlderMinors } from '../../lib/docs/changelogGroups';
import { ChangelogMinor } from './ChangelogMinor';
import { extractFences, type ExtractedFence } from '../../lib/docs/extractFences';
import { fenceKey } from '../../lib/docs/fenceBody.mjs';
import { LivePreview } from './LivePreview';
import Link from "next/link";

interface DocsMarkdownProps {
  md: string;
  /**
   * Page slug — used to look up live-preview wrappers in the auto-generated
   * registry. Wrappers are keyed `${slug}-${fenceId}` (matching the file naming
   * in build-examples.mjs). Optional: when omitted, fences fall through to
   * plain CodeBlock rendering (used by the legacy TSX-array `parts.map` flow,
   * where `example.md` is short narrative prose with no demo fences).
   */
  slug?: string;
  /** The changelog: every minor version but the newest renders closed (lib/docs/changelogGroups.ts) */
  changelog?: boolean;
}

interface MdHeadingProps {
  level: number;
  children: React.ReactNode;
  /** Slug id supplied by the anchorHeadings transform (addHeadingIds). */
  id?: string;
}

function CustomMdHeading({level, children, id}: MdHeadingProps) {
  const titleClasses = "after:content-['#'] after:invisible hover:after:visible after:ml-2 after:opacity-25";

  // Markdown ## (level 2) → SectionTitle (h2), ### and below → Title (h3)
  // Level 1 is not expected in markdown body (page title is set by DocsPageContent)
  if (level <= 2) {
    const sizeProps = level === 1 ? {lg: true} : {md: true};
    return (
      <SectionTitle
        {...sizeProps}
        className={titleClasses}
      >
        <Link href={`#${id}`} id={id}>
          {children}
        </Link>
      </SectionTitle>
    );
  }

  let sizeProps = {};
  switch (level) {
    case 3:
      sizeProps = {md: true};
      break;
    case 4:
      sizeProps = {sm: true};
      break;
    default:
      sizeProps = {xs: true};
  }

  return (
    <Title
      {...sizeProps}
      className={titleClasses}
    >
      <Link href={`#${id}`} id={id}>
        {children}
      </Link>
    </Title>
  );
}

/**
 * Pairing is done by content match: the Nth `tsx`/`jsx` fence Markdoc emits
 * with content C is the entry in `fences[]` whose body has the same
 * `fenceKey` (lib/docs/fenceBody.mjs: line endings, trailing whitespace and
 * common indentation normalized) AND whose ordinal position among same-key
 * fences also matches. A simple Map keyed on body text suffices because
 * identical fence bodies are rare in practice; on collision we shift to the
 * next entry with the same key so duplicates still pair correctly without
 * relying on render-order side effects (which React 19 forbids in components).
 */
interface FenceLookup {
  /** fenceKey(body) -> queue of fences with that key, in document order. */
  byBody: Map<string, ExtractedFence[]>;
  /**
   * Per-component-instance memo of the resolved fence. Keyed by `useId()`
   * inside `FenceWithLivePreview`. React 19 Strict Mode double-invokes every
   * component's body in dev — without memoization, the first invocation shifts
   * the queue and the second sees it empty, producing a hydration mismatch
   * (server: live preview box; client: bare CodeBlock). The cache keeps the
   * result stable across both passes.
   */
  byInstance: Map<string, ExtractedFence | null>;
  slug: string | undefined;
}

function buildFenceLookup(fences: ExtractedFence[], slug: string | undefined): FenceLookup {
  const byBody = new Map<string, ExtractedFence[]>();
  for (const fence of fences) {
    const key = fenceKey(fence.body);
    const queue = byBody.get(key);
    if (queue) queue.push(fence);
    else byBody.set(key, [fence]);
  }
  return { byBody, byInstance: new Map(), slug };
}

const FenceLookupContext = React.createContext<FenceLookup | null>(null);

interface MdFenceProps {
  content?: string;
  language?: string;
}

function FenceWithLivePreview({ content = '', language = 'text' }: MdFenceProps) {
  const lookup = React.useContext(FenceLookupContext);
  // Stable per-instance ID — same value across Strict Mode's double render so
  // we can memoize the queue.shift() result and avoid the second pass seeing
  // an empty queue.
  const instanceId = React.useId();

  // Only tsx/jsx fences participate in fence pairing.
  const isTsxLike = language === 'tsx' || language === 'jsx';
  let fence: ExtractedFence | undefined;
  if (isTsxLike && lookup) {
    const cached = lookup.byInstance.get(instanceId);
    if (cached !== undefined) {
      // Second (or later) render of this instance — return the previously
      // resolved fence. `null` means we already looked and didn't find one.
      fence = cached ?? undefined;
    } else {
      const queue = lookup.byBody.get(fenceKey(content));
      if (queue && queue.length > 0) {
        fence = queue.shift();
      }
      lookup.byInstance.set(instanceId, fence ?? null);
    }
  }

  if (
    fence &&
    fence.kind === 'demo' &&
    fence.id !== null &&
    lookup?.slug !== undefined
  ) {
    // A specimen box: the live example on the landing's dot-grid canvas, its source joined below
    return (
      <Col noGap border wFull>
        <Col noGap relative>
          <div aria-hidden="true" className="lp-dots lp-dots--soft"/>
          <Col noGap relative>
            <LivePreview id={fence.id} slug={lookup.slug} />
          </Col>
        </Col>
        <CodeBlock
          code={content}
          theme="light"
          language={language}
          fileName=""
          attached
        />
      </Col>
    );
  }

  return (
    <CodeBlock
      code={content}
      theme="light"
      language={language}
      fileName=""
    />
  );
}

/**
 * The slugger carries the duplicate-heading counter, so it must not outlive one
 * pass over the tree. `Md` parses and transforms in its own render body, which
 * Strict Mode invokes twice against the same `transform` prop — a slugger built
 * once per render therefore counted every heading twice on the second pass
 * (`basic-usage` server-side, `basic-usage-2` on the client) and desynced
 * hydration. addHeadingIds builds one per invocation, so the transform is idempotent.
 *
 * Not @vaneui/md's `headingAnchors`: its heading text leaves out inline code, so
 * "Uncontrolled with `defaultOpen`" got `#uncontrolled-with` while the table of
 * contents linked to `#uncontrolled-with-defaultopen`.
 */
const anchorHeadings: MdTransform = (tree) => addHeadingIds(tree);

/** The changelog: heading ids first, so they stay those of the full list, then the older minors close */
const changelogTransform: MdTransform = (tree) => collapseOlderMinors(addHeadingIds(tree));

/**
 * A link to a release inside a closed changelog minor (`#id-1-6-0`) opens that minor and scrolls
 * to the release, on load and when the hash changes in the page.
 */
function useOpenHashTarget(enabled: boolean) {
  React.useEffect(() => {
    if (!enabled) return;
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      const details = target?.closest('details');
      if (!target || !details || details.open) return;
      details.open = true;
      target.scrollIntoView({ block: 'start' });
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [enabled]);
}

export function DocsMarkdown({md, slug, changelog}: DocsMarkdownProps) {
  useOpenHashTarget(Boolean(changelog));
  // Rebuild the lookup on every render. The lookup's per-body queues are
  // consumed (shifted) as `<Md>` walks the document, which means a single
  // lookup instance is single-use — recomputing here keeps each render pass
  // fresh without relying on refs the linter forbids us from mutating.
  const fences = extractFences(md).fences;
  const lookup = buildFenceLookup(fences, slug);

  return (
    <FenceLookupContext.Provider value={lookup}>
      <Md
        content={md}
        // Docs pages show Markdoc syntax in their samples and use none themselves:
        // includes are expanded before this point (lib/docs/includes.mjs).
        tagSyntax={false}
        transform={changelog ? changelogTransform : anchorHeadings}
        config={{
          components: {
            MdFence: FenceWithLivePreview,
            MdHeading: CustomMdHeading,
            [CHANGELOG_MINOR]: ChangelogMinor,
          }
        }}
      />
    </FenceLookupContext.Provider>
  );
}
