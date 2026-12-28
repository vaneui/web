// The stops of the landing's drawing: where the camera looks at each one, what is drawn there, and the
// small map of the card. All sizes are read from the rendered card, as in the still drawings.
import { boxOutline, isSquircle, plainRadius, squareFor, type Box, type Camera, type Corner } from '../../lib/blueprint/geometry';
import { boxesIn, cornerOf, firstLine, inkTop, readMarks, type Reading, type SizeMark } from './marks';
import { dimension, extensions, familyOf, labelSize, line, onPaper, penOf, roundCorner, zone, type Label, type Place, type Shape, type Sheet, type Squares } from './sheet';

export const STOPS = ['Whole card', 'Corner', 'Padding', 'Text', 'Button'] as const;

export interface Stop { camera: Camera; sheet: Sheet; sizes: Reading[] }

export interface Zoom {
  /** One for each of STOPS */
  stops: Stop[];
  /** Size of the drawing */
  width: number;
  height: number;
  /** One square of the paper in the card's own pixels, at every stop */
  square: number;
  /** The card, its texts and its buttons as lines, in the card's own pixels; `wide` and `pad` are the map's, in px of the drawing */
  map: { card: Box; d: string; viewBox: string; wide: number; pad: number };
}

/** Least room between the card and its map */
const CLEAR = 12;

/** Where the card lies on the paper while the camera looks at a point of it: that point is in the middle */
export const placeOf = ({ x, y, scale }: Camera, { width, height }: { width: number; height: number }): Place =>
  ({ x: width / 2 - x * scale, y: height / 2 - y * scale, scale });

/** The squares of the paper there: they cross at the card's corner, and grow with it */
export function squaresOf(camera: Camera, zoom: Zoom): Squares {
  const { x, y } = onPaper(zoom.map.card, placeOf(camera, zoom));
  return { x, y, side: zoom.square * camera.scale };
}

/** What the camera sees of the card, for the map: the card's box if that is smaller */
export function viewOf({ x, y, scale }: Camera, { width, height, map: { card } }: Zoom): Box {
  const edge = 4;
  const [left, top] = [Math.max(card.x - edge, x - width / 2 / scale), Math.max(card.y - edge, y - height / 2 / scale)];
  const [right, bottom] = [Math.min(card.x + card.width + edge, x + width / 2 / scale), Math.min(card.y + card.height + edge, y + height / 2 / scale)];
  return { x: left, y: top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}

const [SEND, EDIT] = ['.vane-button', '.vane-button + .vane-button'];
const MARKS: SizeMark[][] = [
  [
    { word: 'Title', measure: 'font-size', of: '.vane-title', side: 'right' },
    { word: 'Gap', measure: 'gap', of: '.vane-text', to: '.vane-row', side: 'left' },
  ],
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
    // Both buttons are as high; a phone shows only this one
    { word: 'Height', measure: 'height', of: EDIT, side: 'left' },
    { word: 'Padding', measure: 'padding-right', of: EDIT, side: 'top' },
    { word: 'Gap', measure: 'gap', of: SEND, to: EDIT, side: 'bottom', wide: true },
  ],
];

