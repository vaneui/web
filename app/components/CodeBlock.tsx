'use client'

import React, { useState } from 'react';
import { Button, Col, Row, Stack, Text } from '@vaneui/ui';
import Image from "next/image";
import { Check, Copy, Terminal } from "react-feather";
import { Highlight, Language } from 'prism-react-renderer';
import { darkTheme, lightTheme } from './themes';
import './prismJsx';
import './prismLanguages';
import { useIsDark } from '../utils/useIsDark';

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
                          }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const isDark = useIsDark();

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1000);
    });
  };

  const Icon = getLanguageIcon(language);
  const currentTheme = theme === 'dark' || isDark ? darkTheme : lightTheme;

  return (
    <Col xs primary noGap overflowHidden wFull rounded={!attached} border={!attached} borderT={attached}
         className={className}>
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
      <Stack xs primary noPadding overflowXAuto hFull>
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
                  {tokens.map((line, lineIndex) => {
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
                  })}
                </code>
              </pre>
            );
          }}
        </Highlight>
      </Stack>
    </Col>
  );
}
