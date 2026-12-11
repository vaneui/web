'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { Chip, Col, Grid3, Link, NavLink, Row, Stack, Text, Title } from '@vaneui/ui';
import { Brackets } from '../landing/frame';
import {
  BLOCK_CATEGORIES, BLOCK_KINDS, BLOCKS, blockHref, blockKindHref, type BlockCategory, type BlockKind, type BlockMeta,
} from './blocks';
import { BlockThumb } from './BlockThumb';

type Filter = BlockCategory | 'All';

// How many component names a card lists before "and N more"
const USES_SHOWN = 4;

function usesLine(components: string[]) {
  const shown = components.slice(0, USES_SHOWN).join(', ');
  const more = components.length - USES_SHOWN;
  return more > 0 ? `Uses ${shown} and ${more} more` : `Uses ${shown}`;
}

const kindLabel = (kind: BlockKind) => BLOCK_KINDS.find(k => k.kind === kind)!.label;

/** One gallery cell: the live thumbnail, then the name (a link that covers the whole cell) */
function BlockCard({ block }: { block: BlockMeta }) {
  return (
    <Stack xl flexNoWrap primary relative>
      <Brackets/>
      <BlockThumb block={block}/>
      <Col xs>
        <Row justifyBetween itemsBaseline>
          <Title sm tag="h2">
            {/* The ::after stretches the link over the cell, so the thumbnail opens the page too */}
            <Link tag={NextLink} href={blockHref(block.slug)} primary noUnderline
                  className="after:absolute after:inset-0 after:content-['']">
              {block.name}
            </Link>
          </Title>
          <Text xs fontMono uppercase trackingWider tertiary whitespaceNowrap>{kindLabel(block.kind)}</Text>
        </Row>
        <Text sm tertiary>{block.description}</Text>
        <Text xs secondary>{usesLine(block.components)}</Text>
      </Col>
    </Stack>
  );
}

/** Links to the whole gallery and to each kind's page, as a tab bar */
function KindNav({ kind }: { kind?: BlockKind }) {
  const items: { href: string; label: string; count: number; active: boolean }[] = [
    { href: blockKindHref(), label: 'All', count: BLOCKS.length, active: !kind },
    ...BLOCK_KINDS.map(k => ({
      href: blockKindHref(k.kind),
      label: k.plural,
      count: BLOCKS.filter(b => b.kind === k.kind).length,
      active: k.kind === kind,
    })),
  ];
  return (
    <Row noGap borderB flexWrap tag="nav" aria-label="Kinds of blocks">
      {items.map(item => (
        <NavLink key={item.href} md tag={NextLink} href={item.href} active={item.active} indicatorBottom ghost sharp
                 secondary={!item.active} wFit>
          {item.label} <Text tag="span" xs fontMono inheritColor className="opacity-60">{item.count}</Text>
        </NavLink>
      ))}
    </Row>
  );
}

/** The kinds as tabs, category filter chips, and the grid of block cards */
export function BlocksGallery({ kind }: { kind?: BlockKind }) {
  const inKind = kind ? BLOCKS.filter(b => b.kind === kind) : BLOCKS;
  const filters: Filter[] = ['All', ...BLOCK_CATEGORIES.filter(c => inKind.some(b => b.category === c))];
  const [filter, setFilter] = useState<Filter>('All');
  const shown = filter === 'All' ? inKind : inKind.filter(b => b.category === filter);
  const count = (f: Filter) => (f === 'All' ? inKind : inKind.filter(b => b.category === f)).length;
  const noun = kind ? BLOCK_KINDS.find(k => k.kind === kind)!.plural.toLowerCase() : 'blocks';

  return (
    <Col lg wFull>
      <KindNav kind={kind}/>
      <Row xs flexWrap role="group" aria-label="Filter by category">
        {filters.map(f => {
          const active = f === filter;
          return (
            <Chip key={f} tag="button" cursorPointer aria-pressed={active} primary={active} filled={active}
                  onClick={() => setFilter(f)}>
              {f} <Text tag="span" xs fontMono inheritColor className="opacity-60">{count(f)}</Text>
            </Chip>
          );
        })}
      </Row>
      {/* Screen readers hear the new count after a filter is chosen */}
      <span role="status" className="sr-only">
        {filter === 'All' ? `All ${shown.length} ${noun}` : `${shown.length} ${filter} ${noun}`}
      </span>
      <Grid3 divided>
        {shown.map(block => <BlockCard key={block.slug} block={block}/>)}
      </Grid3>
    </Col>
  );
}
