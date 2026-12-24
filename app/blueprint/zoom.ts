// The stops of the landing's drawing: where the camera looks at each one, what is drawn there, and the
// small map of the card. All sizes are read from the rendered card, as in the still drawings.
import { boxOutline, isSquircle, plainRadius, type Box, type Camera, type Corner } from '../../lib/blueprint/geometry';
import { spread } from '../../lib/blueprint/labels';
import { boxesIn, cornerOf, firstLine, readMarks, type Mark, type Reading } from './marks';
import { dimension, extensions, familyOf, labelSize, line, onPaper, penOf, roundCorner, zone, type Label, type Place, type Shape, type Sheet } from './sheet';

export const STOPS = ['Whole card', 'Corner', 'Padding', 'Text', 'Button'] as const;

export interface Stop { camera: Camera; sheet: Sheet; sizes: Reading[] }

export interface Zoom {
  /** One for each of STOPS */
  stops: Stop[];
  /** Size of the drawing */
  width: number;
  height: number;
  /** The card, its texts and its buttons as lines, in the card's own pixels */
  map: { card: Box; d: string };
}

/** Where the card lies on the paper while the camera looks at a point of it: that point is in the middle */
export const placeOf = ({ x, y, scale }: Camera, { width, height }: { width: number; height: number }): Place =>
  ({ x: width / 2 - x * scale, y: height / 2 - y * scale, scale });

