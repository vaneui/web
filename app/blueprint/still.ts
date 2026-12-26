// Lays a still drawing out: how large the component is shown, its dimension lines, and its labels
// along the four sides.
import { boxOutline, plainRadius, squareFor, type Corner } from '../../lib/blueprint/geometry';
import { lengthOf, spread } from '../../lib/blueprint/labels';
import { boxesIn, cornerOf, readMarks, type Mark, type Reading, type Side } from './marks';
import { dimension, extensions, familyOf, labelSize, line, onPaper, penOf, roundCorner, zone, type Label, type Place, type Shape, type Sheet, type Squares } from './sheet';

export interface Still extends Sheet {
  at: Place;
  squares: Squares;
  /** The measured sizes, in the order of the marks, for the caption */
  sizes: Reading[];
}

/** Most a small control is enlarged */
const MAX_SCALE = 6;
/** From the labels above and below the component to the edge of the drawing, and between two labels */
const MARGIN = 10;
const GAP = 6;

const SIDES: Side[] = ['top', 'right', 'bottom', 'left'];
const upright = (side: Side) => side === 'left' || side === 'right';
const clamp = (value: number, from: number, to: number) => Math.max(from, Math.min(to, value));

/** `edges` is a selector of the parts drawn with their outline */
export function layOut(figure: HTMLElement, subject: HTMLElement, marks: Mark[], edges?: string): Still {
  const [width, height] = [figure.clientWidth, figure.clientHeight];
  const pen = penOf(width);
  const family = familyOf(figure);
  // Nothing lies beside the caption in the lower right corner
  const floor = height - (figure.querySelector('figcaption')?.offsetHeight ?? 0);
  const toBox = boxesIn(subject);
  // The component's own box: the line an inline one (a Code, a Spinner) stands on is taller than it
  const own = toBox((subject.firstElementChild ?? subject).getBoundingClientRect());
  const outlined = edges ? [...subject.querySelectorAll(edges)].map(el => ({ box: toBox(el.getBoundingClientRect()), corner: cornerOf(el) })) : [];
  // What stands on the squares: the first part with an outline, or the whole component
  const { box: stands } = outlined[0] ?? { box: own };

  interface Item extends Reading { shown: string; stacked: boolean; size: { width: number; height: number } }
  const items = readMarks(subject, pen.narrow ? marks.filter(mark => !mark.wide) : marks).map((reading): Item => {
    const { mark, value } = reading;
    const shown = pen.narrow && mark.short ? mark.short : mark.word;
    const stacked = pen.narrow && upright(mark.side);
    return { ...reading, shown, stacked, size: labelSize({ shown, value, stacked }, pen.font, family) };
  });
  const on = (side: Side) => items.filter(item => item.mark.side === side);

  // Dimension lines that would run into each other lie one lane further out
  const LANE = 3 * pen.tick;
  const lanes = new Map<Item, number>();
  for (const side of SIDES) {
    for (const item of on(side).filter(item => hasLine(item))) {
      const [from, to] = span(item);
      let lane = 0;
      while (on(side).some(other => lanes.get(other) === lane && span(other)[0] < to && span(other)[1] > from)) lane++;
      lanes.set(item, lane);
    }
  }
  const depth = (side: Side) => pen.gutter + LANE * Math.max(0, ...on(side).map(item => lanes.get(item) ?? 0));

  // The component takes what the labels leave
  const room = Object.fromEntries(SIDES.map(side => {
    const labels = on(side);
    if (!labels.length) return [side, upright(side) ? 2 * pen.edge : 2 * MARGIN];
    const deep = Math.max(...labels.map(item => (upright(side) ? item.size.width : item.size.height)));
    return [side, depth(side) + pen.reach + deep + (upright(side) ? pen.edge : MARGIN)];
  })) as Record<Side, number>;
  const fits = Math.min((width - room.left - room.right) / own.width, (floor - room.top - room.bottom) / own.height, MAX_SCALE);
  const { drawn: side, scale } = squareFor(stands.height, fits);
  const middle = (all: number, size: number, before: number, after: number) => clamp((all - size) / 2, before, all - after - size);
  // Its corner is a crossing of the squares, at whole px as their lines are
  const squares: Squares = {
    x: Math.round(middle(width, own.width * scale, room.left, room.right) + (stands.x - own.x) * scale),
    y: Math.round(middle(height, own.height * scale, room.top, room.bottom + height - floor) + (stands.y - own.y) * scale),
    side,
  };
  const at: Place = { x: squares.x - stands.x * scale, y: squares.y - stands.y * scale, scale };
  const root = onPaper(own, at);
  const drawn = (corner: Corner): Corner => ({ ...corner, radius: corner.radius * scale });

  const zones: Shape[] = [];
  const corners: Shape[] = [];
  const lines: Shape[] = [];
  const labels: Label[] = [];
  for (const side of SIDES) {
    const along = upright(side);
    const out = side === 'top' || side === 'left' ? -1 : 1;
    const start = { top: root.y, bottom: root.y + root.height, left: root.x, right: root.x + root.width }[side];
    const labelAt = start + out * (depth(side) + pen.reach);
    // Labels on the left and right stay beside the component, so none meets one above or below it
    const range = along
      ? { from: Math.max(MARGIN, root.y - pen.gutter), to: Math.min(floor - MARGIN, root.y + root.height + pen.gutter), gap: GAP }
      : { from: pen.edge, to: width - pen.edge, gap: GAP };
    const long = (item: Item) => (along ? item.size.height : item.size.width);
    const placed = on(side);
    while (placed.length && lengthOf(placed.map(long), GAP) > range.to - range.from) placed.pop();

    const points = placed.map(item => pointOf(item));
    const middles = spread(placed.map((item, i) => ({ at: along ? points[i].y : points[i].x, size: long(item) })), range);
    placed.forEach((item, i) => {
      const { mark, value, shown, stacked } = item;
      const region = onPaper(item.region, at);
      const part = onPaper(item.part, at);
      const clip = boxOutline(part, drawn(item.corner));
      // A border is a line the component draws itself, so nothing lies over it
      if (/^padding/.test(mark.measure)) zones.push(item.hole ? zone(part, clip, onPaper(item.hole, at)) : zone(region, clip));
      if (/^(gap|margin)/.test(mark.measure)) zones.push(...[item.region, ...item.repeats ?? []].map(box => zone(onPaper(box, at))));

      const middleOf = middles[i];
      labels.push({ word: mark.word, shown, value, mark, stands: side, stacked, ...(along ? { x: labelAt, y: middleOf } : { x: middleOf, y: labelAt }) });
      // A leader meets the label as straight as the label's place allows
      const slack = long(item) / 2 - 8;
      const target = (point: number) => clamp(point, middleOf - Math.max(0, slack), middleOf + Math.max(0, slack));
      const leader = (from: number, point: number, bend?: number) => {
        const end = target(point);
        if (Math.abs(end - point) < 1 && bend === undefined && Math.abs(from - labelAt) <= pen.reach) return;
        const path = [[from, point], ...(bend === undefined ? [] : [[bend, point]]), [labelAt, end]];
        lines.push({ look: 'faint', d: `M${path.map(([deep, long]) => (along ? `${deep} ${long}` : `${long} ${deep}`)).join('L')}` });
      };

      if (mark.measure === 'radius') {
        const r = plainRadius(drawn(item.corner), part);
        const [right, low] = [mark.corner?.endsWith('right') ?? false, mark.corner?.startsWith('bottom') ?? false];
        const [cx, cy] = [right ? part.x + part.width - r : part.x + r, low ? part.y + part.height - r : part.y + r];
        const round = roundCorner(cx, cy, r, right, low, pen.tick);
        // No gray shows on all of a photo: there each line has a halo, and one under the outline cuts nothing out of it
        if (subject.querySelector(mark.of) instanceof HTMLImageElement) corners.push(...round.map(shape => ({ ...shape, halo: true })));
        corners.push(...round);
        const [tipX, tipY] = [cx + (right ? r : -r) * Math.SQRT1_2, cy + (low ? r : -r) * Math.SQRT1_2];
        lines.push(along ? line(tipX, tipY, labelAt, target(points[i].y)) : line(tipX, tipY, target(points[i].x), labelAt));
      } else if (!hasLine(item)) {
        const from = { top: region.y, bottom: region.y + region.height, left: region.x - pen.reach, right: region.x + region.width + pen.reach }[side];
        leader(from, along ? points[i].y : points[i].x, start + out * pen.gutter / 2);
      } else {
        const lineAt = start + out * (pen.gutter + LANE * lanes.get(item)!);
        const [from, to] = along ? [region.y, region.y + region.height] : [region.x, region.x + region.width];
        const edge = { top: region.y, bottom: region.y + region.height, left: region.x, right: region.x + region.width }[side];
        lines.push(extensions(from, to, edge, lineAt, !along), dimension(from, to, lineAt, !along, pen.tick));
        leader(lineAt, (from + to) / 2);
      }
    });
  }

  /** What a label points at, in the drawing */
  function pointOf(item: Item): { x: number; y: number } {
    const { mark } = item;
    if (mark.measure === 'radius') {
      const part = onPaper(item.part, at);
      return { x: mark.corner?.endsWith('right') ? part.x + part.width : part.x, y: mark.corner?.startsWith('bottom') ? part.y + part.height : part.y };
    }
    const region = onPaper(item.region, at);
    return { x: region.x + region.width * (hasLine(item) ? 0.5 : mark.along ?? 0.5), y: region.y + region.height / 2 };
  }

  const outlines = outlined.map(({ box, corner }): Shape => ({ look: 'edge', d: boxOutline(onPaper(box, at), drawn(corner)) }));
  return { at, squares, font: pen.font, sizes: items, shapes: [...zones, ...corners, ...outlines, ...lines], labels };
}

/** A size of text has no ends to measure between: a leader points at the text */
const hasLine = ({ mark }: Reading) => mark.measure !== 'font-size' && mark.measure !== 'radius';
/** Where a size starts and ends along its dimension line */
const span = ({ region, across }: Reading): [number, number] => (across ? [region.x, region.x + region.width] : [region.y, region.y + region.height]);
