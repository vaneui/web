import React from 'react';
import type { Metadata } from 'next';
import { Col, PageTitle, Text } from '@vaneui/ui';
import { BASE_OPEN_GRAPH } from '../constants';
import { JsonLd } from '../components/JsonLd';
import { BlocksShell } from './BlocksShell';
import { BlocksGallery } from './BlocksGallery';
import { BLOCKS, blockKindHref, type BlockKind } from './blocks';
import { blocksIndexGraph } from './structuredData';

/** The gallery's text for all blocks and for each kind's index page */
export const BLOCK_INDEX_COPY: Record<'all' | BlockKind, { title: string; description: string; heading: string; intro: string }> = {
  all: {
    title: 'Responsive React UI Blocks for Tailwind CSS v4 | VaneUI',
    description: 'Copy-paste React UI blocks built with VaneUI and Tailwind CSS v4: pages, sections, cards and dialogs for dashboards, pricing, sign-up, settings and checkout.',
    heading: 'Responsive React UI Blocks',
    intro: 'Pages, page sections, cards and dialogs built from VaneUI components, ready to copy into your project. Preview each one at the widths it takes, in light and dark.',
  },
  page: {
    title: 'Page Templates for React + Tailwind CSS | VaneUI',
    description: 'Whole screens built with VaneUI and Tailwind CSS v4: dashboards, settings, billing, an inbox, sign-in, checkout and a landing page, each one file to copy.',
    heading: 'Page Templates',
    intro: 'Whole screens: dashboards, settings, billing, an inbox, sign-in, checkout and a landing page. Each one is a single file to copy.',
  },
  section: {
    title: 'Page Section Blocks for React + Tailwind CSS | VaneUI',
    description: 'Full-width page sections built with VaneUI and Tailwind CSS v4: navbars, heroes, features, pricing, FAQs, forms, tables and footers, each one file to copy.',
    heading: 'Page Sections',
    intro: 'The full-width parts of a page: navbars, heroes, features, pricing, FAQs, forms, tables and footers. Each one previews at 390, 768, 1024 and 1280px.',
  },
  card: {
    title: 'Chart, Stat and UI Cards for React + Tailwind CSS | VaneUI',
    description: 'Cards built with VaneUI and Tailwind CSS v4: area, line, bar and donut charts, stat cards, forms, tables and empty states, at the widths they take in a grid.',
    heading: 'Cards',
    intro: 'Boxes for a grid or a sidebar: charts, stat cards with trend lines and gauges, forms, tables and empty states. Each one previews at the widths a card takes in a layout, from 320 to 960px.',
  },
  dialog: {
    title: 'Dialog and Modal Blocks for React + Tailwind CSS | VaneUI',
    description: 'Modal dialogs built with VaneUI and Tailwind CSS v4: confirm delete, invite people, share a report, upgrade, export and feedback, each one file to copy.',
    heading: 'Dialogs',
    intro: 'Dialogs that open over a page: confirmations, invites, sharing, upgrades and exports. Each one opens from its button, keeps the keyboard inside and closes with Escape.',
  },
};

export function blocksIndexMetadata(kind?: BlockKind): Metadata {
  const { title, description } = BLOCK_INDEX_COPY[kind ?? 'all'];
  const url = blockKindHref(kind);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...BASE_OPEN_GRAPH, type: 'website', url, title, description },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/** The gallery page: all blocks, or the blocks of one kind */
export function BlocksIndex({ kind }: { kind?: BlockKind }) {
  const copy = BLOCK_INDEX_COPY[kind ?? 'all'];
  const blocks = kind ? BLOCKS.filter(b => b.kind === kind) : BLOCKS;
  return (
    <BlocksShell>
      <JsonLd data={blocksIndexGraph({ name: copy.heading, description: copy.description, path: blockKindHref(kind), blocks })}/>
      <Col xl wFull>
        <Col>
          <PageTitle>{copy.heading}</PageTitle>
          <Text lg secondary className="max-w-[60ch]">{copy.intro}</Text>
        </Col>
        <BlocksGallery kind={kind}/>
      </Col>
    </BlocksShell>
  );
}
