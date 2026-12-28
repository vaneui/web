// What a drawing marks, and how it is read from the rendered component. Every number a drawing shows
// comes from readMarks; nothing here or in the data file (pages.tsx) holds a size.
import { plainRadius, type Box, type Corner } from '../../lib/blueprint/geometry';

export type Side = 'top' | 'right' | 'bottom' | 'left';

/** A size of the component, which its label shows as a number */
export type Size =
  | 'height' | 'width'
  /** The distance seen between two parts, `of` and `to` */
  | 'gap'
  /** The plain corner radius: a squircle is drawn wider than the radius it is called by */
  | 'radius'
  | 'font-size' | 'line-height'
  | `padding-${Side}` | `margin-${Side}` | `border-${Side}-width`;

/**
 * What a component with no size of its own does, which its label shows as a word and no number: an Overlay
 * is as large as what it covers. `covers` says `of` covers `to` inside its border, `centers` that `of` holds
 * `to` in its middle
 */
export type Doing = 'covers' | 'centers';

export type Measure = Size | Doing;


interface Marked {
  /** The plain word on the label */
  word: string;
  /** A shorter part of the word for a phone */
  short?: string;
  /** Selector of the measured part in the component, the first match */
  of: string;
  /** Left out where the drawing is narrow, as on a phone */
  wide?: boolean;
}

/** One size of the component: what is measured, on which part, and on which side its label stands */
export interface SizeMark extends Marked {
  measure: Size;
  /** The second part of a `gap` */
  to?: string;
  /** A size across (width, a side padding, a gap in a row) stands above or below, one down stands left or right */
  side: Side;
  /** Hatches the padding on all four sides, not only on the measured one */
  around?: boolean;
  /** Which corner a `radius` shows; the upper left one if not given */
  corner?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Where along its line of text a leader starts, 0 to 1; the middle if not given */
  along?: number;
}

/** What the component does, on which part, and to what: an outline along what covers, a cross in the middle of what centers */
export interface DoingMark extends Marked {
  measure: Doing;
  /** Selector of what the part covers, or holds in its middle, the first match */
  to: string;
  /** Where the label stands; on the right if not given, beside the component's height, which a phone has room for */
  side?: Side;
  around?: never;
  corner?: never;
  along?: never;
}

export type Mark = SizeMark | DoingMark;

export const isDoing = (mark: Mark): mark is DoingMark => mark.measure === 'covers' || mark.measure === 'centers';

/** The side of the drawing a mark's label stands on */
export const sideOf = (mark: Mark): Side => mark.side ?? 'right';

interface Read {
  /** What the size spans: the whole part, the strip of a padding or a gap, a line of text; what covers, the room of what centers */
  region: Box;
  /** The outline of the measured part, which cuts the strip of a padding at its corners */
  part: Box;
  corner: Corner;
  /** Whether it runs across the drawing, so its dimension line lies above or below */
  across: boolean;
  /** What a padding marked `around` leaves for the content: the hatch runs around it */
  hole?: Box;
  /** The same gap again, between the other parts next to these two */
  repeats?: Box[];
}

/** One measured mark. Boxes are in the component's own pixels, whatever the enlargement it is shown at */
export interface SizeReading extends Read {
  mark: SizeMark;
  /** The size in px, to a tenth */
  value: number;
}

/** What a component was found to do: it covers `to`, or holds it in the middle of its `region` */
export interface DoingReading extends Read {
  mark: DoingMark;
  value?: undefined;
  /** The part it covers or holds, and that part's corner */
  to: { box: Box; corner: Corner };
  /** That part in words, for the caption: "the card" */
  named: string;
}

export type Reading = SizeReading | DoingReading;

export const isDoingReading = (reading: Reading): reading is DoingReading => isDoing(reading.mark);

const px = (value: string) => parseFloat(value) || 0;

/** The enlargement an element is painted at */
export const scaleOf = (el: Element) => new DOMMatrixReadOnly(getComputedStyle(el).transform).a || 1;

/** Boxes of elements inside `subject`, in its own pixels */
export function boxesIn(subject: Element) {
  const origin = subject.getBoundingClientRect();
  const scale = scaleOf(subject);
  return (rect: DOMRect): Box => ({
    x: (rect.left - origin.left) / scale,
    y: (rect.top - origin.top) / scale,
    width: rect.width / scale,
    height: rect.height / scale,
  });
}

export function cornerOf(el: Element): Corner {
  const style = getComputedStyle(el);
  return {
    radius: px(style.borderTopLeftRadius),
    shape: style.getPropertyValue('corner-top-left-shape'),
    squircleScale: px(style.getPropertyValue('--squircle-scale')) || 1,
  };
}

