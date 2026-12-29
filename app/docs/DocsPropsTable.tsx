'use client';

import React from 'react';
import NextLink from 'next/link';
import { Code, Col, Text, Link as VaneLink } from '@vaneui/ui';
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

const tableClasses =
  'w-full text-left border-collapse text-sm';
const cellClasses =
  'border-b border-gray-200 dark:border-gray-800 py-2 pr-4 align-top';
// Text sets overflow-wrap: anywhere, which would break these columns mid-word; only Description may wrap.
const narrowCellClasses = `${cellClasses} whitespace-nowrap`;
const headCellClasses =
  'border-b border-gray-200 dark:border-gray-800 py-2 pr-4 font-semibold text-sm text-gray-700 dark:text-gray-300';

function PropsTable({ rows, label }: { rows: PropRow[]; label: string }) {
  return (
    // Below 768px the last two columns start past the screen's edge, so a line above the table says it scrolls.
    <Col xs wFull>
      <Text xs secondary mobileShow data-scroll-cue>
        Scroll the table sideways for the Default and Description columns.
      </Text>
      {/* A tab stop, so a keyboard can scroll it. `relative` clips the hidden "yes" spans, which widened the page. */}
      <div className="relative overflow-x-auto w-full" tabIndex={0} role="region" aria-label={label}>
        <table className={tableClasses}>
          <thead>
            <tr>
              <th scope="col" className={headCellClasses}>Prop</th>
              <th scope="col" className={headCellClasses}>Category</th>
              <th scope="col" className={headCellClasses}>Default</th>
              <th scope="col" className={headCellClasses}>Description</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.categoryKey}:${row.prop}`}>
                <td className={narrowCellClasses}>
                  <Code>{row.prop}</Code>
                </td>
                <td className={narrowCellClasses}>
                  <Text sm secondary>{row.category}</Text>
                </td>
                <td className={narrowCellClasses}>
                  {row.isDefault ? (
                    // An aria-label on a paragraph is not read out: the tick is hidden and the cell says yes
                    <Text sm>
                      <span aria-hidden="true">{'✓'}</span>
                      <Text srOnly as="span">yes</Text>
                    </Text>
                  ) : null}
                </td>
                <td className={cellClasses}>
                  {row.description ? (
                    <Text sm>{renderDescription(row.description)}</Text>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
        <details className="mt-4">
          {/* A summary is one control, so the Common Props link goes in the body. */}
          <summary className="cursor-pointer">
            <Text sm secondary as="span">
              Layout &amp; utility props (gap, padding, hide, items, justify, ...)
            </Text>
          </summary>
          <Col sm className="mt-3">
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
