import React from 'react';
import { Col, Row, Text, Title } from '@vaneui/ui';
import { ChevronDown } from 'react-feather';
import type { ChangelogRelease } from '../../lib/docs/changelogGroups';

interface ChangelogMinorProps {
  minor: string;
  id: string;
  releases: ChangelogRelease[];
  children?: React.ReactNode;
}

function dateRange(releases: ChangelogRelease[]): string | null {
  const dates = releases.map(r => r.date).filter((d): d is string => Boolean(d));
  if (!dates.length) return null;
  const first = dates[dates.length - 1];
  const last = dates[0];
  return first === last ? first : `${first} to ${last}`;
}

/**
 * One older minor version on the changelog page, closed: a summary row with the minor, its number
 * of releases and their dates, and the releases themselves inside. The markup stays in the page,
 * so search engines, find in page and the anchor links of every release still reach it.
 */
export function ChangelogMinor({ minor, id, releases, children }: ChangelogMinorProps) {
  const count = releases.length;
  const range = dateRange(releases);
  return (
    <Col tag="details" id={id} block borderT className="group">
      {/* A summary is one control: plain text in it, no links or headings */}
      <Row tag="summary" sm justifyBetween paddingY
           className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <Row tag="span" sm flexWrap itemsBaseline>
          <Title tag="span">{minor}</Title>
          <Text tag="span" sm secondary>
            {count} {count === 1 ? 'release' : 'releases'}: {releases.map(r => r.version).join(', ')}
            {range && <> · {range}</>}
          </Text>
        </Row>
        <ChevronDown aria-hidden="true" className="size-5 shrink-0 opacity-60 transition-transform group-open:rotate-180"/>
      </Row>
      <Col marginB>{children}</Col>
    </Col>
  );
}
