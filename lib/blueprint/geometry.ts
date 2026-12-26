// The geometry of the blueprint drawings (app/blueprint): what a drawn corner stands for, the outline
// of a box with its real corner curve, the squares of the paper, and the camera's way between two stops.
// Pure numbers, no DOM.

export interface Box { x: number; y: number; width: number; height: number }

/** A corner as the browser computes it: `border-top-left-radius` in px, `corner-top-left-shape`, `--squircle-scale` */
export interface Corner { radius: number; shape: string; squircleScale: number }

/** What the drawing looks at: a point of the component, in its own pixels, and the enlargement */
export interface Camera { x: number; y: number; scale: number }

export const isSquircle = (shape: string) => shape === 'squircle' || shape === 'superellipse(2)';
const half = (box: Pick<Box, 'width' | 'height'>) => Math.max(0, Math.min(box.width, box.height) / 2);

/** The radius a corner is called by: a squircle is drawn at `--squircle-scale` times it, a round corner at it */
export function plainRadius({ radius, shape, squircleScale }: Corner, box: Pick<Box, 'width' | 'height'>): number {
  const plain = isSquircle(shape) && squircleScale > 0 ? radius / squircleScale : radius;
  return Math.min(Math.max(0, plain), half(box));
}

/** Points on each corner: enough that no flat side shows when the corner is enlarged 16 times */
const CORNER_STEPS = 32;

/** The outline of a box as one closed path, each corner on its own curve |x|^p + |y|^p = 1 */
export function boxOutline(box: Box, corner: Corner): string {
  const { x, y, width, height } = box;
  const reach = Math.min(Math.max(0, corner.radius), half(box));
  const bend = 2 / (isSquircle(corner.shape) ? 4 : 2);
  // The centers of the four corners, clockwise from the lower right, where the angle starts at 0
  const centers = [
    [x + width - reach, y + height - reach, 1, 1],
    [x + reach, y + height - reach, -1, 1],
    [x + reach, y + reach, -1, -1],
    [x + width - reach, y + reach, 1, -1],
  ];
  const points = centers.flatMap(([cx, cy, sx, sy], quarter) => Array.from({ length: CORNER_STEPS + 1 }, (_, i) => {
    const step = quarter % 2 ? CORNER_STEPS - i : i;
    const angle = (step / CORNER_STEPS) * (Math.PI / 2);
    // The ends are exact, so the straight edges stay straight
    const u = step === CORNER_STEPS ? 0 : Math.cos(angle) ** bend;
    const v = step === 0 ? 0 : Math.sin(angle) ** bend;
    return `${round(cx + sx * reach * u)} ${round(cy + sy * reach * v)}`;
  }));
  return `M${points.join('L')}Z`;
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/** The library's sizes come in steps of this many px, and so do the squares */
const STEP = 4;
/** A square on the screen is at least this large in px, and one that divides the height at most this */
const LEAST = 14;
const MOST = 32;
/** How far a measured height may be from a whole number of squares, in px */
const MEASURED = 0.05;

/**
 * The squares of the paper under a box this high that has room for this enlargement. `size` is one of them
 * in px of the component: the smallest that is large enough and divides the height, or only large enough
 * where none does. `drawn` is the same on the screen, in whole px so that all lines have one weight, and
 * `scale` the enlargement that gives it.
 */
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

/**
 * The camera on its way from one stop to the next, `progress` already eased. The zoom changes by the
 * same ratio in every equal step, and the point it looks at moves with the zoom, so the target glides
 * straight in instead of swinging past the middle.
 */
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
