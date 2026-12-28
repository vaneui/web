'use client';

import React, { useCallback, useRef, useState } from 'react';
import { Button, Row } from '@vaneui/ui';
import { boxOutline, squareFor } from '../../lib/blueprint/geometry';
import { Caption, Figure } from './Figure';
import { boxesIn, readMarks, type Reading, type SizeMark } from './marks';
import { dimension, familyOf, labelSize, line, onPaper, penOf, type Place, type Shape, type Sheet, type Squares } from './sheet';
import { useRedraw } from './useRedraw';

const MARKS = ['xs', 'sm', 'md', 'lg', 'xl'].map((size): SizeMark => ({
  word: size, measure: 'height', of: `.vane-button[data-size="${size}"]`, side: 'bottom',
}));

/** The ruler has a tick every 4px, a longer one every 8px */
const TICK = 4;

interface Ladder extends Sheet { at: Place; squares: Squares; sizes: Reading[] }

function layOutLadder(figure: HTMLElement, subject: HTMLElement): Ladder {
  const [width, height] = [figure.clientWidth, figure.clientHeight];
  const { narrow, font, edge } = penOf(width);
  const row = boxesIn(subject)(subject.getBoundingClientRect());
  const sizes = readMarks(subject, MARKS);
  /** The ruler is as high as the tallest Button */
  const top = Math.max(...sizes.map(({ value }) => value));

  // Left of the Buttons the ruler and its numbers, right of them the end of the base line, under them the
  // labels, clear of the caption
  const [axis, long, over, down] = narrow ? [10, 6, 34, 6] : [24, 9, 48, 12];
  const under = down + labelSize({ shown: 'xl', value: top, stacked: narrow }, font, familyOf(figure)).height + 6;
  const [left, right] = [edge + over + axis, narrow ? 10 : 2 * edge];
  const floor = height - (figure.querySelector('figcaption')?.offsetHeight ?? 0);
  const { drawn: side, scale } = squareFor(top, Math.min((width - left - right) / row.width, (floor - under) / (row.height + 2 * TICK)));
  const [wide, high] = [row.width * scale, row.height * scale];
  // The base line and the ruler are lines of the squares, at whole px as those are
  const x = Math.round(left + (width - left - right - wide) / 2);
  const base = Math.round(Math.min((height + high - under) / 2, floor - under));
  const at: Place = { x, y: base - high, scale };
  const ruler = x - axis;
  const heightOf = (value: number) => base - value * scale;

  const shapes: Shape[] = [
    ...Array.from({ length: Math.floor(top / TICK) + 1 }, (_, i) => line(ruler - (i % 2 ? long / 2 : long), heightOf(i * TICK), ruler, heightOf(i * TICK))),
    ...sizes.map((size): Shape => {
      const { x, y } = onPaper(size.part, at);
      return { look: 'level', d: `M${ruler} ${y}H${x}` };
    }),
    ...sizes.map((size): Shape => ({
      look: 'edge',
      d: boxOutline(onPaper(size.part, at), { ...size.corner, radius: size.corner.radius * scale }),
    })),
    dimension(heightOf(top), base, ruler, false, 0),
    { look: 'line', d: `M${ruler} ${base}H${x + wide + (narrow ? 4 : edge)}` },
  ];
  return {
    at, squares: { x: ruler, y: base, side }, sizes, font, shapes,
    labels: sizes.map(({ mark, value, part }) => {
      const button = onPaper(part, at);
      return { word: mark.word, shown: mark.word, value, mark, x: button.x + button.width / 2, y: base + down, stands: 'bottom', stacked: narrow };
    }),
    ruler: (narrow ? [0, top] : [0, top / 2, top]).map(value => ({ value, x: ruler - long, y: heightOf(value) })),
  };
}

/** The five Button sizes side by side on one base line, next to a ruler, each with its measured height */
export default function SizeLadder() {
  const figure = useRef<HTMLElement>(null);
  const [ladder, setLadder] = useState<Ladder | null>(null);
  useRedraw(figure, useCallback((el, subject) => setLadder(layOutLadder(el, subject)), []));

  return (
    <Figure ref={figure} name="sizes" at={ladder?.at} squares={ladder?.squares} sheet={ladder} component={(
      <Row xs itemsEnd>
        <Button xs>Go</Button>
        <Button>Go</Button>
        <Button md>Go</Button>
        <Button lg>Go</Button>
        <Button xl>Go</Button>
      </Row>
    )}>
      <Caption title="Button xs to xl" scale={ladder?.at.scale} sizes={ladder?.sizes}/>
    </Figure>
  );
}
