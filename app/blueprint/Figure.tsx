'use client';

// What every drawing is made of: the paper with the component on it, the lines and labels over it, and
// a caption. The three drawings (StillDrawing, SizeLadder, ZoomDrawing) differ in what they put in it.
import React, { useId } from 'react';
import { Row, Text, ThemeProvider } from '@vaneui/ui';
import { isDoingReading, type Reading } from './marks';
import { Labels, Lines, type Place, type Sheet, type Squares } from './sheet';

/** The transform that puts the component at its place on the paper */
export const placed = ({ x, y, scale }: Place) => `translate(${x}px, ${y}px) scale(${scale})`;

/** The style that lays the squares of the paper */
export const squared = ({ x, y, side }: Squares) => ({ backgroundPosition: `${x}px ${y}px`, backgroundSize: `${side}px ${side}px` });

/**
 * Measured sizes as words for the caption, each once: `Height 32px, Padding 12px`; and what the component
 * does, as a sentence after them: `It covers the card and centers the spinner`
 */
export function inWords(sizes: Reading[]): string {
  const numbers = [...new Set(sizes.flatMap(size => (isDoingReading(size) ? [] : [`${size.mark.word} ${size.value}px`])))].join(', ');
  const does = sizes.filter(isDoingReading).map(({ mark, named }) => `${mark.measure} ${named}`);
  return [numbers, does.length ? `It ${does.join(' and ')}` : ''].filter(Boolean).join('. ');
}

export function Figure({ ref, name, className = '', width, text, at, squares, sheet, component, children }: {
  ref: React.Ref<HTMLElement>;
  /** Its `data-blueprint`, which the site audit looks for */
  name: string;
  className?: string;
  /** Width of the component in rem, on a wide and on a narrow drawing; as wide as its content if not given */
  width?: [wide: number, narrow: number];
  /** Size of the text around the component in rem; the page's if not given */
  text?: number;
  /** Where the component is, and the squares under it; left out by a drawing that moves them itself */
  at?: Place;
  squares?: Squares;
  /** Its lines and labels; null until they are laid out, and while the component moves */
  sheet: Sheet | null;
  component: React.ReactNode;
  /** The caption, and what else lies on the paper */
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <figure ref={ref} data-blueprint={name} data-drawn={sheet ? '' : undefined} className={`bp-figure ${className}`}
            style={squares && squared(squares)}>
      {/* A picture of the component: nothing in it takes focus or is read out */}
      <div data-blueprint-subject inert className="bp-subject"
           style={{
             ...(width && { '--bp-wide': `${width[0]}rem`, '--bp-narrow': `${width[1]}rem` }),
             ...(text && { fontSize: `${text}rem` }),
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

/** The caption as the title block of a drawing: the component and its enlargement, if any. Screen readers get the sizes too */
export function Caption({ title, scale, sizes }: { title: string; scale?: number; sizes?: Reading[] }) {
  const times = scale && Math.round(scale * 10) / 10;
  const drawn = times && (times === 1 ? ', drawn at its real size' : `, drawn at ${times} times its size`);
  return (
    <Row noGap absolute as="figcaption" className="bp-caption">
      <Text xs fontMono fontMedium as="span" aria-hidden="true">{title}</Text>
      {/* The enlargement with its words: a bare "2×" does not say what is twice as large */}
      {times && times !== 1 && <Text xs fontMono fontMedium as="span" aria-hidden="true">drawn at {times}×</Text>}
      <Text srOnly as="span">{title}{drawn}{sizes && `. ${inWords(sizes)}.`}</Text>
    </Row>
  );
}
