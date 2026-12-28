'use client';

// Every token of @vaneui/ui/tokens.json (`reference` fence all-tokens), grouped: one row per token
// with its CSS name (or its tokens.json path where it has none), a copy button, a sample, its
// value or its light and dark values, and its own description; a group's own description leads its
// rows. A search field filters the rows as you type, by their text or by what their group is for
// (its name and description), and a select by group; both live
// in the URL (`?q=`, `?group=`), so Back and a shared link keep them, and the count of rows shown is
// announced politely. The page is prerendered without a query, so the server and hydration show
// every row, and without a script every row shows and the controls are hidden.
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { Code, Col, IconButton, Input, Label, Row, Select, Text } from '@vaneui/ui';
import {
  ALL_TOKEN_GROUPS, GROUP_DESCRIPTIONS, allTokenGroups, groupLeads, plainText,
  type RowValue, type TokenGroupId, type TokenRow,
} from '../../../lib/reference/tokens';
import { chipOf } from '../../../lib/reference/colorTokens';
import { SCHEME_NAMES, TokenChip, UsedBy } from './parts';

const GROUPS = allTokenGroups();
const TOTAL = GROUPS.reduce((n, g) => n + g.rows.length, 0);
const ALL = 'all';

const CHANGE_EVENT = 'reference-all-tokens';
const subscribe = (onChange: () => void) => {
  window.addEventListener('popstate', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
};
const currentSearch = () => window.location.search;
const noSearch = () => '';

/** Sets or drops one query parameter in place of the current history entry, so Back still leaves the page */
function setParam(name: 'q' | 'group', value: string) {
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  if (value && value !== ALL) params.set(name, value);
  else params.delete(name);
  const query = params.toString();
  window.history.replaceState(window.history.state, '', `${pathname}${query ? `?${query}` : ''}${hash}`);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const isGroup = (value: string | null): value is TokenGroupId => ALL_TOKEN_GROUPS.some((g) => g.id === value);

/** The label a value carries in its row: the scheme of a light and dark pair */
const valueLabel = (row: TokenRow, value: RowValue) => (row.values.length > 1 && value.scheme ? SCHEME_NAMES[value.scheme] : null);

/**
 * The text of a row, as the browser reads it (textContent): the row renders these strings, in this
 * order, as its only text, with a space between them, so the search finds what the reader sees
 */
function rowText(row: TokenRow): string {
  const parts = [row.name];
  for (const value of row.values) {
    const label = valueLabel(row, value);
    if (label) parts.push(label);
    parts.push(value.text);
  }
  if (row.own) parts.push(row.own);
  else if (row.note) parts.push(plainText(row.note));
  return parts.join(' ');
}

/** A small curve of a cubic-bezier, y up */
function MiniCurve({ points }: { points: readonly number[] }) {
  const [x1, y1, x2, y2] = points.map((p) => p * 100);
  return (
    <svg className="ref-mini-curve" viewBox="-6 -6 112 112" aria-hidden="true">
      <path d={`M0 100 C${x1} ${100 - y1} ${x2} ${100 - y2} 100 0`}/>
    </svg>
  );
}

/**
 * What a value draws: a chip for a color (a scheme color painted with its live custom property in
 * that scheme, any other with its tokens.json value), a tile for a shadow, a bar for a length or a
 * duration, a corner for a radius, a curve, letters at a type size or in a family
 */
function Sample({ row, value }: { row: TokenRow; value: RowValue }) {
  if (row.kind === 'color' && value.color) {
    if (row.name.startsWith('--color-') && value.scheme) {
      // A line on a fill is drawn as one, as in its token table; every other color as a square
      const chip = chipOf(row.name);
      return <TokenChip token={row.name} scheme={value.scheme} chip={chip?.kind === 'line' ? chip : { kind: 'fill' }}/>;
    }
    const { hex, alpha } = value.color;
    const paint = alpha < 1 ? `color-mix(in srgb, ${hex} ${Math.round(alpha * 1000) / 10}%, transparent)` : hex;
    return (
      <span aria-hidden="true" className="ref-chip" data-kind="fill" data-token={value.path} style={{ '--ref-chip': paint } as React.CSSProperties}/>
    );
  }
  if (row.kind === 'shadow' && row.css) return <span aria-hidden="true" className="ref-sample-shadow" style={{ boxShadow: `var(${row.css})` }}/>;
  if (row.kind === 'length' && value.amount !== undefined) {
    if (row.group === 'radius') return <span aria-hidden="true" className="ref-sample-corner" style={{ borderStartStartRadius: `${value.amount}px` }}/>;
    return <span aria-hidden="true" className="ref-sample-track"><span className="ref-sample-bar" style={{ width: `min(${value.amount}px, 100%)` }}/></span>;
  }
  if (row.kind === 'duration' && value.amount !== undefined) {
    return <span aria-hidden="true" className="ref-sample-track"><span className="ref-sample-bar" style={{ width: `${Math.min(value.amount / 3, 100)}%` }}/></span>;
  }
  if (row.kind === 'curve' && value.points) return <MiniCurve points={value.points}/>;
  if (row.kind === 'type' && value.type) {
    return <span aria-hidden="true" className="ref-sample-letters" style={{ fontSize: `${value.type.fontSize}px`, lineHeight: `${value.type.lineHeight}px`, fontWeight: value.type.weight }}/>;
  }
  if (row.kind === 'family' && row.css) return <span aria-hidden="true" className="ref-sample-letters" style={{ fontFamily: `var(${row.css})` }}/>;
  return null;
}

/** One value: its sample and its text, in its scheme where it has one */
function Value({ row, value }: { row: TokenRow; value: RowValue }) {
  const label = valueLabel(row, value);
  return (
    <span className="ref-token-value" data-theme={label ? value.scheme ?? undefined : undefined} data-schemed={label ? 'true' : undefined}>
      <Sample row={row} value={value}/>
      <span className="ref-token-value-text">
        {label && <Text as="span" xs secondary>{label}</Text>}
        {label ? ' ' : null}
        <Text as="span" sm fontMono tabularNums className="ref-token-value-number">{value.text}</Text>
      </span>
    </span>
  );
}

interface RowProps {
  row: TokenRow;
  shown: boolean;
  copied: boolean;
  onCopy: (row: TokenRow) => void;
}

function TokenListRow({ row, shown, copied, onCopy }: RowProps) {
  return (
    <li data-token-row={row.name} className="ref-token-row" hidden={!shown}>
      <Row sm itemsStart className="ref-token-name">
        <Code sm>{row.name}</Code>
        <IconButton xs ghost secondary aria-label={`Copy ${row.copy}`} onClick={() => onCopy(row)}>
          {copied ? <Check aria-hidden="true"/> : <Copy aria-hidden="true"/>}
        </IconButton>
      </Row>
      {' '}
      <div className="ref-token-body">
        <div className="ref-token-values">
          {row.values.map((value, i) => (
            <React.Fragment key={value.path}>
              {i ? ' ' : null}
              <Value row={row} value={value}/>
            </React.Fragment>
          ))}
        </div>
        {row.own || row.note ? ' ' : null}
        {row.own && <Text sm secondary>{row.own}</Text>}
        {!row.own && row.note && <Text sm secondary><UsedBy text={row.note}/></Text>}
      </div>
    </li>
  );
}

const TEXTS = new Map(GROUPS.flatMap((g) => g.rows.map((row) => [row.name, rowText(row).toLowerCase()] as const)));

/**
 * The text of a group outside its rows, as the browser reads it: its name, what it is for and the
 * descriptions its rows take from it. A search that this text holds shows every row of the group,
 * so "padding" finds the spacing steps and "elevation" the shadows, whose own rows never say so.
 */
const GROUP_TEXTS = new Map(GROUPS.map((g) => [g.id, [
  g.label,
  GROUP_DESCRIPTIONS[g.id],
  ...groupLeads(g.rows).map((lead) => `${lead.from}: ${lead.text}`),
].join(' ').replace(/\s+/g, ' ').toLowerCase()] as const));

export default function AllTokens() {
  const search = useSyncExternalStore(subscribe, currentSearch, noSearch);
  const params = new URLSearchParams(search);
  const query = params.get('q') ?? '';
  const chosen = params.get('group');
  const group: TokenGroupId | typeof ALL = isGroup(chosen) ? chosen : ALL;

  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = (row: TokenRow) => {
    // Emptied first, so copying the same token again is announced again
    setStatus('');
    navigator.clipboard.writeText(row.copy).then(() => {
      setStatus(`Copied ${row.copy}`);
      setCopied(row.name);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 1500);
    }, () => setStatus(`Could not copy ${row.copy}`));
  };

  const needle = query.toLowerCase();
  const found = (groupId: TokenGroupId, row: TokenRow) => !needle
    || (TEXTS.get(row.name) ?? '').includes(needle)
    || (GROUP_TEXTS.get(groupId) ?? '').includes(needle);
  const isShown = (groupId: TokenGroupId, row: TokenRow) => (group === ALL || group === groupId) && found(groupId, row);
  const shownCount = GROUPS.reduce((n, g) => n + g.rows.filter((row) => isShown(g.id, row)).length, 0);

  return (
    <div data-reference="all-tokens" className="ref-block">
      <Col>
        <Row flexWrap itemsEnd className="ref-token-controls noscript:hidden">
          <Label className="ref-token-search">
            Search tokens
            <Input
              type="search"
              value={query}
              onChange={(event) => setParam('q', event.target.value)}
              prefix={<Search aria-hidden="true"/>}
              placeholder="Name, value or description"
              autoComplete="off"
              spellCheck={false}
            />
          </Label>
          <Label>
            Group
            <Select value={group} onChange={(event) => setParam('group', event.target.value)}>
              <option value={ALL}>All groups</option>
              {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
            </Select>
          </Label>
        </Row>
        <Text sm secondary role="status" tabularNums>
          {shownCount === TOTAL ? `${TOTAL} tokens` : `${shownCount} of ${TOTAL} tokens`}
        </Text>
        {GROUPS.map((g) => {
          const any = g.rows.some((row) => isShown(g.id, row));
          return (
            <div key={g.id} data-token-group={g.id} className="ref-token-group" hidden={!any}>
              <Col sm>
                <Text fontSemibold>{g.label}</Text>
                <Text sm secondary>{GROUP_DESCRIPTIONS[g.id]}</Text>
                {groupLeads(g.rows).map((lead) => (
                  <Text key={lead.from} sm secondary><Code xs>{lead.from}</Code>: {lead.text}</Text>
                ))}
              </Col>
              <Col as="ul" role="list" aria-label={`${g.label} tokens`} noGap divided>
                {g.rows.map((row) => (
                  <TokenListRow key={row.name} row={row} shown={isShown(g.id, row)} copied={copied === row.name} onCopy={copy}/>
                ))}
              </Col>
            </div>
          );
        })}
        {shownCount === 0 && <Text sm secondary>No token holds &ldquo;{query}&rdquo;.</Text>}
      </Col>
      <Text srOnly as="span" role="status">{status}</Text>
    </div>
  );
}

