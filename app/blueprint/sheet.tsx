// The drawing over a component: dimension lines, hatched strips, the round corner, and the labels.
// Everything is in pixels of the drawing, so a line stays thin whatever the component is enlarged.
import React from 'react';
import type { Box } from '../../lib/blueprint/geometry';
import { textWidth, type Mark, type Side } from './marks';

export interface Shape {
  /** `line` measures, `faint` leads to it, `level` carries a height to the ruler, `edge` outlines a part, `corner` is
   *  the plain round corner, `round` its circle in dashes, `band` a tinted strip, `zone` a hatched one; `cover`
   *  outlines what a part covers, `center` crosses the middle of what holds a part there */
  look: 'line' | 'faint' | 'level' | 'edge' | 'corner' | 'round' | 'band' | 'zone' | 'cover' | 'center';
  d: string;
  /** Cuts the shape to an outline */
  clip?: string;
  /** Wider and in the color of the paper, to lie under the line it sets off */
  halo?: boolean;
}

export interface Label {
  /** The full word, and what the label shows of it */
  word: string;
  shown: string;
  /** The size it shows and what that measures; a label without one only names something */
  value?: number;
  mark?: Pick<Mark, 'measure' | 'of' | 'to'>;
  x: number;
  y: number;
  /** Which side of the point the label stands on */
  stands: Side | 'middle';
  /** The number under the word, where a line has no room for both */
  stacked?: boolean;
}

export interface Sheet {
  shapes: Shape[];
  labels: Label[];
  /** Font size of the labels in px */
  font: number;
  /** The numbers of a ruler, each at its height on it */
  ruler?: { value: number; x: number; y: number }[];
}

/** Where the component's upper left corner lies on the paper, in px of the drawing, and how much it is enlarged */
export interface Place { x: number; y: number; scale: number }

/** The squares of the paper, in px of the drawing: a crossing of two lines, and the side of a square */
export interface Squares { x: number; y: number; side: number }

/** Narrower than this in rem, a drawing has the room of a phone: smaller text, closer lines, fewer labels */
const NARROW = 35;
/** How much larger the labels get with a reader's larger text, at most: the component grows with it as well */
const MOST = 1.3;

/** The measures of a drawing of this width, in px */
export function penOf(width: number) {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const larger = Math.max(1, Math.min(MOST, rem / 16));
  return width < NARROW * rem
    ? { narrow: true, font: 13 * larger, gutter: 12, reach: 4, edge: 6, tick: 4 }
    : { narrow: false, font: 14 * larger, gutter: 26, reach: 6, edge: 20, tick: 5 };
}
export type Pen = ReturnType<typeof penOf>;

/* ---------- lines ---------- */

/** A box of the component as it lies on the paper */
export const onPaper = (box: Box, at: Place): Box =>
  ({ x: at.x + box.x * at.scale, y: at.y + box.y * at.scale, width: box.width * at.scale, height: box.height * at.scale });

/** A dimension line with a tick at both ends, across at the height `at` or down at the place `at` */
export function dimension(from: number, to: number, at: number, across: boolean, tick: number): Shape {
  return {
    look: 'line',
    d: across
      ? `M${from} ${at}H${to}M${from} ${at - tick}V${at + tick}M${to} ${at - tick}V${at + tick}`
      : `M${at} ${from}V${to}M${at - tick} ${from}H${at + tick}M${at - tick} ${to}H${at + tick}`,
  };
}

/** The two faint lines from the ends of a size out to its dimension line */
export function extensions(from: number, to: number, start: number, at: number, across: boolean): Shape {
  return { look: 'faint', d: across ? `M${from} ${start}V${at}M${to} ${start}V${at}` : `M${start} ${from}H${at}M${start} ${to}H${at}` };
}

export const line = (x1: number, y1: number, x2: number, y2: number, look: Shape['look'] = 'faint'): Shape => ({ look, d: `M${x1} ${y1}L${x2} ${y2}` });

export const rect = ({ x, y, width, height }: Box) => `M${x} ${y}h${width}v${height}h${-width}Z`;

/** A hatched strip, cut to the outline of the part it belongs to, and open where it has a `hole` */
export const zone = (box: Box, clip?: string, hole?: Box): Shape => ({ look: 'zone', d: rect(box) + (hole ? rect(hole) : ''), clip });

/** With less than this radius, in px, a circle has no room for dashes, its center and a radius */
const PLAIN_CIRCLE = 10;

