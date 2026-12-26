'use client';

import React, { useCallback, useRef, useState } from 'react';
import { Caption, Figure } from './Figure';
import { layOut, type Still } from './still';
import type { BlueprintPage } from './pages';
import { useRedraw } from './useRedraw';

export interface StillProps extends Omit<BlueprintPage, 'height'> {
  slug: string;
  /** The component's name in the caption */
  name: string;
}

/**
 * One still drawing: the real component (`children`) enlarged on squared paper, with its sizes marked
 * on it. Before script runs the component shows at its own size in the same box, without the lines.
 */
function StillDrawing({ slug, name, marks, edges, width, text, children }: StillProps & { children: React.ReactNode }) {
  const figure = useRef<HTMLElement>(null);
  const [still, setStill] = useState<(Still & { size: string }) | null>(null);
  useRedraw(figure, useCallback((el, subject) => {
    setStill({ ...layOut(el, subject, marks, edges), size: subject.querySelector('[data-size]')?.getAttribute('data-size') ?? '' });
  }, [marks, edges]));

  return (
    <Figure ref={figure} name={slug} width={width} text={text} at={still?.at} squares={still?.squares} sheet={still} component={children}>
      <Caption title={still ? `${name} ${still.size}` : name} scale={still?.at.scale} sizes={still?.sizes}/>
    </Figure>
  );
}

/** The still drawing of one component, as a reader would write it, for a module in _drawings */
export const stillOf = (component: React.ReactNode) => function Drawing(props: StillProps) {
  return <StillDrawing {...props}>{component}</StillDrawing>;
};
