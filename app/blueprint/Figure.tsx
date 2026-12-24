'use client';

// What every drawing is made of: the paper with the component on it, the lines and labels over it, and
// a caption. The three drawings (StillDrawing, SizeLadder, ZoomDrawing) differ in what they put in it.
import React, { useId } from 'react';
import { Row, Text, ThemeProvider } from '@vaneui/ui';
import type { Reading } from './marks';
import { Labels, Lines, type Place, type Sheet } from './sheet';

/** The transform that puts the component at its place on the paper */
export const placed = ({ x, y, scale }: Place) => `translate(${x}px, ${y}px) scale(${scale})`;

/** Measured sizes as words for the caption: `Height 32px, Padding 12px` */
export const inWords = (sizes: Pick<Reading, 'mark' | 'value'>[]) => sizes.map(({ mark, value }) => `${mark.word} ${value}px`).join(', ');

export function Figure({ ref, name, className, style, width, at, sheet, component, children }: {
  ref: React.Ref<HTMLElement>;
  /** Its `data-blueprint`, which the site audit looks for */
  name: string;
  className: string;
  style?: React.CSSProperties;
  /** Width of the component in px, on a wide and on a narrow drawing; as wide as its content if not given */
  width?: [wide: number, narrow: number];
  /** Where the component is; left out by a drawing that moves it itself */
  at?: Place;
  /** Its lines and labels; null until they are laid out, and while the component moves */
  sheet: Sheet | null;
  component: React.ReactNode;
  /** The caption, and what else lies on the paper */
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <figure ref={ref} data-blueprint={name} data-drawn={sheet ? '' : undefined} className={`bp-figure ${className}`} style={style}>
      {/* A picture of the component: nothing in it takes focus or is read out */}
      <div data-blueprint-subject inert className="bp-subject"
           style={{
             ...(width && { '--bp-wide': `${width[0]}px`, '--bp-narrow': `${width[1]}px` }),
             ...(at && { transform: placed(at) }),
           } as React.CSSProperties}>
        {/* The library's own defaults, as in the live demos, not the ones the page sets for its text */}
        <ThemeProvider mergeStrategy="replace">{component}</ThemeProvider>
      </div>
      {sheet && <Lines shapes={sheet.shapes} id={id}/>}
      {sheet && <Labels {...sheet}/>}
      {children}
    </figure>
  );
}

/** The caption as the title block of a drawing: the component and its enlargement. Screen readers get the sizes too */
export function Caption({ title, scale, sizes }: { title: string; scale?: number; sizes?: Pick<Reading, 'mark' | 'value'>[] }) {
  const times = scale && Math.round(scale * 10) / 10;
  return (
    <Row noGap absolute tag="figcaption" className="bp-caption">
      <Text xs fontMono fontMedium tag="span" aria-hidden="true">{title}</Text>
      {times && <Text xs fontMono fontMedium tag="span" aria-hidden="true">{times}×</Text>}
      <Text srOnly tag="span">{title}{times && `, drawn at ${times} times its size`}{sizes && `. ${inWords(sizes)}.`}</Text>
    </Row>
  );
}
