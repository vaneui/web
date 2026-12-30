// From each named part a line to its props in CARD_CODE, for the live card (Hero.tsx) and the share image (ogHome.tsx).
import type { Box } from '../../lib/blueprint/geometry';
import { dimension, extensions, type Label } from '../blueprint/sheet';

export const PARTS = ['card', 'img', 'chip', 'more', 'adopt'] as const;
export type Parts = Record<(typeof PARTS)[number], Box>;

/** One line with its label: `word` is a component, and `says` the props that are named */
export interface Line extends Pick<Label, 'word' | 'x' | 'y' | 'stands'> {
  name: keyof Parts | 'width';
  says: string;
  d: string;
  /** Faint lines from the card out to the one that measures it */
  faint?: string;
  /** The part of the line that lies on the photo */
  halo?: string;
  /** Where it ends on its part */
  dot?: [x: number, y: number];
}

/** Lines and labels stand in steps of this part of the card's width, so they move out with a card in larger text */
const STEPS = 24;

/** In the middle of a px: a thin line between two px would be blurred over both */
const sharp = (at: number) => Math.floor(at) + 0.5;

/** In the order they are drawn. `tick` is half the length of the ticks on the width. */
export function linesOf({ card, img, chip, more, adopt }: Parts, tick: number): Line[] {
  const step = card.width / STEPS;
  const [end, bottom] = [card.x + card.width, card.y + card.height];
  const [left, right] = [card.x - 1.5 * step, end + 1.5 * step];
  const [from, to, over] = [sharp(card.x), sharp(end - 1), sharp(card.y - step)];

  /** A line from a point of a part to the label at `x`, along the row of the point or of `turn` */
  const lead = (name: keyof Parts, word: string, says: string, at: [x: number, y: number], x: number, turn = at[1]): Line => {
    const dot: Line['dot'] = [sharp(at[0]), sharp(at[1])];
    return { name, word, says, dot, d: `M${dot.join(' ')}V${sharp(turn)}H${x}`, x, y: sharp(turn), stands: x === left ? 'left' : 'right' };
  };
  const photo = lead('img', 'Img', 'sm sharp', [card.x + 1.25 * step, card.y + 2 * step], left);

  return [
    {
      name: 'width', word: 'Width', says: String(Math.round(card.width)), x: (from + to) / 2, y: over, stands: 'middle',
      d: dimension(from, to, over, true, tick).d, faint: extensions(from, to, card.y, over, true).d,
    },
    { ...photo, halo: `M${photo.dot?.join(' ')}H${img.x}` },
    lead('card', 'Card', 'sm row', [card.x, card.y + 6 * step], left),
    lead('chip', 'Chip', 'sm fontBold', [chip.x + chip.width, chip.y + chip.height / 2], right),
    lead('more', 'Button', 'secondary', [more.x + more.width, more.y + more.height / 2], right),
    lead('adopt', 'Button', 'filled', [adopt.x + adopt.width / 2, adopt.y + adopt.height], right, bottom + step),
  ];
}
