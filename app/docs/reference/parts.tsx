'use client';

// What the color blocks share: a chip, the "used by" line and the rows of a token table.
import React, { useState } from 'react';
import { Code, Col, IconButton, Row, Text } from '@vaneui/ui';
import {
  SAME_AS_PAGE, SCHEMES, hexText, readability, sharedReadability,
  type ChipStyle, type Scheme, type TokenEntry,
} from '../../../lib/reference/colorTokens';
import { CopyIcon } from '../../components/CopyIcon';
import { useCopy, type CopyState } from '../../utils/useCopy';

export const SCHEME_NAMES: Record<Scheme, string> = { light: 'Light', dark: 'Dark' };

interface TokenChipProps {
  token: string;
  scheme: Scheme;
  chip: ChipStyle;
}

/** Painted with the live property, or the chip's `paint`; a fill the scheme leaves out takes the page color. */
export function TokenChip({ token, scheme, chip }: TokenChipProps) {
  const own = chip.kind === 'fill' ? `var(${token}, var(--color-bg-primary))` : `var(${token})`;
  const style = {
    '--ref-chip': chip.paint?.[scheme] ?? own,
    ...(chip.on ? { '--ref-chip-on': `var(${chip.on})` } : {}),
  } as React.CSSProperties;
  return (
    <span aria-hidden="true" className="ref-chip" data-kind={chip.kind} data-token={token} data-scheme={scheme} style={style}>
      {chip.kind === 'text' ? 'Aa' : null}
    </span>
  );
}

/** A "used by" text with its backticked names as inline code */
export function UsedBy({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) => (
        /^`[^`]+`$/.test(part) ? <Code key={i}>{part.slice(1, -1)}</Code> : <React.Fragment key={i}>{part}</React.Fragment>
      ))}
    </>
  );
}

interface TokenNameProps {
  name: string;
  /** What the button puts on the clipboard */
  copies: string;
  state: CopyState;
  onCopy: (text: string) => void;
}

/** A token's name and its copy button, which stays on the first line of a name that wraps */
export function TokenName({ name, copies, state, onCopy }: TokenNameProps) {
  return (
    <Row sm itemsStart className="ref-name">
      <Text as="span" xs className="ref-name-lines"><Code sm>{name}</Code></Text>
      <IconButton xs ghost secondary aria-label={`Copy ${copies}`} onClick={() => onCopy(copies)}>
        <CopyIcon state={state}/>
      </IconButton>
    </Row>
  );
}

/** The copy buttons of a list: the state of each, and what the status line under the list says */
export function useTokenCopy() {
  const { state, copy } = useCopy();
  const [last, setLast] = useState('');
  const says: Record<CopyState, string> = { idle: '', copying: '', copied: `Copied ${last}`, failed: `Could not copy ${last}` };
  return {
    copyToken: (text: string) => {
      setLast(text);
      void copy(text);
    },
    stateOf: (text: string): CopyState => (text === last ? state : 'idle'),
    status: says[state],
  };
}

/** A token in one scheme: its chip and hex from tokens.json, and how well it reads where it is text */
function SchemeCell({ entry, scheme, reads }: { entry: TokenEntry; scheme: Scheme; reads: string | null }) {
  return (
    <Col sm primary border padding data-theme={scheme} className="ref-scheme">
      <Row sm className="ref-scheme-head">
        <TokenChip token={entry.token} scheme={scheme} chip={entry.chip}/>
        <Col noGap minW0>
          <Text xs secondary>{SCHEME_NAMES[scheme]}</Text>
          <Text sm fontMono>{hexText(entry, scheme) ?? SAME_AS_PAGE}</Text>
        </Col>
      </Row>
      {reads && <Text xs secondary>{reads}</Text>}
    </Col>
  );
}

interface TokenRowsProps {
  entries: readonly TokenEntry[];
  /** What the list holds, for a screen reader: "Role tokens" */
  label: string;
}

/** The copy button puts `var(--color-...)` on the clipboard, says so in a status line and keeps focus. */
export function TokenRows({ entries, label }: TokenRowsProps) {
  const { copyToken, stateOf, status } = useTokenCopy();
  const shared = sharedReadability(entries);

  return (
    <>
      {shared && <Text sm secondary>{shared}</Text>}
      <Col as="ul" role="list" aria-label={label} noGap divided>
        {entries.map((entry) => {
          const copies = `var(${entry.token})`;
          return (
            <li key={entry.token} data-token-row={entry.token} className="ref-row">
              <Col sm className="ref-row-name">
                <TokenName name={entry.token} copies={copies} state={stateOf(copies)} onCopy={copyToken}/>
                <Text sm secondary><UsedBy text={entry.usedBy}/></Text>
              </Col>
              {SCHEMES.map((scheme) => (
                <SchemeCell key={scheme} entry={entry} scheme={scheme} reads={shared ? null : readability(entry, scheme)}/>
              ))}
            </li>
          );
        })}
      </Col>
      <Text srOnly as="span" role="status">{status}</Text>
    </>
  );
}
