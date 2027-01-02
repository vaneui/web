import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { promises as fs } from 'fs';
import path from 'path';
import { Col, PageTitle, Text, Title } from '@vaneui/ui';
import { BASE_OPEN_GRAPH } from '../../constants';
import { JsonLd } from '../../components/JsonLd';
import { Eyebrow } from '../../landing/frame';
import { BLOCK_KINDS, BLOCKS, blockHref, findBlock, partsOf, usedIn } from '../blocks';
import { BlocksShell } from '../BlocksShell';
import { componentDocsHref } from '../componentDocs';
import { blockPageGraph } from '../structuredData';
import { BlockFacts, BlockPager, BlockRelations, BlocksBackLink } from './BlockAside';
import { BlockPreview } from './BlockPreview';
import { BlockSteps } from './BlockSteps';

interface BlockPageProps {
  params: Promise<{ slug: string }>;
}

// Every block is pre-rendered; any other slug is a 404 without rendering
export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return BLOCKS.map(block => ({ slug: block.slug }));
}

// The block's sentence plus the action, within the ~160 characters a search snippet shows
const metaDescription = (description: string) => `${description} Copy the React code.`;

export async function generateMetadata({ params }: BlockPageProps): Promise<Metadata> {
  const { slug } = await params;
  const block = findBlock(slug);
  if (!block) return {};
  const url = blockHref(block.slug);
  const description = metaDescription(block.description);
  // The og:image comes from the co-located opengraph-image route
  return {
    title: block.seoTitle,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...BASE_OPEN_GRAPH,
      type: 'website',
      url,
      title: block.seoTitle,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title: block.seoTitle,
      description,
    },
  };
}

export default async function BlockPage({ params }: BlockPageProps) {
  const { slug } = await params;
  const block = findBlock(slug);
  if (!block) notFound();

  // Written by scripts/build-blocks.ts before the build, with the parts and helpers it imports inlined.
  const source = await fs.readFile(path.join(process.cwd(), 'app/blocks/.generated', `${block.slug}.tsx`), 'utf8');

  // Previous and next among the blocks of the same kind
  const sameKind = BLOCKS.filter(b => b.kind === block.kind);
  const index = sameKind.indexOf(block);
  const prev = sameKind[(index - 1 + sameKind.length) % sameKind.length];
  const next = sameKind[(index + 1) % sameKind.length];
  const components = block.components.map(name => ({ name, href: componentDocsHref(name) }));
  const kind = BLOCK_KINDS.find(k => k.kind === block.kind)!;
  const parts = partsOf(block);
  const users = usedIn(block.slug);
  const kindName = kind.label.toLowerCase();

  return (
    <BlocksShell>
      <JsonLd data={blockPageGraph(block)}/>
      <Col xl wFull>
        <Col>
          <BlocksBackLink kind={block.kind}/>
          <Eyebrow index={String(index + 1).padStart(2, '0')}>{kind.label} · {block.category}</Eyebrow>
          <PageTitle>{block.name}</PageTitle>
          <Text secondary className="max-w-[70ch]">{block.description}</Text>
        </Col>

        <BlockPreview slug={block.slug} name={block.name} kind={block.kind} cardWidth={block.cardWidth}/>

        {parts.length > 0 && (
          <BlockRelations title={`Built from ${parts.length} blocks`} blocks={parts}
                          note={`Each part has its own page and its own code. The file below has them all in it.`}/>
        )}

        <Col>
          <Col sm>
            <Title xl as="h2">Copy the code</Title>
            <Text sm tertiary>
              {parts.length > 0
                ? <>One file with the {kindName}, the {parts.length} blocks it is built from and their sample data.</>
                : <>One file with one component and its sample data.</>}
            </Text>
          </Col>
          <BlockSteps slug={block.slug} source={source}/>
        </Col>

        {users.length > 0 && (
          <BlockRelations title="Used in" blocks={users}
                          note={`This ${kindName} is a part of ${users.length === 1 ? 'this block' : 'these blocks'}, with the same code and data.`}/>
        )}

        <BlockFacts components={components} adapts={block.adapts}/>
        <BlockPager prev={prev} next={next}/>
      </Col>
    </BlocksShell>
  );
}
