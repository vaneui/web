'use client'

import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button, Col, Row, Stack, Text } from '@vaneui/ui';
import Image from "next/image";
import { Check, ChevronDown, ChevronUp, Copy, Terminal } from "react-feather";
import { Highlight, Language } from 'prism-react-renderer';
import { darkTheme, lightTheme } from './themes';
import './prismJsx';
import './prismLanguages';
import { useIsDark } from '../utils/useIsDark';

/** With `collapseLong`, code of more lines than this starts collapsed */
export const COLLAPSE_OVER_LINES = 40;
/** The lines collapsed code shows */
export const COLLAPSED_LINES = 20;

export interface HighlightRange {
  start: number;
  end: number;
}

interface CodeBlockProps {
  code: string;
  language: string;
  className?: string;
  fileName?: string;
  theme?: 'light' | 'dark';
  highlightRanges?: HighlightRange[];
  cursorPosition?: number;
  showHeader?: boolean;
  /** Joined to the box above it: no own frame or corners, only a top hairline */
  attached?: boolean;
  /** Long code starts with its first lines only, over a button that opens the rest */
  collapseLong?: boolean;
}

// Decorative: empty alt, so screen readers skip it instead of announcing "react-icon, image" before each block
function getLanguageIcon(language: string) {
  const imgClasses = "w-5 h-5 greyscale";
  switch (language) {
    case 'tsx':
      return <Image src="/logo/react-icon.svg" width={20} height={20} className={imgClasses} alt=""/>
    case 'css':
      return <Image src="/logo/css.svg" width={20} height={20} className={imgClasses} alt=""/>
    default:
      return <Terminal className={imgClasses} aria-hidden="true"/>
  }
}