/** What the camera sees of the card, for the map: the card's box if that is smaller */
export function viewOf({ x, y, scale }: Camera, { width, height, map: { card } }: Zoom): Box {
  const edge = 4;
  const [left, top] = [Math.max(card.x - edge, x - width / 2 / scale), Math.max(card.y - edge, y - height / 2 / scale)];
  const [right, bottom] = [Math.min(card.x + card.width + edge, x + width / 2 / scale), Math.min(card.y + card.height + edge, y + height / 2 / scale)];
  return { x: left, y: top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}

const [SEND, EDIT] = ['.vane-button', '.vane-button + .vane-button'];
const MARKS: Mark[][] = [
  [{ word: 'Width', measure: 'width', of: '.vane-card', side: 'top' }],
  [{ word: 'Corner', measure: 'radius', of: '.vane-card', side: 'top' }],
  [
    { word: 'Padding', measure: 'padding-left', of: '.vane-card', side: 'bottom', around: true },
    { word: 'Padding', measure: 'padding-top', of: '.vane-card', side: 'right' },
  ],
  [
    { word: 'Line height', short: 'Line', measure: 'line-height', of: '.vane-text', side: 'left' },
    { word: 'Text', measure: 'font-size', of: '.vane-text', side: 'top' },
  ],
  [
    { word: 'Height', measure: 'height', of: SEND, side: 'left' },
    { word: 'Gap', measure: 'gap', of: SEND, to: EDIT, side: 'bottom' },
    { word: 'Padding', measure: 'padding-right', of: EDIT, side: 'top' },
  ],
];

export function planZoom(figure: HTMLElement, subject: HTMLElement): Zoom {
  const [width, height] = [figure.clientWidth, figure.clientHeight];
  const pen = penOf(width);
  const { narrow, font, tick } = pen;
  const family = familyOf(figure);
  const toBox = boxesIn(subject);
  const boxOf = (el: Element) => toBox(el.getBoundingClientRect());
  const cardEl = subject.querySelector('.vane-card')!;
  const [card, corner] = [boxOf(cardEl), cornerOf(cardEl)];
  const text = boxOf(subject.querySelector('.vane-text')!);
  const buttons = [...subject.querySelectorAll('.vane-button')].map(el => ({ box: boxOf(el), corner: cornerOf(el) }));
  const [send, edit] = buttons.map(({ box }) => box);
  const title = firstLine(subject.querySelector('.vane-title')!, toBox);
  const firstOfText = firstLine(subject.querySelector('.vane-text')!, toBox);
  const sizes = MARKS.map(marks => readMarks(subject, marks));

  /** The largest enlargement that still shows this much of the card, at most `most` */
  const fit = (wide: number, high: number, most: number) => Math.min(width / wide, height / high, most);
  /** The point in the middle of the drawing when `x` lies `at` px from its left edge */
  const middleFrom = (x: number, at: number, scale: number) => x + (width / 2 - at) / scale;
  // Between these the card's texts are: a view that starts at one of them cuts no line in half
  const rows = Math.round(text.height / firstOfText.height);
  const breaks = [card.y - 12, title.y, title.y + title.height, ...Array.from({ length: rows }, (_, n) => text.y + (n + 1) * firstOfText.height)];
  /** The height to look at so that `y` is about in the middle and the view starts between two lines */
  const middleAt = (y: number, scale: number) => {
    const half = height / 2 / scale;
    return half + breaks.reduce((best, top) => (Math.abs(top - y + half) < Math.abs(best - y + half) ? top : best));
  };

  // How close the camera comes to the text and the buttons, and the room left of them for their height
  const [textRoom, buttonRoom, beyond] = narrow ? [62, 66, 14] : [170, 190, 60];
  const textScale = narrow ? 3.4 : fit(190, 66, 7);
  const buttonScale = Math.min((width - buttonRoom - beyond) / (edit.x + edit.width - send.x), height / 78, 6.5);
  const cameras: Camera[] = [
    { x: card.x + card.width / 2, y: card.y + card.height / 2, scale: fit(card.width + (narrow ? 40 : 180), card.height + 90, 2.1) },
    { x: card.x + (narrow ? 14 : 20), y: card.y + 11, scale: fit(36, 30, 16) },
    { x: card.x + (narrow ? 30 : 44), y: card.y + (narrow ? 24 : 30), scale: fit(narrow ? 70 : 100, narrow ? 58 : 68, 9) },
    { x: middleFrom(text.x, textRoom, textScale), y: middleAt(text.y + firstOfText.height, textScale), scale: textScale },
    { x: middleFrom(send.x, buttonRoom, buttonScale), y: middleAt(send.y + send.height / 2, buttonScale), scale: buttonScale },
  ];

  const stops = cameras.map((camera, i): Stop => {
    const at = placeOf(camera, { width, height });
    const shapes: Shape[] = [];
    const labels: Label[] = [];
    const outline = (box: Box, { radius, ...rest }: Corner) => boxOutline(onPaper(box, at), { ...rest, radius: radius * at.scale });
    const wideOf = ({ mark, value }: Reading) => labelSize({ shown: mark.word, value }, font, family).width;
    const label = (mark: number, x: number, y: number, stands: Label['stands'], stacked = false) => {
      const reading = sizes[i][mark];
      if (!reading) return;
      const { word, short } = reading.mark;
      const shown = narrow && short ? short : word;
      // It keeps clear of the drawing's sides
      const wide = labelSize({ shown, value: reading.value, stacked }, font, family).width;
      const inside = stands === 'left' || stands === 'right' ? x : Math.max(pen.edge + wide / 2, Math.min(width - pen.edge - wide / 2, x));
      labels.push({ word, shown, value: reading.value, mark: reading.mark, x: inside, y, stands, stacked });
    };
    const surface = onPaper(card, at);
    const [right, low] = [surface.x + surface.width, surface.y + surface.height];
    const edge: Shape = { look: 'edge', d: outline(card, corner) };

    switch (STOPS[i]) {
      case 'Whole card': {
        const above = surface.y - pen.gutter;
        shapes.push(edge, extensions(surface.x, right, surface.y, above, true), dimension(surface.x, right, above, true, tick));
        label(0, surface.x + surface.width / 2, above, 'middle');
        break;
      }
      case 'Corner': {
        const r = plainRadius(corner, card) * at.scale;
        const above = surface.y - 30;
        const [cx, cy] = [surface.x + r, surface.y + r];
        const curve = surface.x + 1.9 * r;
        shapes.push(edge, ...roundCorner(cx, cy, r, false, false, tick),
          line(surface.x, cy, surface.x, above), line(cx, cy, cx, above), dimension(surface.x, cx, above, true, tick));
        label(0, surface.x + r / 2, above, 'middle');
        // A browser without `corner-shape` draws the card with the plain round corner: one curve, nothing to tell apart
        if (!isSquircle(corner.shape)) break;
        shapes.push(line(curve, surface.y, curve, above));
        labels.push({ word: 'Our softer curve', shown: 'Our softer curve', x: curve, y: above, stands: narrow ? 'middle' : 'right' });
        labels.push({ word: 'Plain round corner', shown: 'Plain round corner', ...(narrow ? { x: cx, y: cy + r / 2, stands: 'middle' } : { x: cx + r + 14, y: cy, stands: 'right' }) });
        break;
      }
      case 'Padding': {
        const { hole } = sizes[i][0];
        const inner = onPaper(hole!, at);
        const strips = [0, 1].map(mark => onPaper(sizes[i][mark].region, at));
        const middle = onPaper(title, at).y + (title.height * at.scale) / 2;
        const across = inner.x + (narrow ? 60 : 200);
        shapes.push(zone(surface, edge.d, inner), edge,
          { look: 'faint', d: `M${right} ${inner.y}H${inner.x}V${low}` },
          dimension(strips[0].x, inner.x, middle, true, tick), dimension(strips[1].y, inner.y, across, false, tick));
        label(0, (surface.x + inner.x) / 2, middle + 12, 'bottom');
        label(1, across + 12, (surface.y + inner.y) / 2, 'right');
        break;
      }
      case 'Text': {
        const { x, y, width: wide } = onPaper(text, at);
        const row = firstOfText.height * at.scale;
        const beside = x - (narrow ? 12 : 22);
        shapes.push({ look: 'band', d: `M${x} ${y}h${wide}v${row}h${-wide}Z` },
          ...Array.from({ length: rows + 1 }, (_, n) => line(x, y + n * row, x + wide, y + n * row)),
          extensions(y, y + row, x, beside, false), dimension(y, y + row, beside, false, tick));
        label(0, beside - pen.reach, y + row / 2, 'left', narrow);
        const reach = x + (narrow ? 40 : 90);
        shapes.push(line(reach, y, reach, y - (narrow ? 14 : 24)));
        label(1, reach, y - (narrow ? 14 : 24), 'top');
        break;
      }
      case 'Button': {
        const [a, z] = [onPaper(send, at), onPaper(edit, at)];
        const gap = onPaper(sizes[i][1].region, at);
        const pad = onPaper(sizes[i][2].region, at);
        const [beside, above, under] = [a.x - (narrow ? 10 : 22), a.y - 20, a.y + a.height + 20];
        // On a phone the text is right above the buttons, so both sizes lie below
        const [end, by, stands]: [number, number, 'top' | 'bottom'] = narrow ? [z.y + z.height, under, 'bottom'] : [z.y, above, 'top'];
        const middles = [gap, pad].map(({ x, width }) => x + width / 2);
        const outlines = buttons.map(({ box, corner }) => outline(box, corner));
        shapes.push(zone(gap), zone(pad, outlines[1]), ...outlines.map((d): Shape => ({ look: 'edge', d })),
          extensions(a.y, a.y + a.height, a.x, beside, false), dimension(a.y, a.y + a.height, beside, false, tick),
          extensions(gap.x, gap.x + gap.width, gap.y + gap.height, under, true), dimension(gap.x, gap.x + gap.width, under, true, tick),
          extensions(pad.x, pad.x + pad.width, end, by, true), dimension(pad.x, pad.x + pad.width, by, true, tick));
        label(0, beside - pen.reach, a.y + a.height / 2, 'left', narrow);
        const [gapAt, padAt] = narrow ? spread(middles.map((at, n) => ({ at, size: wideOf(sizes[i][n + 1]) })), { from: pen.edge, to: width - pen.edge, gap: 4 }) : middles;
        label(1, gapAt, under + pen.reach, 'bottom');
        label(2, padAt, by + (narrow ? pen.reach : -pen.reach), stands);
        break;
      }
    }
    return { camera, sizes: sizes[i], sheet: { shapes, labels, font } };
  });

  const across = (box: Box, share = 1) => `M${box.x} ${box.y + box.height / 2}h${box.width * share}`;
  const secondOfText = { ...firstOfText, y: firstOfText.y + firstOfText.height };
  return {
    stops, width, height,
    map: {
      card,
      d: [boxOutline(card, corner), ...buttons.map(({ box, corner }) => boxOutline(box, corner)), across(title), across(firstOfText), across(secondOfText, 0.35)].join(''),
    },
  };
}
