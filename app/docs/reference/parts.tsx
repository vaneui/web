'use client';

// The pieces the color blocks share: a chip painted with a live token, the plain text of a "used
// by" line with its names as code, and the rows of a token table with their copy buttons.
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

/**
 * One token's color as a chip, painted with its custom property, so it is the color the components
 * paint in the scheme around it. A fill falls back to the page color, which is what the surfaces
 * that read a token the scheme leaves out (the raised background in light) paint. A chip with a
 * `paint` (a chart token, declared on charts only) paints that color instead.
 */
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

/**
 * One row per token: its name with a copy button and what uses it, then its light and dark cell.
 * The copy button puts `var(--color-...)` on the clipboard and says so in a status line, and keeps
 * focus, like the code block's.
 */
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
              <Row sm itemsStart>
                <Code sm>{entry.token}</Code>
                <IconButton xs ghost secondary aria-label={`Copy var(${entry.token})`} onClick={() => copy(entry.token)}>
                  {copied === entry.token ? <Check aria-hidden="true"/> : <Copy aria-hidden="true"/>}
                </IconButton>
              </Row>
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
