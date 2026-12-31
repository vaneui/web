'use client';

import React from 'react';
import NextLink from 'next/link';
import { Code, Col, Link as VaneLink, Table, Tbody, Td, Text, Th, Thead, Tr } from '@vaneui/ui';
import { getPropTableRows, type PropRow } from './propTableRows';

/** The chips stay on one line: one that wraps lets the Description column shrink to a narrow strip. */
function renderDescription(text: string): React.ReactNode {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.length > 1 && part.startsWith('`') && part.endsWith('`') ? (
      <Code key={i} whitespaceNowrap>{part.slice(1, -1)}</Code>
    ) : (
      part
    ),
  );
}

function sortRows(rows: PropRow[]): PropRow[] {
  return [...rows].sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.prop.localeCompare(b.prop);
  });
}

interface PropsTableProps {
  /** Theme node the rows come from: a component key (`button`) or one part (`menu.item`) */
  node: string;
  /** The table's heading (`Button Props`): it names the scrollable region the table sits in */
  title: string;
}

const HEADINGS = ['Prop', 'Category', 'Default', 'Description'];

function PropsTable({ rows, label }: { rows: PropRow[]; label: string }) {
  return (
    // Below 768px the last two columns start past the screen's edge, so a line above the table says it scrolls.
    <Col xs wFull>
      <Text xs secondary mobileShow data-scroll-cue>
        Scroll the table sideways for the Default and Description columns.
      </Text>
      {/* A tab stop, so a keyboard can scroll it. `relative` clips the hidden "yes" spans, which widened the page. */}
      <Col noGap relative overflowXAuto wFull tabIndex={0} role="region" aria-label={label}>
        <Table className="docs-table">
          <Thead>
            <Tr>
              {HEADINGS.map((heading) => <Th key={heading} scope="col">{heading}</Th>)}
            </Tr>
          </Thead>
          <Tbody>
            {rows.map((row) => (
              // Text and Code break anywhere, which would cut these columns mid-word; only Description may wrap.
              <Tr key={`${row.categoryKey}:${row.prop}`}>
                <Td><Code whitespaceNowrap>{row.prop}</Code></Td>
                <Td><Text sm secondary whitespaceNowrap>{row.category}</Text></Td>
                <Td>
                  {row.isDefault ? (
                    // An aria-label on a paragraph is not read out: the tick is hidden and the cell says yes
                    <Text sm>
                      <span aria-hidden="true">{'✓'}</span>
                      <Text srOnly as="span">yes</Text>
                    </Text>
                  ) : null}
                </Td>
                <Td>{row.description ? <Text sm>{renderDescription(row.description)}</Text> : null}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Col>
    </Col>
  );
}

export function DocsPropsTable({ node, title }: PropsTableProps) {
  const rows = React.useMemo(() => getPropTableRows(node), [node]);
  const componentRows = React.useMemo(
    () => sortRows(rows.filter((r) => !r.isCommon)),
    [rows],
  );
  const commonRows = React.useMemo(
    () => sortRows(rows.filter((r) => r.isCommon)),
    [rows],
  );

  return (
    <>
      {componentRows.length > 0 && <PropsTable rows={componentRows} label={title}/>}
      {commonRows.length > 0 && (
        <details>
          {/* A summary is one control, so the Common Props link goes in the body. */}
          <Text sm secondary cursorPointer as="summary">
            Layout &amp; utility props (gap, padding, hide, items, justify, ...)
          </Text>
          <Col sm paddingY>
            <Text sm secondary>
              Documented on{' '}
              <VaneLink href="/docs/reference/common-props" as={NextLink}>
                Common Props
              </VaneLink>.
            </Text>
            <PropsTable rows={commonRows} label={`${title}: layout and utility`}/>
          </Col>
        </details>
      )}
    </>
  );
}
