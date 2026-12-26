// The lines of Fig. 01, the landing's card as a blueprint: its width, and from each named part a line to the
// props it has in CARD_CODE. The page lays them over the live card (Hero.tsx), the share image over a drawn
// one (ogHome.tsx).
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

/** The card is as wide as this many squares of the paper. The lines lie on squares too, where their part allows it */
const CARD_SQUARES = 24;

/** In the middle of a px, as the squares are: a thin line between two px would be blurred over both */
const sharp = (at: number) => Math.floor(at) + 0.5;

/** The lines over a card with these parts, in the order they are drawn. `tick` is half the length of the ticks on the width */
export function linesOf({ card, img, chip, more, adopt }: Parts, tick: number): Line[] {
  const square = card.width / CARD_SQUARES;
  const [end, bottom] = [card.x + card.width, card.y + card.height];
  const [left, right] = [card.x - 1.5 * square, end + 1.5 * square];
  const [from, to, over] = [sharp(card.x), sharp(end - 1), sharp(card.y - square)];

  /** A line from a point of a part to the label at `x`, along the row of the point or of `turn` */
  const lead = (name: keyof Parts, word: string, says: string, at: [x: number, y: number], x: number, turn = at[1]): Line => {
    const dot: Line['dot'] = [sharp(at[0]), sharp(at[1])];
    return { name, word, says, dot, d: `M${dot.join(' ')}V${sharp(turn)}H${x}`, x, y: sharp(turn), stands: x === left ? 'left' : 'right' };
  };
  const photo = lead('img', 'Img', 'sm sharp', [card.x + 1.25 * square, card.y + 2 * square], left);

  return [
    {
      name: 'width', word: 'Width', says: String(Math.round(card.width)), x: (from + to) / 2, y: over, stands: 'middle',
      d: dimension(from, to, over, true, tick).d, faint: extensions(from, to, card.y, over, true).d,
    },
    { ...photo, halo: `M${photo.dot?.join(' ')}H${img.x}` },
    lead('card', 'Card', 'sm row', [card.x, card.y + 6 * square], left),
    lead('chip', 'Chip', 'sm fontBold', [chip.x + chip.width, chip.y + chip.height / 2], right),
    lead('more', 'Button', 'secondary', [more.x + more.width, more.y + more.height / 2], right),
    lead('adopt', 'Button', 'filled', [adopt.x + adopt.width / 2, adopt.y + adopt.height], right, bottom + square),
  ];
}
