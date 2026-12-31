'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Col, Row } from '@vaneui/ui';
import { useIsDark } from '../utils/useIsDark';
import { BlockRender } from './BlockRender';
import { blockPreviewHref, type BlockMeta } from './blocks';

/** Media queries follow the window, not the box, so the thumbnail keeps the layout this window gives the block. */
function layoutWidth() {
  if (window.matchMedia('(width < 48rem)').matches) return 760;
  if (window.matchMedia('(width < 64rem)').matches) return 1000;
  return 1280;
}

/** A card sits at its own width on a stage with room around it, so it reads as one box */
const cardStageWidth = (cardWidth: number) => Math.max(640, cardWidth + 160);

/** A dialog's screen: tall enough for most dialogs to show whole, narrow enough that the dialog reads */
const DIALOG_STAGE_WIDTH = 960;

/** A picture of a block: inert, hidden from assistive technology, and mounted only when it comes near the screen. */
export function BlockThumb({ block }: { block: BlockMeta }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ width: number; height: number; scale: number } | null>(null);
  const [near, setNear] = useState(false);
  const isCard = block.kind === 'card';
  const isDialog = block.kind === 'dialog';
  const cardWidth = block.cardWidth ?? 400;
  const dark = useIsDark();

  // Once the card is within a screen of the viewport it stays mounted, so scrolling back is instant
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    }, { rootMargin: '100% 0px' });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    // The window's breakpoint can change with the box. The height is what a page's title bar leaves of a 16:10 card.
    const observer = new ResizeObserver(([entry]) => {
      const width = isCard ? cardStageWidth(cardWidth) : isDialog ? DIALOG_STAGE_WIDTH : layoutWidth();
      const scale = entry.contentRect.width / width;
      setFit({ width, height: Math.round(entry.contentRect.height / scale), scale });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [isCard, isDialog, cardWidth]);

  // An open dialog sits in the top layer, above the page, so it opens in a frame of its own (#thumb).
  const scaled = fit !== null && near && isDialog ? (
    <iframe src={`${blockPreviewHref(block.slug, dark ? 'dark' : 'light')}#thumb`} title="" tabIndex={-1} inert
            className="pointer-events-none absolute top-0 left-0 origin-top-left border-0"
            style={{ width: fit.width, height: fit.height, transform: `scale(${fit.scale})` }}/>
  ) : fit !== null && near && (
    // A block that fills the viewport (min-h-dvh) fills the box instead, so a centered card stays in view
    <Col noGap block inert pointerEventsNone absolute
         className="top-0 left-0 origin-top-left select-none [&_.min-h-dvh]:min-h-full"
         style={{ width: fit.width, height: fit.height, transform: `scale(${fit.scale})` }}>
      {isCard ? (
        // Auto margins centre the card while it fits and keep its top in view when it is taller than the stage
        <Col noGap itemsCenter paddingY wFull hFull>
          <div className="my-auto" style={{ width: cardWidth }}><BlockRender slug={block.slug}/></div>
        </Col>
      ) : (
        <BlockRender slug={block.slug}/>
      )}
    </Col>
  );

  return (
    <Col noGap border rounded overflowHidden relative aria-hidden="true" className="aspect-[16/10]">
      {block.kind === 'page' && (
        // A browser's title bar, so a whole screen reads as one
        <Row xs paddingX borderB noShrink className="h-5">
          {[0, 1, 2].map(i => <span key={i} className="size-1.5 rounded-full bg-current opacity-20"/>)}
        </Row>
      )}
      <Col ref={boxRef} noGap relative wFull flex1 overflowHidden className="min-h-0">
        {isCard && <div className="lp-dots lp-dots--soft"/>}
        {scaled}
      </Col>
    </Col>
  );
}
