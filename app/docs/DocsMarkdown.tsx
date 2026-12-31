'use client'

import React from 'react';
import { CodeBlock } from '../components/CodeBlock';
import { Col, Title, SectionTitle, Text } from '@vaneui/ui';
import { composeTransforms, Md, MdTable, visit, type MdTransform } from "@vaneui/md";
import { addHeadingIds } from '../utils/stringUtils';
import { extractFences, type ExtractedFence, type ExtractedFences } from '../../lib/docs/extractFences';
import { fenceKey } from '../../lib/docs/fenceBody.mjs';
import { LivePreview } from './LivePreview';
import { ReferenceBlock } from './reference/registry';
import { Anatomy } from './Anatomy';
import Link from "next/link";

interface DocsMarkdownProps {
  md: string;
  /** Demos are found by `${slug}-${fenceId}` (build-examples.mjs). Without it every fence is a plain CodeBlock. */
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

/** A Markdown table; a props table among them gets the line that says it scrolls sideways on a phone. */
function DocsMdTable(props: React.ComponentProps<typeof MdTable>) {
  const [head] = React.Children.toArray(props.children);
  const words = textOf(head).toLowerCase().split(/\s+/);
  // MdTable hands a class on to its Table, though its type names none
  const table = <MdTable {...{ ...props, className: 'docs-table' }}/>;
  if (!PROPS_COLUMNS.every((name) => words.includes(name))) return table;
  return (
    <Col noGap>
      <Text xs secondary mobileShow data-scroll-cue>
        Scroll the table sideways for the Default and Description columns.
      </Text>
      {table}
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

  // `##` is an h2, `###` and below an h3. The page title is no part of the markdown body.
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

/** A fence the page pairs: a demo, preview, hide or inline fence, or a `setup` fence, which is drawn as nothing. */
type PageFence = ExtractedFence | { kind: 'setup'; id: null; body: string; line: number };

/** By the content of the fence (`fenceKey`) and its place among fences with the same content. */
interface FenceLookup {
  /** fenceKey(body) -> queue of fences with that key, in document order. */
  byBody: Map<string, PageFence[]>;
  /** React's Strict Mode renders twice in dev, and the second pass would find the queue empty. */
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
  // The same in both renders of Strict Mode.
  const instanceId = React.useId();

  // Only tsx/jsx fences participate in fence pairing.
  const isTsxLike = language === 'tsx' || language === 'jsx';
  let fence: PageFence | undefined;
  if (isTsxLike && lookup) {
    const cached = lookup.byInstance.get(instanceId);
    if (cached !== undefined) {
      // `null` means that an earlier render looked and found none.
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

/** One slugger per pass: shared, it counts a heading twice in Strict Mode. `headingAnchors` leaves out inline code. */
const anchorHeadings: MdTransform = (tree) => addHeadingIds(tree);

/** In a table, which scrolls, a name such as `--color-bg-primary` stays on one line. Code with spaces wraps at them. */
const wholeNamesInTables: MdTransform = (tree) => {
  visit(tree, 'MdTable', (table) => visit(table, 'MdCode', ({ attributes }) => {
    // MdCode sets `whitespaceNormal` itself, and a Code takes one of the two
    if (!/\s/.test(attributes.content)) Object.assign(attributes, { whitespaceNowrap: true, whitespaceNormal: false });
  }));
  return tree;
};

const docsTransform = composeTransforms([anchorHeadings, wholeNamesInTables]);

export function DocsMarkdown({md, slug}: DocsMarkdownProps) {
  // New on every render, because rendering `<Md>` empties its queues.
  const lookup = buildFenceLookup(extractFences(md), slug);

  return (
    <FenceLookupContext.Provider value={lookup}>
      <Md
        content={md}
        // Docs pages show Markdoc syntax and use none: includes are expanded before this point.
        tagSyntax={false}
        transform={docsTransform}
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
