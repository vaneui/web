'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Button, Col, Row, Text } from '@vaneui/ui';
import { useIsDark } from '../../utils/useIsDark';
import { BLOCK_THEMES, BLOCK_WIDTHS, CARD_WIDTHS, blockPreviewHref, type BlockKind, type BlockTheme } from '../blocks';

// Room for a block that fills the viewport (min-h-dvh). A card's iframe is as tall as the card.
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

/** A dialog renders outside the block's root, so there the body takes the skeleton attributes. */
function setLoading(doc: Document, loading: boolean, kind: BlockKind) {
  const root = kind === 'dialog' ? doc.body : doc.querySelector('[data-block-root]');
  if (!root) return;
  root.toggleAttribute('data-skeleton', loading);
  root.toggleAttribute('inert', loading);
  if (loading) root.setAttribute('aria-busy', 'true');
  else root.removeAttribute('aria-busy');
}

/** An iframe, so the block's media queries see the chosen width. A card sees a full screen, in a slot of that width. */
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

  // Back to the minimum height: a block with min-h-dvh fills the old one and would never shrink.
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

  // The iframe is watched too, which lets the height shrink again after a narrow, tall width.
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
      // The document's scroll height never drops below the iframe's, so a card's stage is measured itself.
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
                <Text as="span" inheritSize inheritColor mobileHide>{preset.label}</Text> {preset.width}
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
          {/* Without JavaScript nothing sets the frame's src, so this one shows the block as wide as the column. */}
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