let canvas: CanvasRenderingContext2D | null = null;
/** The measures of a text in a CSS `font`, with the letters of the page or those of a component (`.bp-subject` in blueprint.css) */
function measureText(text: string, font: string, letters: 'auto' | 'geometricPrecision'): TextMetrics {
  canvas ??= document.createElement('canvas').getContext('2d')!;
  canvas.font = font;
  canvas.textRendering = letters;
  return canvas.measureText(text);
}
/** How wide a text of the page is, such as a label */
export const textWidth = (text: string, font: string) => measureText(text, font, 'auto').width;
/** The measures of a text of the component, in the style of its part. Its `font` is empty in forced colors, the longhands are not */
const measureIn = ({ fontStyle, fontWeight, fontSize, fontFamily }: CSSStyleDeclaration, text: string) =>
  measureText(text, `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`, 'geometricPrecision');

/** The top of the letters in a part's first line, which is taller than they are */
export function inkTop(el: Element, { y, height }: Box): number {
  const { actualBoundingBoxAscent, fontBoundingBoxAscent, fontBoundingBoxDescent } = measureIn(getComputedStyle(el), el.textContent);
  return y + (height + fontBoundingBoxAscent - fontBoundingBoxDescent) / 2 - actualBoundingBoxAscent;
}

/** The first line of a part's text, as tall as its line height */
export function firstLine(el: Element, toBox: (rect: DOMRect) => Box): Box {
  const style = getComputedStyle(el);
  const height = px(style.lineHeight);
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
    // A field's text is no node of the page: it starts at the padding, on the first line or in the middle
    const box = toBox(el.getBoundingClientRect());
    const text = el instanceof HTMLSelectElement ? el.selectedOptions[0]?.text ?? '' : el.value || el.placeholder;
    return {
      x: box.x + px(style.borderLeftWidth) + px(style.paddingLeft),
      y: box.y + (el instanceof HTMLTextAreaElement ? px(style.borderTopWidth) + px(style.paddingTop) : (box.height - height) / 2),
      width: measureIn(style, text.split('\n')[0]).width,
      height,
    };
  }
  const range = document.createRange();
  range.selectNodeContents(el);
  const rects = [...range.getClientRects()].filter(rect => rect.width > 0).map(toBox);
  const first = rects[0] ?? toBox(el.getBoundingClientRect());
  const middle = first.y + first.height / 2;
  const line = rects.filter(rect => Math.abs(rect.y + rect.height / 2 - middle) < height / 2);
  const right = Math.max(first.x + first.width, ...line.map(rect => rect.x + rect.width));
  return { x: first.x, y: middle - height / 2, width: right - first.x, height };
}

/** The strip along one side of a box, `size` deep, inside it from `inset`, or outside it (a margin) */
function strip(box: Box, side: Side, size: number, inset = 0): Box {
  switch (side) {
    case 'left': return { ...box, x: box.x + inset, width: size };
    case 'right': return { ...box, x: box.x + box.width - inset - size, width: size };
    case 'top': return { ...box, y: box.y + inset, height: size };
    case 'bottom': return { ...box, y: box.y + box.height - inset - size, height: size };
  }
}

const inner = (box: Box, [top, right, bottom, left]: number[]): Box =>
  ({ x: box.x + left, y: box.y + top, width: box.width - left - right, height: box.height - top - bottom });

const SIDES: Side[] = ['top', 'right', 'bottom', 'left'];
const sizesOf = (style: CSSStyleDeclaration, name: (side: Side) => string) => SIDES.map(side => px(style.getPropertyValue(name(side))));

/** Between two parts: across when they stand side by side, else down; as deep as the box that holds them */
function between(a: Box, b: Box, room: Box): { region: Box; across: boolean; size: number } {
  const [left, right] = a.x <= b.x ? [a, b] : [b, a];
  const across = right.x - left.x - left.width;
  const [upper, lower] = a.y <= b.y ? [a, b] : [b, a];
  const down = lower.y - upper.y - upper.height;
  return across >= down
    ? { across: true, size: across, region: { x: left.x + left.width, y: room.y, width: across, height: room.height } }
    : { across: false, size: down, region: { x: room.x, y: upper.y + upper.height, width: room.width, height: down } };
}

/** How far, in the component's px, a part may lie from covering what it names, or what it holds from its middle */
const DOING_SLACK = 0.5;

/** A part in words, by the name of its component: `.vane-card` is "the card" */
function nameOf(el: Element): string {
  const name = [...el.classList].find(name => name.startsWith('vane-'))?.slice('vane-'.length).replaceAll('-', ' ');
  return name ? `the ${name}` : `the ${el.localName}`;
}