/** The plain round corner of a box: its whole circle, the center, and one radius drawn to the corner. A small one is the circle alone, a plain line */
export function roundCorner(cx: number, cy: number, r: number, right: boolean, low: boolean, tick: number): Shape[] {
  const reach = r * Math.SQRT1_2;
  const cross = Math.min(tick, r / 3);
  const circle = `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  if (r < PLAIN_CIRCLE) return [{ look: 'corner', d: circle }];
  return [
    { look: 'round', d: circle },
    { look: 'corner', d: `M${cx - cross} ${cy}H${cx + cross}M${cx} ${cy - cross}V${cy + cross}M${cx} ${cy}L${cx + (right ? reach : -reach)} ${cy + (low ? reach : -reach)}` },
  ];
}

/** The lines of a sheet. `id` names its hatch and clips, so two drawings on a page keep their own */
export function Lines({ shapes, id }: { shapes: Shape[]; id: string }) {
  const clips = [...new Set(shapes.flatMap(shape => shape.clip ?? []))];
  return (
    <svg aria-hidden="true" className="bp-lines">
      <defs>
        <pattern id={`${id}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <path d="M0 3H6"/>
        </pattern>
        {clips.map((d, i) => <clipPath key={d} id={`${id}-${i}`}><path d={d}/></clipPath>)}
      </defs>
      {shapes.map(({ look, d, clip, halo }, i) => {
        const clipPath = clip && `url(#${id}-${clips.indexOf(clip)})`;
        return look === 'zone' ? (
          <g key={i} clipPath={clipPath} fillRule="evenodd">
            <path className="bp-band" d={d}/>
            <path style={{ fill: `url(#${id}-hatch)` }} stroke="none" d={d}/>
          </g>
        ) : <path key={i} className={`bp-${look}${halo ? ' bp-halo' : ''}`} d={d} clipPath={clipPath}/>;
      })}
    </svg>
  );
}

/* ---------- labels ---------- */

const PAD_X = 5;
const PAD_Y = 2;
const LINE_HEIGHT = 1.25;
/** Added to the space between the word and the number, in em */
const SPACE = 0.15;

/** How much room a label takes; `family` holds the two typefaces of the page */
export function labelSize({ shown, value, stacked }: Pick<Label, 'shown' | 'value' | 'stacked'>, font: number, family: Family): { width: number; height: number } {
  const word = textWidth(shown, `500 ${font}px ${family.sans}`);
  const number = value === undefined ? 0 : textWidth(String(value), `600 ${font}px ${family.mono}`);
  const space = value === undefined ? 0 : textWidth(' ', `500 ${font}px ${family.sans}`) + SPACE * font;
  return {
    width: Math.ceil((stacked ? Math.max(word, number) : word + space + number) + 2 * PAD_X),
    height: (stacked ? 2 : 1) * font * LINE_HEIGHT + 2 * PAD_Y,
  };
}

export interface Family { sans: string; mono: string }
export function familyOf(el: Element): Family {
  const style = getComputedStyle(el);
  return { sans: style.fontFamily, mono: style.getPropertyValue('--font-jetbrains-mono') || 'monospace' };
}

export const SHIFT: Record<Label['stands'], string> = {
  top: 'translate(-50%, -100%)',
  bottom: 'translate(-50%, 0)',
  left: 'translate(-100%, -50%)',
  right: 'translate(0, -50%)',
  middle: 'translate(-50%, -50%)',
};

/** The layer the labels lie on, for the eye only */
export function LabelLayer({ font, children }: { font: number; children: React.ReactNode }) {
  return <div aria-hidden="true" className="bp-labels" style={{ fontSize: font, lineHeight: LINE_HEIGHT }}>{children}</div>;
}

/** One label at its point: a word, and in the ink what it says of it */
export function LabelAt({ word, says, x, y, stands, stacked, style, ...hooks }: Pick<Label, 'word' | 'x' | 'y' | 'stands' | 'stacked'> & {
  says?: string | number;
  /** Its `data-` attributes */
  [hook: `data-${string}`]: string | number | undefined;
  style?: React.CSSProperties;
}) {
  return (
    <span className="bp-label" data-stacked={stacked || undefined} {...hooks}
          style={{ left: x, top: y, transform: SHIFT[stands], padding: `${PAD_Y}px ${PAD_X}px`, ...style }}>
      {word}{says !== undefined && <> <b style={{ marginInlineStart: stacked ? undefined : `${SPACE}em` }}>{says}</b></>}
    </span>
  );
}

/** The labels of a sheet; the caption holds the same sizes for screen readers. `ruler` holds its numbers */
export function Labels({ labels, font, ruler = [] }: Pick<Sheet, 'labels' | 'font' | 'ruler'>) {
  return (
    <LabelLayer font={font}>
      {labels.map(({ word, shown, value, mark, x, y, stands, stacked }) => (
        <LabelAt key={`${word} ${mark?.measure}`} word={shown} says={value} x={x} y={y} stands={stands} stacked={stacked}
                 data-blueprint-label={word} data-value={value} data-measure={mark?.measure} data-of={mark?.of} data-to={mark?.to}/>
      ))}
      {ruler.map(({ value, x, y }) => (
        <span key={value} className="bp-label" data-blueprint-tick data-value={value}
              style={{ left: x, top: y, transform: SHIFT.left, padding: `0 ${PAD_X}px` }}>
          <b>{value}</b>
        </span>
      ))}
    </LabelLayer>
  );
}
