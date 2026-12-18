'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Button, Col, Row, Text } from '@vaneui/ui';
import { useIsDark } from '../../utils/useIsDark';
import { BLOCK_THEMES, BLOCK_WIDTHS, CARD_WIDTHS, blockPreviewHref, type BlockKind, type BlockTheme } from '../blocks';

// The iframe of a page or section is never shorter than this, so a block that fills the viewport
// (min-h-dvh) has room. A card's iframe is as tall as the card.
const MIN_HEIGHT = 560;
// A dialog sits over its page in the middle of the frame, which leaves room for a tall one
const DIALOG_MIN_HEIGHT = 680;
// A ceiling, in case a block's height follows the viewport's in a loop
const MAX_HEIGHT = 8000;
// Until a width is chosen: the widest preset that fits the window, so a phone opens on the phone layout
const defaultWidth = (windowWidth: number) =>
  [...BLOCK_WIDTHS].reverse().find(preset => preset.width <= windowWidth)?.width ?? BLOCK_WIDTHS[0].width;
// The frame's 1px border on each side, around a page or a section
const FRAME_BORDER = 2;

type ThemeLabel = Record<BlockTheme, string>;
const THEME_LABEL: ThemeLabel = { light: 'Light', dark: 'Dark' };

/**
 * Turns the loading placeholders on or off for everything in the preview (the skeleton prop's
 * attributes). A dialog renders outside the block's root, at the end of the body, so for a dialog
 * the body takes them.
 */
function setLoading(doc: Document, loading: boolean, kind: BlockKind) {
  const root = kind === 'dialog' ? doc.body : doc.querySelector('[data-block-root]');
  if (!root) return;
  root.toggleAttribute('data-skeleton', loading);
  root.toggleAttribute('inert', loading);
  if (loading) root.setAttribute('aria-busy', 'true');
  else root.removeAttribute('aria-busy');
}

/**
 * The block's preview page in an iframe, so its media queries see the chosen width. A page or a
 * section: the iframe keeps that width and is scaled down with a transform when the column is
 * narrower, on the site's dot grid. A card: the iframe fills the column, so the card sees a real
 * screen, and its page shows the card in a slot of the chosen width on a gray stage. The height
 * follows the content, read from the iframe's document (same origin).
 */