/**
 * What a part does, if it does: it covers what it names when its edges lie on the inside of that one's border,
 * and centers what it holds when the middle of that lies in the middle of its room, inside its border and padding
 */
function readDoing(mark: DoingMark, el: Element, to: Element, toBox: (rect: DOMRect) => Box): DoingReading[] {
  const part = toBox(el.getBoundingClientRect());
  const target = toBox(to.getBoundingClientRect());
  const insideOf = (box: Box, of: Element, padding: boolean) => {
    const style = getComputedStyle(of);
    const borders = sizesOf(style, side => `border-${side}-width`);
    return inner(box, padding ? sizesOf(style, side => `padding-${side}`).map((size, i) => size + borders[i]) : borders);
  };
  const reading = (region: Box, off: number): DoingReading[] =>
    off <= DOING_SLACK ? [{ mark, region, part, to: { box: target, corner: cornerOf(to) }, named: nameOf(to), corner: cornerOf(el), across: true }] : [];
  if (mark.measure === 'covers') {
    const inside = insideOf(target, to, false);
    return reading(part, Math.max(
      Math.abs(part.x - inside.x), Math.abs(part.y - inside.y),
      Math.abs(part.x + part.width - inside.x - inside.width), Math.abs(part.y + part.height - inside.y - inside.height),
    ));
  }
  const room = insideOf(part, el, true);
  const middle = (box: Box) => [box.x + box.width / 2, box.y + box.height / 2];
  const [[x, y], [atX, atY]] = [middle(room), middle(target)];
  return reading(room, Math.max(Math.abs(x - atX), Math.abs(y - atY)));
}

/** Measures the marks on the rendered component; a mark whose part is not there, or is 0, is left out, and so is what a part does not do */
export function readMarks(subject: Element, marks: SizeMark[]): SizeReading[];
export function readMarks(subject: Element, marks: Mark[]): Reading[];
export function readMarks(subject: Element, marks: Mark[]): Reading[] {
  const toBox = boxesIn(subject);
  return marks.flatMap((mark): Reading[] => {
    const el = subject.querySelector(mark.of);
    const to = mark.to ? subject.querySelector(mark.to) : null;
    if (!el) return [];
    if (isDoing(mark)) return to ? readDoing(mark, el, to, toBox) : [];
    if (mark.measure === 'gap' && !to) return [];
    const style = getComputedStyle(el);
    const part = toBox(el.getBoundingClientRect());
    const corner = cornerOf(el);
    const read = (value: number, region: Box, across = false, more: Pick<SizeReading, 'hole' | 'repeats'> = {}): SizeReading[] => {
      const rounded = Math.round(value * 10) / 10;
      return rounded > 0 ? [{ mark, value: rounded, region, part, corner, across, ...more }] : [];
    };
    switch (mark.measure) {
      case 'width': return read(part.width, part, true);
      case 'height': return read(part.height, part);
      case 'radius': return read(plainRadius(corner, part), part);
      case 'font-size': return read(px(style.fontSize), firstLine(el, toBox));
      case 'line-height': return read(px(style.lineHeight), firstLine(el, toBox));
      case 'gap': {
        const holder = el.parentElement!;
        const held = getComputedStyle(holder);
        const room = inner(toBox(holder.getBoundingClientRect()), sizesOf(held, side => `padding-${side}`));
        const { region, across, size } = between(part, toBox(to!.getBoundingClientRect()), room);
        const parts = [...holder.children];
        const repeats = parts.slice(1).flatMap((next, i) => {
          if (parts[i] === el && next === to) return [];
          const other = between(toBox(parts[i].getBoundingClientRect()), toBox(next.getBoundingClientRect()), room);
          return other.across === across && Math.abs(other.size - size) < 0.1 ? [other.region] : [];
        });
        return read(size, region, across, { repeats });
      }
      default: {
        const [, kind, side] = mark.measure.match(/^(padding|margin|border)-(\w+)/) as [string, string, Side];
        const size = px(style.getPropertyValue(mark.measure));
        const across = side === 'left' || side === 'right';
        const borders = sizesOf(style, s => `border-${s}-width`);
        if (kind === 'margin') return read(size, strip(part, side, size, -size), across);
        if (kind === 'border') return read(size, strip(part, side, size), across);
        const within = inner(part, borders);
        return read(size, strip(within, side, size), across, mark.around ? { hole: inner(within, sizesOf(style, s => `padding-${s}`)) } : {});
      }
    }
  });
}
