// Pure numbers, no DOM.

export interface Box { x: number; y: number; width: number; height: number }

/** A corner as the browser computes it: `border-top-left-radius` in px and `corner-top-left-shape` */
export interface Corner { radius: number; shape: string }

/** What the drawing looks at: a point of the component, in its own pixels, and the enlargement */
export interface Camera { x: number; y: number; scale: number }

export const isSquircle = (shape: string) => shape === 'squircle' || shape === 'superellipse(2)';

/** The radius a corner is painted with: from the corner of the box to where its edge is straight */
export const paintedRadius = ({ radius }: Corner, { width, height }: Pick<Box, 'width' | 'height'>) =>
  Math.max(0, Math.min(radius, width / 2, height / 2));

/** Points on each corner: enough that no flat side shows when the corner is enlarged 16 times */
const CORNER_STEPS = 32;

/** One corner of a box on its curve |x|^p + |y|^p = 1, from the edge at its side to the one above or below */
function cornerPoints(box: Box, corner: Corner, right: boolean, low: boolean): string[] {
  const reach = paintedRadius(corner, box);
  const bend = 2 / (isSquircle(corner.shape) ? 4 : 2);
  const [cx, cy] = [right ? box.x + box.width - reach : box.x + reach, low ? box.y + box.height - reach : box.y + reach];
  return Array.from({ length: CORNER_STEPS + 1 }, (_, step) => {
    const angle = (step / CORNER_STEPS) * (Math.PI / 2);
    // The ends are exact, so the straight edges stay straight
    const u = step === CORNER_STEPS ? 0 : Math.cos(angle) ** bend;
    const v = step === 0 ? 0 : Math.sin(angle) ** bend;
    return `${round(cx + (right ? reach : -reach) * u)} ${round(cy + (low ? reach : -reach) * v)}`;
  });
}

/** The curve of one corner alone, as an open path */
export const cornerCurve = (box: Box, corner: Corner, right: boolean, low: boolean) => `M${cornerPoints(box, corner, right, low).join('L')}`;

/** The outline of a box as one closed path, clockwise from its lower right corner */
export function boxOutline(box: Box, corner: Corner): string {
  const points = [
    cornerPoints(box, corner, true, true),
    cornerPoints(box, corner, false, true).reverse(),
    cornerPoints(box, corner, false, false),
    cornerPoints(box, corner, true, false).reverse(),
  ];
  return `M${points.flat().join('L')}Z`;
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/** The library's sizes come in steps of this many px, and so do the squares */
const STEP = 4;
/** A square on the screen is at least this large in px, and one that divides the height at most this */
const LEAST = 14;
const MOST = 32;
/** How far a measured height may be from a whole number of squares, in px */
const MEASURED = 0.05;

/** `size` is a square in px of the component, `drawn` the same on the screen, in whole px so lines have one weight. */
export function squareFor(height: number, scale: number): { size: number; drawn: number; scale: number } {
  // A screen can be too narrow for any drawing, but no square is endless
  const room = Math.max(scale, 0.1);
  const least = Math.ceil(LEAST / room / STEP - 1e-9) * STEP;
  let size = least;
  while (size * room <= MOST && Math.abs(height - Math.round(height / size) * size) > MEASURED) size += STEP;
  if (size * room > MOST) size = least;
  const drawn = Math.floor(size * room + 1e-9);
  return { size, drawn, scale: drawn / size };
}

/** The point it looks at moves with the zoom, so the target glides in instead of swinging past the middle. */
export function cameraBetween(from: Camera, to: Camera, progress: number): Camera {
  if (progress <= 0) return { ...from };
  if (progress >= 1) return { ...to };
  // How much of the way the target has come: the share of 1 / scale that is behind
  const zoom = from.scale > 0 && to.scale > 0 ? Math.log(to.scale / from.scale) : 0;
  const way = zoom ? Math.expm1(-progress * zoom) / Math.expm1(-zoom) : progress;
  return {
    x: from.x + (to.x - from.x) * way,
    y: from.y + (to.y - from.y) * way,
    scale: zoom ? from.scale * Math.exp(progress * zoom) : from.scale + (to.scale - from.scale) * progress,
  };
}