export function planZoom(figure: HTMLElement, subject: HTMLElement): Zoom {
  const [width, height] = [figure.clientWidth, figure.clientHeight];
  const pen = penOf(width);
  const { narrow, font, edge, tick } = pen;
  const family = familyOf(figure);
  const toBox = boxesIn(subject);
  const boxOf = (el: Element) => toBox(el.getBoundingClientRect());
  const cardEl = subject.querySelector('.vane-card')!;
  const [card, corner] = [boxOf(cardEl), cornerOf(cardEl)];
  const text = boxOf(subject.querySelector('.vane-text')!);
  const buttons = [...subject.querySelectorAll('.vane-button')].map(el => ({ box: boxOf(el), corner: cornerOf(el) }));
  const [send, edit] = buttons.map(({ box }) => box);
  const titleEl = subject.querySelector('.vane-title')!;
  const title = firstLine(titleEl, toBox);
  const firstOfText = firstLine(subject.querySelector('.vane-text')!, toBox);
  const sizes = MARKS.map(marks => readMarks(subject, narrow ? marks.filter(mark => !mark.wide) : marks));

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

  /** How wide a size's label is */
  const wideOf = ({ mark, value }: Reading, stacked = false) => labelSize({ shown: mark.word, value, stacked }, font, family).width;

  // The map in the lower right corner: the card with 5 of its pixels around it, the padding and a line
  const map = narrow ? { wide: 76, pad: 8 } : { wide: 120, pad: 12 };
  const around = { width: card.width + 10, height: card.height + 10 };
  const [mapLeft, mapTop] = [width - map.wide - 2 * map.pad - 1, height - map.wide * around.height / around.width - 2 * map.pad - 1];

  // The whole card leaves room for the labels beside it. Where it would come near the map, it stands higher
  const cardRoom = width - (narrow ? 0 : 2 * (pen.gutter + Math.max(...sizes[0].map(size => wideOf(size))) + edge));
  const { size: square, scale: cardScale } = squareFor(card.height, Math.min(fit(card.width + (narrow ? 40 : 180), card.height + 90, 2.1), cardRoom / card.width));
  const [cardRight, cardLow] = [(width + card.width * cardScale) / 2, (height + card.height * cardScale) / 2];
  const lift = cardRight + CLEAR > mapLeft ? Math.max(0, cardLow + CLEAR - mapTop) : 0;

  // At every stop a square of the paper is whole px, so all its lines have one weight
  const whole = (scale: number) => Math.floor(scale * square) / square;
  // The corner is as close as its whole circle fits, with its label over it and the title still out of sight
  const [r, letters] = [plainRadius(corner, card), inkTop(titleEl, title)];
  const cornerScale = whole(Math.min((width - 2 * edge) / (2 * r), (height - 44) / (letters - card.y), 16));
  // How close the camera comes to the text, and the room beside it for its line height
  const [textRoom, textScale] = narrow ? [4.8 * font, whole(3.4)] : [12 * font, whole(fit(190, 66, 7))];
  // The buttons with the label of their height beside them, as close as they fit in a view that is 2.44
  // times as high as they are; a phone shows one button. It starts right under the text, so they stand alone
  const [first, buttonsWide] = narrow ? [edit.x, edit.width] : [send.x, edit.x + edit.width - send.x];
  const buttonLabel = (narrow ? 12 : 22) + pen.reach + wideOf(sizes[4][0], narrow);
  const buttonScale = whole(Math.min((width - buttonLabel - (narrow ? 18 : 40)) / buttonsWide, height / (2.44 * send.height), 6.5));
  // The room left of them puts them in the middle with that label. On a phone it is smaller than the gap to the
  // other button, so no piece of that one shows: by 1px for the outside half of its outline, and 1px more
  const spare = (width - buttonsWide * buttonScale - buttonLabel) / 2;
  const buttonRoom = narrow ? Math.min(spare, (edit.x - send.x - send.width) * buttonScale - 2) : spare + buttonLabel;
  const looks: Camera[] = [
    { x: card.x + card.width / 2, y: card.y + card.height / 2 + lift / cardScale, scale: cardScale },
    { x: card.x + (narrow ? r : Math.min(20, (width / 2 - edge) / cornerScale)), y: Math.min(card.y + 11, letters - height / 2 / cornerScale), scale: cornerScale },
    { x: card.x + (narrow ? 30 : 44), y: card.y + (narrow ? 24 : 30), scale: whole(fit(narrow ? 70 : 100, narrow ? 58 : 68, 9)) },
    { x: middleFrom(text.x, textRoom, textScale), y: middleAt(text.y + firstOfText.height, textScale), scale: textScale },
    { x: middleFrom(first, buttonRoom, buttonScale), y: text.y + text.height + height / 2 / buttonScale, scale: buttonScale },
  ];

  const stops = looks.map((look, i): Stop => {
    // The card's corner is at whole px too, where two lines of the squares cross
    const near = onPaper(card, placeOf(look, { width, height }));
    const camera = { ...look, x: look.x + (near.x - Math.round(near.x)) / look.scale, y: look.y + (near.y - Math.round(near.y)) / look.scale };
    const at = placeOf(camera, { width, height });
    const shapes: Shape[] = [];
    const labels: Label[] = [];
    const outline = (box: Box, { radius, ...rest }: Corner) => boxOutline(onPaper(box, at), { ...rest, radius: radius * at.scale });
    const put = (label: Omit<Label, 'x' | 'y' | 'stands'>, x: number, y: number, stands: Label['stands']) => {
      // It keeps clear of the drawing's sides
      const half = labelSize(label, font, family).width / 2;
      const inside = stands === 'left' || stands === 'right' ? x : Math.max(edge + half, Math.min(width - edge - half, x));
      labels.push({ ...label, x: inside, y, stands });
    };
    const label = (mark: number, x: number, y: number, stands: Label['stands'], stacked = false) => {
      const reading = sizes[i][mark];
      if (!reading) return;
      const { word, short } = reading.mark;
      put({ word, shown: narrow && short ? short : word, value: reading.value, mark: reading.mark, stacked }, x, y, stands);
    };
    const surface = onPaper(card, at);
    const [right, low] = [surface.x + surface.width, surface.y + surface.height];
    const border: Shape = { look: 'edge', d: outline(card, corner) };

    switch (STOPS[i]) {
      case 'Whole card': {
        // Beside the card; on a phone, where the card is as wide as the drawing, in it
        const { x: from, y, width: wide, height: high } = onPaper(title, at);
        const gap = onPaper(sizes[i][1].region, at);
        const named = narrow ? from + wide + 1.5 * pen.gutter : right + pen.gutter;
        const beside = narrow ? gap.x + gap.width / 2 : surface.x - pen.gutter;
        shapes.push(zone(gap), border, line(from + wide + pen.reach, y + high / 2, named, y + high / 2), dimension(gap.y, gap.y + gap.height, beside, false, tick));
        if (!narrow) shapes.push(extensions(gap.y, gap.y + gap.height, gap.x, beside, false));
        label(0, named, y + high / 2, 'right');
        label(1, beside + (narrow ? 2 : -1) * pen.reach, gap.y + gap.height / 2, narrow ? 'right' : 'left');
        break;
      }
      case 'Corner': {
        const drawn = r * at.scale;
        const above = surface.y - 30;
        const [cx, cy] = [surface.x + drawn, surface.y + drawn];
        const curve = surface.x + 1.9 * drawn;
        shapes.push(border, ...roundCorner(cx, cy, drawn, false, false, tick),
          line(surface.x, cy, surface.x, above), line(cx, cy, cx, above), dimension(surface.x, cx, above, true, tick));
        label(0, surface.x + drawn / 2, above, 'middle');
        // A browser without `corner-shape` draws the card with the plain round corner: one curve, nothing to tell apart
        if (!isSquircle(corner.shape)) break;
        shapes.push(line(curve, surface.y, curve, above));
        const name = (word: string, ...place: [x: number, y: number, stands: Label['stands']]) => put({ word, shown: word }, ...place);
        name('Our softer curve', curve, above, narrow ? 'middle' : 'right');
        // Where it has no room beside the circle, as on a phone, in it and clear of the map
        const plain = labelSize({ shown: 'Plain round corner' }, font, family);
        if (narrow || cx + drawn + 14 + plain.width > width - edge) {
          name('Plain round corner', cx - drawn / 6, Math.min(cy + drawn / 2, height - plain.height), 'middle');
        } else {
          name('Plain round corner', cx + drawn + 14, cy, 'right');
        }
        break;
      }
      case 'Padding': {
        const { hole } = sizes[i][0];
        const inner = onPaper(hole!, at);
        const strips = [0, 1].map(mark => onPaper(sizes[i][mark].region, at));
        const middle = onPaper(title, at).y + (title.height * at.scale) / 2;
        const across = inner.x + (narrow ? 60 : 200);
        shapes.push(zone(surface, border.d, inner), border,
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
        const [, padding, between] = sizes[i];
        const pad = onPaper(padding.region, at);
        const under = a.y + a.height + 20;
        // On a phone the height stands on the right. The padding stands below where a drawing has little room above
        const [side, beside, out] = narrow ? [z.x + z.width, z.x + z.width + 12, 1] : [a.x, a.x - 22, -1];
        const below = narrow || z.y < 4 * font;
        const [end, by] = below ? [z.y + z.height, under] : [z.y, z.y - 20];
        shapes.push(zone(pad, outline(buttons[1].box, buttons[1].corner)), ...buttons.map(({ box, corner }): Shape => ({ look: 'edge', d: outline(box, corner) })),
          extensions(a.y, a.y + a.height, side, beside, false), dimension(a.y, a.y + a.height, beside, false, tick),
          extensions(pad.x, pad.x + pad.width, end, by, true), dimension(pad.x, pad.x + pad.width, by, true, tick));
        label(0, beside + out * pen.reach, a.y + a.height / 2, narrow ? 'right' : 'left', narrow);
        label(1, pad.x + pad.width / 2, by + (below ? 1 : -1) * pen.reach, below ? 'bottom' : 'top');
        if (!between) break;
        const gap = onPaper(between.region, at);
        shapes.push(zone(gap), extensions(gap.x, gap.x + gap.width, gap.y + gap.height, under, true), dimension(gap.x, gap.x + gap.width, under, true, tick));
        label(2, gap.x + gap.width / 2, under + pen.reach, 'bottom');
        break;
      }
    }
    return { camera, sizes: sizes[i], sheet: { shapes, labels, font } };
  });

  const across = (box: Box, share = 1) => `M${box.x} ${box.y + box.height / 2}h${box.width * share}`;
  const secondOfText = { ...firstOfText, y: firstOfText.y + firstOfText.height };
  return {
    stops, width, height, square,
    map: {
      card, ...map,
      viewBox: `-5 -5 ${around.width} ${around.height}`,
      d: [boxOutline(card, corner), ...buttons.map(({ box, corner }) => boxOutline(box, corner)), across(title), across(firstOfText), across(secondOfText, 0.35)].join(''),
    },
  };
}