export function CodeBlock({
                            code,
                            language,
                            className = '',
                            fileName = '',
                            theme = 'dark',
                            highlightRanges = [],
                            showHeader = true,
                            cursorPosition,
                            attached = false,
                            collapseLong = false,
                          }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const isDark = useIsDark();

  const lineCount = code.trim().split('\n').length;
  const collapsible = collapseLong && lineCount > COLLAPSE_OVER_LINES;
  const [open, setOpen] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const restRef = useRef<HTMLDivElement>(null);
  const restId = useId();

  // Collapsed lines stay findable with Ctrl+F. Set by script: React writes `hidden` without its value,
  // which would hide them from the search too
  useLayoutEffect(() => {
    const rest = restRef.current;
    if (!rest || open) return;
    // The browser scrolls to the line it found right after this event, so the lines must show by then
    const showFound = () => flushSync(() => setOpen(true));
    rest.setAttribute('hidden', 'until-found');
    rest.addEventListener('beforematch', showFound);
    return () => {
      rest.removeAttribute('hidden');
      rest.removeEventListener('beforematch', showFound);
    };
  }, [open, collapsible]);

  const toggle = () => {
    flushSync(() => setOpen(!open));
    // Closed from the middle, the page would stay at whatever comes after the code
    if (open) frameRef.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };

  /** All the lines, with the ones after the first 20 in a box of their own when the code collapses.
   *  Paper, like a page without JavaScript, gets every line, no fade and no button. */
  const fold = (lines: React.ReactNode[]) => collapsible ? (
    <>
      <div className={open ? undefined : 'not-noscript:not-print:mask-b-from-80%'}>
        {lines.slice(0, COLLAPSED_LINES)}
      </div>
      {/* The first class hides the lines until the effect above sets `hidden`. The print ones undo
          `hidden="until-found"`: content-visibility, or display in a browser that does not know the value */}
      <div ref={restRef} id={restId} className={open ? undefined
        : 'not-noscript:not-print:not-[[hidden]]:hidden print:block print:[content-visibility:visible]'}>
        {lines.slice(COLLAPSED_LINES)}
      </div>
    </>
  ) : lines;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1000);
    });
  };

  const Icon = getLanguageIcon(language);
  const currentTheme = theme === 'dark' || isDark ? darkTheme : lightTheme;

  return (
    // Clipped, not hidden, around the sticky toggle: a hidden overflow is a scroll box, which the toggle
    // would stick to instead of the screen. On paper it is a block, and the box inside it has no height
    // of its own: Chromium does not let a flex item grow at a page break, which cut off the last line
    <Col ref={frameRef} xs primary noGap overflowHidden={!collapsible} overflowClip={collapsible} wFull
         rounded={!attached} border={!attached} borderT={attached}
         className={collapsible ? `${className} print:block` : className}>
      <Stack primary xs row justifyBetween hidden={!showHeader} borderB>
        <Row xs>
          <span className="w-5 h-5 grayscale">
            {Icon}
          </span>
          {fileName && <Text sm fontMono secondary>{fileName}</Text>}
        </Row>
        <Button xs onClick={copyToClipboard} primary={!copied} success={copied}>
          {copied ? <Check className="size-4" aria-hidden="true"/> : <Copy className="size-4" aria-hidden="true"/>}
          {copied ? "Copied!" : "Copy"}
        </Button>
        {/* Screen readers do not announce a focused button's new name, so the status line says it */}
        <Text srOnly tag="span" role="status">{copied ? 'Code copied' : ''}</Text>
      </Stack>
      <Stack xs primary noPadding overflowXAuto hFull className={collapsible ? 'print:h-auto' : undefined}>
        <Highlight
          theme={currentTheme}
          code={code.trim()}
          language={language as Language}
        >
          {({className: highlightClassName, style, tokens, getLineProps, getTokenProps}) => {
            let globalCharIndex = 0;

            const isHighlighted = (pos: number) =>
              highlightRanges.some(r => pos >= r.start && pos < r.end);

            return (
              // Focusable so the keyboard can scroll it. The browser's own ring follows the page's
              // scheme, not this block's (a dark block on a light page hid it), so the ring is the
              // code's own text color, inset so the clipping frame does not cut it
              <pre
                className={`m-0 py-4 px-6 flex-1 overflow-visible focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current ${highlightClassName}`}
                style={style}
                tabIndex={0}
              >
                <code className="mono text-sm">
                  {fold(tokens.map((line, lineIndex) => {
                    // Lines are plain blocks and tokens stay inline: a flex line turns every token into a
                    // block of its own, so copying a selection put each token on a line of its own
                    const lineResult = (
                      <div key={lineIndex} {...getLineProps({line})}>
                        {line.map((token, tokenIndex) => {
                          const tokenStart = globalCharIndex;
                          const tokenContent = token.content;
                          const tokenLength = tokenContent.length;
                          globalCharIndex += tokenLength;

                          const needsSpecialRendering = (() => {
                            for (let i = 0; i < tokenLength; i++) {
                              const pos = tokenStart + i;
                              if (isHighlighted(pos) || cursorPosition === pos) {
                                return true;
                              }
                            }
                            return false;
                          })();

                          if (!needsSpecialRendering) {
                            return <span key={tokenIndex} {...getTokenProps({token})} />;
                          }

                          const chars = tokenContent.split('');
                          const parts: React.ReactNode[] = [];

                          chars.forEach((char, charIndex) => {
                            const charPos = tokenStart + charIndex;
                            const highlighted = isHighlighted(charPos);

                            if (highlighted) {
                              parts.push(
                                <span key={`char-${charIndex}`} className="bg-green-400/20 dark:bg-green-500/30">
                                  {char}
                                </span>
                              );
                            } else {
                              parts.push(char);
                            }

                            if (cursorPosition === charPos) {
                              parts.push(
                                <span
                                  key={`cursor-${charIndex}`}
                                  className="inline-flex align-top w-0.5 h-5 bg-green-500 dark:bg-green-400 motion-safe:animate-pulse"
                                />
                              );
                            }
                          });

                          return (
                            <span key={tokenIndex} {...getTokenProps({token})}>
                              {parts}
                            </span>
                          );
                        })}
                      </div>
                    );

                    if (lineIndex < tokens.length - 1) {
                      globalCharIndex += 1;
                    }

                    return lineResult;
                  }))}
                </code>
              </pre>
            );
          }}
        </Highlight>
      </Stack>
      {collapsible && (
        <Stack primary xs row justifyCenter borderT sticky={open} className="bottom-0 noscript:hidden print:hidden">
          <Button xs ghost secondary aria-expanded={open} aria-controls={restId} onClick={toggle}>
            {open ? <ChevronUp className="size-4" aria-hidden="true"/> : <ChevronDown className="size-4" aria-hidden="true"/>}
            {open ? 'Show less' : `Show all ${lineCount} lines`}
          </Button>
        </Stack>
      )}
    </Col>
  );
}