export function BlockPreview({ slug, name, kind, cardWidth }: { slug: string; name: string; kind: BlockKind; cardWidth?: number }) {
  const isCard = kind === 'card';
  const siteDark = useIsDark();
  // Follows the site's theme until a theme button is pressed
  const [chosenTheme, setChosenTheme] = useState<BlockTheme | null>(null);
  const theme: BlockTheme = chosenTheme ?? (siteDark ? 'dark' : 'light');
  const [chosenWidth, setChosenWidth] = useState<number | null>(null);
  const [loading, setLoadingState] = useState(false);
  const loadingRef = useRef(loading);
  const minHeight = isCard ? 0 : kind === 'dialog' ? DIALOG_MIN_HEIGHT : MIN_HEIGHT;
  const [height, setHeight] = useState(minHeight);
  // The column's and the window's widths; null until measured, which is also when the iframe starts loading
  const [measured, setMeasured] = useState<{ available: number; window: number } | null>(null);
  const available = measured?.available ?? null;
  const presets = isCard ? CARD_WIDTHS : BLOCK_WIDTHS;
  const border = isCard ? 0 : FRAME_BORDER;
  const width = chosenWidth
    ?? (isCard ? cardWidth ?? 400 : measured ? defaultWidth(measured.window) : BLOCK_WIDTHS[BLOCK_WIDTHS.length - 1].width);
  // A card's iframe takes the column; a page's or section's takes the chosen width
  const frameWidth = isCard ? Math.max(0, Math.floor(available ?? 0)) : width;
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const src = blockPreviewHref(slug, theme);

  // A new width or theme starts again from the minimum height, so the next measurement starts from
  // the content and not from the old height (a block with min-h-dvh fills whatever it is given)
  const layout = `${width} ${src}`;
  const [measuredLayout, setMeasuredLayout] = useState(layout);
  if (measuredLayout !== layout) {
    setMeasuredLayout(layout);
    setHeight(minHeight);
  }

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) =>
      setMeasured({ available: entry.contentRect.width, window: window.innerWidth }));
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // The card's slot and the loading state go into the iframe's document, also after it reloads
  const slotRef = useRef(width);
  useEffect(() => {
    loadingRef.current = loading;
    slotRef.current = width;
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    setLoading(doc, loading, kind);
    if (isCard) doc.documentElement.style.setProperty('--block-slot', `${width}px`);
  }, [loading, width, isCard, kind]);

  // Re-measured when the content resizes (fonts, a new width) and when the iframe itself does,
  // which lets the height shrink again after a narrow, tall width
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let observer: ResizeObserver | undefined;
    const attach = () => {
      observer?.disconnect();
      const doc = frame.contentDocument;
      const win = frame.contentWindow as (Window & typeof globalThis) | null;
      if (!doc?.body || !win || !doc.URL.endsWith(src)) return;
      setLoading(doc, loadingRef.current, kind);
      if (isCard) doc.documentElement.style.setProperty('--block-slot', `${slotRef.current}px`);
      // A card's stage is measured itself: the document's scroll height never drops below the
      // iframe's, so it would keep a height the card has outgrown
      const stage = isCard ? doc.querySelector('[data-block-root]')?.parentElement : null;
      const measure = () => {
        const content = Math.ceil(stage ? stage.getBoundingClientRect().height : doc.documentElement.scrollHeight);
        setHeight(Math.min(MAX_HEIGHT, Math.max(minHeight, content)));
      };
      observer = new win.ResizeObserver(measure);
      observer.observe(doc.documentElement);
      observer.observe(doc.body);
      if (stage) observer.observe(stage);
      measure();
    };
    frame.addEventListener('load', attach);
    // The document may have finished loading before this effect ran
    if (frame.contentDocument?.readyState === 'complete') attach();
    return () => {
      frame.removeEventListener('load', attach);
      observer?.disconnect();
    };
  }, [src, isCard, minHeight, kind]);

  const scale = available === null ? null : isCard ? 1 : Math.min(1, (available - border) / width);
  const shownAt = scale !== null && scale < 1 ? `, shown at ${Math.round(scale * 100)}%` : '';
  const caption = isCard ? `${width}px slot` : `${width}px${shownAt}`;
  const widthLabel = isCard ? 'Card width' : 'Preview width';

  return (
    <Col noGap border rounded overflowHidden wFull>
      <Row justifyBetween flexWrap borderB className="px-4 py-2.5 max-mobile:px-3">
        <Row xs flexWrap role="group" aria-label={widthLabel}>
          {presets.map(preset => {
            const active = preset.width === width;
            return (
              <Button key={preset.width} xs filled={active} ghost={!active} secondary={!active} aria-pressed={active}
                      aria-label={`${preset.label} ${preset.width}px`} onClick={() => setChosenWidth(preset.width)}>
                {/* Phones show the number only, so the presets and the themes share one row */}
                <Text tag="span" inheritSize inheritColor mobileHide>{preset.label}</Text> {preset.width}
              </Button>
            );
          })}
        </Row>
        <Row xs flexWrap>
          <Button xs filled={loading} ghost={!loading} secondary={!loading} aria-pressed={loading}
                  onClick={() => setLoadingState(on => !on)}>
            Loading
          </Button>
          <Row xs role="group" aria-label="Preview theme">
            {BLOCK_THEMES.map(t => {
              const active = t === theme;
              return (
                <Button key={t} xs filled={active} ghost={!active} secondary={!active} aria-pressed={active}
                        onClick={() => setChosenTheme(t)}>
                  {THEME_LABEL[t]}
                </Button>
              );
            })}
          </Row>
        </Row>
      </Row>

      {/* A page or a section on the site's dot-grid canvas; a card on its own page's gray stage */}
      {/* eslint-disable-next-line @vaneui/no-theme-classes -- the preview canvas inset (24px, 12px on phones), not a component size */}
      <Col sm relative itemsCenter className={isCard ? undefined : 'p-6 max-mobile:p-3'}>
        {!isCard && <div aria-hidden="true" className="lp-dots lp-dots--soft"/>}
        {!isCard && <Text xs fontMono tertiary relative>{caption}</Text>}
        <div ref={stageRef} className="relative w-full">
          {/* Without JavaScript nothing measures the column, so the frame below never gets its src:
              the block shows in a frame as wide as the column instead, in the light theme the page
              has without the theme script, and the empty box gives way to it */}
          {scale === null && (
            <noscript>
              <iframe src={blockPreviewHref(slug, 'light')} title={`${name} block preview, light theme`}
                      className="block w-full border-0" style={{ height: kind === 'dialog' ? DIALOG_MIN_HEIGHT : MIN_HEIGHT }}/>
            </noscript>
          )}
          <Col noGap border={!isCard} overflowHidden className="mx-auto noscript:hidden"
               style={scale === null
                 ? { visibility: 'hidden', height: MIN_HEIGHT / 2 }
                 : { width: Math.floor(frameWidth * scale) + border, height: Math.ceil(height * scale) + border }}>
            <iframe ref={frameRef} src={available === null ? undefined : src}
                    title={`${name} block preview, ${caption}, ${THEME_LABEL[theme].toLowerCase()} theme${loading ? ', loading' : ''}`}
                    className="block shrink-0 origin-top-left border-0"
                    style={{ width: frameWidth, height, transform: scale === null || scale === 1 ? undefined : `scale(${scale})` }}/>
          </Col>
        </div>
      </Col>
    </Col>
  );
}
