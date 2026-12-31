'use client';

// What the color blocks share: a chip, the "used by" line and the rows of a token table.
import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Code, Col, IconButton, Row, Text } from '@vaneui/ui';
import {
  SAME_AS_PAGE, SCHEMES, contrastOf, formatRatio, hexText,
  type ChipStyle, type Scheme, type TokenEntry,
} from '../../../lib/reference/colorTokens';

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
  copied: boolean;
  onCopy: () => void;
}

/** A token's name and its copy button, which stays on the first line of a name that wraps */
export function TokenName({ name, copies, copied, onCopy }: TokenNameProps) {
  return (
    <Row sm itemsStart className="ref-name">
      <Text as="span" xs className="ref-name-lines"><Code sm>{name}</Code></Text>
      <IconButton xs ghost secondary aria-label={`Copy ${copies}`} onClick={onCopy}>
        {copied ? <Check aria-hidden="true"/> : <Copy aria-hidden="true"/>}
      </IconButton>
    </Row>
  );
}

/** A token in one scheme: its chip and hex from tokens.json, and its contrast where it is text */
function SchemeCell({ entry, scheme }: { entry: TokenEntry; scheme: Scheme }) {
  const contrast = contrastOf(entry).flatMap((line) => {
    const ratio = line[scheme];
    return ratio === null ? [] : [`${formatRatio(ratio)} on ${line.label}`];
  });
  return (
    <Col sm primary border padding data-theme={scheme} className="ref-scheme">
      <Row sm className="ref-scheme-head">
        <TokenChip token={entry.token} scheme={scheme} chip={entry.chip}/>
        <Col noGap minW0>
          <Text xs secondary>{SCHEME_NAMES[scheme]}</Text>
          <Text sm fontMono>{hexText(entry, scheme) ?? SAME_AS_PAGE}</Text>
        </Col>
      </Row>
      {contrast.length > 0 && (
        <Col noGap>
          {contrast.map((line) => <Text key={line} xs secondary tabularNums>{line}</Text>)}
        </Col>
      )}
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
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = (token: string) => {
    const text = `var(${token})`;
    // Emptied first, so copying the same token again is announced again
    setStatus('');
    navigator.clipboard.writeText(text).then(() => {
      setStatus(`Copied ${text}`);
      setCopied(token);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 1500);
    }, () => setStatus(`Could not copy ${text}`));
  };

  return (
    <>
      <Col as="ul" role="list" aria-label={label} noGap divided>
        {entries.map((entry) => (
          <li key={entry.token} data-token-row={entry.token} className="ref-row">
            <Col sm className="ref-row-name">
              <TokenName name={entry.token} copies={`var(${entry.token})`} copied={copied === entry.token} onCopy={() => copy(entry.token)}/>
              <Text sm secondary><UsedBy text={entry.usedBy}/></Text>
            </Col>
            {SCHEMES.map((scheme) => <SchemeCell key={scheme} entry={entry} scheme={scheme}/>)}
          </li>
        ))}
      </Col>
      <Text srOnly as="span" role="status">{status}</Text>
    </>
  );
}
