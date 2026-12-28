'use client'

import React from 'react';
import { CodeBlock } from '../components/CodeBlock';
import { Col, Title, SectionTitle, Text } from '@vaneui/ui';
import { Md, MdTable, type MdTransform } from "@vaneui/md";
import { addHeadingIds } from '../utils/stringUtils';
import { extractFences, type ExtractedFence, type ExtractedFences } from '../../lib/docs/extractFences';
import { fenceKey } from '../../lib/docs/fenceBody.mjs';
import { LivePreview } from './LivePreview';
import { ReferenceBlock } from './reference/registry';
import { Anatomy } from './Anatomy';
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
}

/** The words of a React tree: the head of a Markdown table, as Markdoc renders it */
function textOf(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(' ');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return '';
}

/** The columns of a props table, which a phone cannot show side by side */
const PROPS_COLUMNS = ['prop', 'default', 'description'];

/**
 * A Markdown table. A props table (its head names Prop, Default and Description) is wider than a phone,
 * and on one a line above it says that the table scrolls sideways, as the generated props tables do
 * (DocsPropsTable.tsx). The table itself is the package's, in its scroll box.
 */
function DocsMdTable(props: React.ComponentProps<typeof MdTable>) {
  const [head] = React.Children.toArray(props.children);
  const words = textOf(head).toLowerCase().split(/\s+/);
  if (!PROPS_COLUMNS.every((name) => words.includes(name))) return <MdTable {...props}/>;
  return (
    <Col noGap>
      <Text xs secondary mobileShow data-scroll-cue>
        Scroll the table sideways for the Default and Description columns.
      </Text>
      <MdTable {...props}/>
    </Col>
  );
}

interface MdHeadingProps {
  level: number;
  children: React.ReactNode;
  /** Slug id supplied by the anchorHeadings transform (addHeadingIds). */
  id?: string;
}

function CustomMdHeading({level, children, id}: MdHeadingProps) {
  const titleClasses = "after:content-['#'] after:invisible hover:after:visible after:ml-2 after:opacity-25";

  // Markdown ## (level 2) → Title xl as an h2, ### and below → Title (h3)
  // Level 1 is not expected in markdown body (page title is set by DocsPageContent)
  if (level === 1) {
    return (
      <SectionTitle
        lg
        className={titleClasses}
      >
        <Link href={`#${id}`} id={id}>
          {children}
        </Link>
      </SectionTitle>
    );
  }

  // A docs page steps 30px (page title), 24px (##), 20px (###), 18px and 16px
  let sizeProps = {};
  switch (level) {
    case 2:
      sizeProps = {xl: true, as: 'h2'};
      break;
    case 3:
      sizeProps = {lg: true};
      break;
    case 4:
      sizeProps = {md: true};
      break;
    default:
      sizeProps = {sm: true};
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
/**
 * A fence the page pairs: an extracted demo, preview, hide or inline fence, or a `setup` fence,
 * which holds the data the demos share and is drawn as nothing.
 */
type PageFence = ExtractedFence | { kind: 'setup'; id: null; body: string; line: number };

interface FenceLookup {
  /** fenceKey(body) -> queue of fences with that key, in document order. */
  byBody: Map<string, PageFence[]>;
  /**
   * Per-component-instance memo of the resolved fence. Keyed by `useId()`
   * inside `FenceWithLivePreview`. React 19 Strict Mode double-invokes every
   * component's body in dev — without memoization, the first invocation shifts
   * the queue and the second sees it empty, producing a hydration mismatch
   * (server: live preview box; client: bare CodeBlock). The cache keeps the
   * result stable across both passes.
   */
  byInstance: Map<string, PageFence | null>;
  slug: string | undefined;
}

function buildFenceLookup({ fences, setups }: ExtractedFences, slug: string | undefined): FenceLookup {
  const byBody = new Map<string, PageFence[]>();
  // In document order, so two fences with the same body pair with Markdoc's fences in turn
  const all: PageFence[] = [
    ...fences,
    ...setups.map((setup) => ({ kind: 'setup' as const, id: null, body: setup.body, line: setup.line })),
  ].sort((a, b) => a.line - b.line);
  for (const fence of all) {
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

interface SpecimenBoxProps {
  /** Fence id: the live example is the wrapper `${slug}-${id}` */
  id: string;
  slug: string;
  /** Joined below the live example: a demo's source, none for a preview */
  children?: React.ReactNode;
}

/** A specimen box: the live example on the landing's dot-grid canvas, its source (if any) joined below */
function SpecimenBox({ id, slug, children }: SpecimenBoxProps) {
  return (
    <Col noGap border wFull>
      <Col noGap relative>
        <div aria-hidden="true" className="lp-dots lp-dots--soft"/>
        <Col noGap relative>
          <LivePreview id={id} slug={slug} />
        </Col>
      </Col>
      {children}
    </Col>
  );
}

function FenceWithLivePreview({ content = '', language = 'text' }: MdFenceProps) {
  // A `reference` fence places a block of the visual token reference by name (lib/reference/blocks.mjs)
  if (language === 'reference') return <ReferenceBlock name={content.trim()}/>;
  // An `anatomy` fence draws a component's named parts by key (lib/docs/anatomy.mjs)
  if (language === 'anatomy') return <Anatomy name={content.trim()}/>;
  return <CodeFence content={content} language={language}/>;
}

function CodeFence({ content, language }: Required<MdFenceProps>) {
  const lookup = React.useContext(FenceLookupContext);
  // Stable per-instance ID — same value across Strict Mode's double render so
  // we can memoize the queue.shift() result and avoid the second pass seeing
  // an empty queue.
  const instanceId = React.useId();

  // Only tsx/jsx fences participate in fence pairing.
  const isTsxLike = language === 'tsx' || language === 'jsx';
  let fence: PageFence | undefined;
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

  // A setup fence is no example: its data reaches the demos (build-examples.mjs), not the reader
  if (fence?.kind === 'setup') return null;

  if (
    fence &&
    (fence.kind === 'demo' || fence.kind === 'preview') &&
    fence.id !== null &&
    lookup?.slug !== undefined
  ) {
    // A preview is a picture on the page: the same box as a demo, without the code
    return (
      <SpecimenBox id={fence.id} slug={lookup.slug}>
        {fence.kind === 'demo' && (
          <CodeBlock
            code={content}
            theme="light"
            language={language}
            fileName=""
            attached
          />
        )}
      </SpecimenBox>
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

export function DocsMarkdown({md, slug}: DocsMarkdownProps) {
  // Rebuild the lookup on every render. The lookup's per-body queues are
  // consumed (shifted) as `<Md>` walks the document, which means a single
  // lookup instance is single-use — recomputing here keeps each render pass
  // fresh without relying on refs the linter forbids us from mutating.
  const lookup = buildFenceLookup(extractFences(md), slug);

  return (
    <FenceLookupContext.Provider value={lookup}>
      <Md
        content={md}
        // Docs pages show Markdoc syntax in their samples and use none themselves:
        // includes are expanded before this point (lib/docs/includes.mjs).
        tagSyntax={false}
        transform={anchorHeadings}
        config={{
          components: {
            MdFence: FenceWithLivePreview,
            MdHeading: CustomMdHeading,
            MdTable: DocsMdTable,
          }
        }}
      />
    </FenceLookupContext.Provider>
  );
}
