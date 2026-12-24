'use client'

import React from 'react';
import Link from 'next/link';
import { Col, Divider, Grid2, Row, Text, Title } from '@vaneui/ui';
import { ArrowRight } from 'react-feather';
import { Eyebrow } from '../landing/frame';
import { DocsTile } from './DocsTile';
import type { ChangelogMinorLink } from '../../lib/docs/changelog';

/** The changelog's own headings take a `#` anchor on hover, as the Markdown headings do */
const titleClasses = "after:content-['#'] after:invisible hover:after:visible after:ml-2 after:opacity-25";

/** The changelog page's list of the older minor versions, each a link to its own page */
export function ChangelogEarlierVersions({ id, title, versions }: { id: string; title: string; versions: ChangelogMinorLink[] }) {
  return (
    <Col wFull marginT>
      {/* The size and the space above of the release headings it follows */}
      <Title xl tag="h2" marginT className={titleClasses}>
        <Link href={`#${id}`} id={id}>{title}</Link>
      </Title>
      <Col noGap>
        {versions.map(v => (
          <Row key={v.minor} href={v.href} tag={Link} justifyBetween paddingY borderT>
            <Row tag="span" sm flexWrap itemsBaseline>
              <Title tag="span">{v.minor}</Title>
              <Text tag="span" sm secondary>{v.summary}</Text>
            </Row>
            <ArrowRight aria-hidden="true" className="lp-nudge size-4 shrink-0 opacity-50"/>
          </Row>
        ))}
      </Col>
    </Col>
  );
}

/** Under an older minor's releases: links to the next newer and the next older minor */
export function ChangelogPager({ index, newer, older }: {
  /** The section's `[09]` index, as on the page's other eyebrows */
  index: string;
  newer?: ChangelogMinorLink & { latest?: boolean };
  older?: ChangelogMinorLink;
}) {
  return (
    <Col lg wFull tag="nav" aria-label="Other versions">
      <Divider/>
      <Eyebrow index={index}>Other versions</Eyebrow>
      <Grid2 divided>
        {newer && (
          <DocsTile href={newer.href} name={`Newer: ${newer.minor}${newer.latest ? ' (latest)' : ''}`} description={newer.summary}/>
        )}
        {older && <DocsTile href={older.href} name={`Older: ${older.minor}`} description={older.summary}/>}
      </Grid2>
    </Col>
  );
}
