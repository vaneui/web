'use client';

import React, { useCallback, useRef, useState } from 'react';
import { Caption, Figure } from './Figure';
import type { Mark } from './marks';
import { layOut, type Still } from './still';
import { useRedraw } from './useRedraw';

/**
 * One still drawing: the real component (`children`) enlarged on squared paper, with its sizes marked
 * on it. Before script runs the component shows at its own size in the same box, without the lines.
 */
export function StillDrawing({ slug, name, marks, edges, width, height, children }: {
  slug: string;
  /** The component's name in the caption */
  name: string;
  marks: Mark[];
  /** Selector of the parts drawn with their outline */
  edges?: string;
  /** Width of the component in px, on a wide and on a narrow drawing; as wide as its content if not given */
  width?: [wide: number, narrow: number];
  /** Height of the drawing in px, on a wide and on a phone's screen */
  height?: [wide: number, phone: number];
  children: React.ReactNode;
}) {
  const figure = useRef<HTMLElement>(null);
  const [still, setStill] = useState<(Still & { size: string }) | null>(null);
  useRedraw(figure, useCallback((el, subject) => {
    setStill({ ...layOut(el, subject, marks, edges), size: subject.querySelector('[data-size]')?.getAttribute('data-size') ?? '' });
  }, [marks, edges]));

  return (
    <Figure ref={figure} name={slug} className="bp-figure--page" width={width} at={still?.at} sheet={still} component={children}
            style={height && { '--bp-high': `${height[0]}px`, '--bp-low': `${height[1]}px` } as React.CSSProperties}>
      <Caption title={still ? `${name} ${still.size}` : name} scale={still?.at.scale} sizes={still?.sizes}/>
    </Figure>
  );
}
