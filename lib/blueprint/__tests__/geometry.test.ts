// The geometry of the blueprint drawings (lib/blueprint/geometry.ts): the plain radius a drawn corner
// stands for, the outline of a box with its real corner curve, the squares of the paper, and the
// camera's way between two stops. Pure numbers, no DOM; what the drawings show in a page is checked by
// scripts/audit-site.mjs.
// Run with:
//   npx tsx --test lib/blueprint/__tests__/geometry.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { boxOutline, cameraBetween, plainRadius, squareFor, type Box, type Camera, type Corner } from '../geometry';

type Point = [number, number];

// The corners @vaneui/ui draws, as Chromium computes them: border-top-left-radius in px,
// corner-top-left-shape, and --squircle-scale (set on every component, whatever its shape)
const squircle = (plain: number): Corner => ({ radius: plain * 2.4, shape: 'superellipse(2)', squircleScale: 2.4 });
const round = (radius: number): Corner => ({ radius, shape: 'superellipse(1)', squircleScale: 2.4 });
const PILL: Corner = round(3.35544e7); // border-radius: calc(infinity * 1px)

const BUTTON: Box = { x: 0, y: 0, width: 100, height: 32 };
const CARD: Box = { x: 10, y: 20, width: 320, height: 200 };

const near = (actual: number, expected: number, tolerance: number, what: string) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: ${actual} instead of ${expected}`);

/* ---------- the plain radius ---------- */

test('a squircle stands for its radius divided by --squircle-scale: 8 for a Button sm, 12 for a Card', () => {
  near(plainRadius(squircle(8), BUTTON), 8, 1e-9, 'Button sm');
  near(plainRadius(squircle(12), CARD), 12, 1e-9, 'Card md');
  // another scale, set by an app or a later release
  near(plainRadius({ radius: 14.4, shape: 'superellipse(2)', squircleScale: 1.8 }, CARD), 8, 1e-9, 'a scale of 1.8');
  // the keyword, should a browser compute it as that
  near(plainRadius({ radius: 19.2, shape: 'squircle', squircleScale: 2.4 }, BUTTON), 8, 1e-9, 'the keyword');
});

test('a squircle whose drawn corner is taller than half the box still stands for its plain radius', () => {
  // a Checkbox: 16px tall, drawn at 9.6px, more than half of it
  near(plainRadius(squircle(4), { width: 16, height: 16 }), 4, 1e-9, 'Checkbox');
});

test('a round corner is drawn at its own radius, whatever --squircle-scale says', () => {
  near(plainRadius(round(8), BUTTON), 8, 1e-9, 'round');
  near(plainRadius({ ...round(8), shape: 'round' }, BUTTON), 8, 1e-9, 'the keyword');
  // a browser without corner-shape computes nothing for it, and draws the plain radius
  near(plainRadius({ ...round(8), shape: '' }, BUTTON), 8, 1e-9, 'no corner-shape');
});

test('a pill is half its shorter side, and a sharp corner is 0', () => {
  near(plainRadius(PILL, BUTTON), 16, 1e-9, 'a wide pill');
  near(plainRadius(PILL, { width: 20, height: 48 }), 10, 1e-9, 'a tall pill');
  assert.equal(plainRadius(round(0), BUTTON), 0);
  assert.equal(plainRadius({ radius: 0, shape: 'superellipse(2)', squircleScale: 2.4 }, BUTTON), 0);
});

test('a box or a scale of zero gives a radius, not NaN or Infinity', () => {
  for (const corner of [squircle(8), round(8), PILL, { radius: 0, shape: 'superellipse(2)', squircleScale: 0 }, { radius: 19.2, shape: 'superellipse(2)', squircleScale: 0 }]) {
    for (const box of [BUTTON, { width: 0, height: 0 }, { width: 0, height: 20 }]) {
      const r = plainRadius(corner, box);
      assert.ok(Number.isFinite(r) && r >= 0, `${JSON.stringify(corner)} in ${JSON.stringify(box)}: ${r}`);
    }
  }
});

/* ---------- the outline ---------- */

/** The vertices of an outline: a closed polyline of absolute M, L, H and V commands */
function vertices(d: string): Point[] {
  assert.doesNotMatch(d, /NaN|Infinity|undefined/);
  assert.match(d.trim(), /^M.*Z$/is, 'the path starts with M and is closed with Z');
  const points: Point[] = [];
  let at: Point = [0, 0];
  for (const [, command, rest] of d.matchAll(/([a-z])([^a-z]*)/gi)) {
    const n = (rest.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? []).map(Number);
    if (command === 'Z' || command === 'z') continue;
    assert.ok('MLHV'.includes(command), `the outline is a polyline of M, L, H, V and Z, not ${command}`);
    if (command === 'H') for (const x of n) points.push(at = [x, at[1]]);
    else if (command === 'V') for (const y of n) points.push(at = [at[0], y]);
    else for (let i = 0; i < n.length; i += 2) points.push(at = [n[i], n[i + 1]]);
  }
  return points;
}

/** How far a point is from the closed polyline */
function distance([px, py]: Point, points: Point[]): number {
  return Math.min(...points.map(([ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length];
    const length = (bx - ax) ** 2 + (by - ay) ** 2;
    const t = length ? Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / length)) : 0;
    return Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay));
  }));
}

/** Every rule an outline keeps: inside its box, through the middle of each edge, on the corner's curve */
function checkOutline(box: Box, corner: Corner, { reach, exponent }: { reach: number; exponent: number }) {
  const points = vertices(boxOutline(box, corner));
  const { x, y, width, height } = box;
  for (const [px, py] of points) {
    assert.ok(px >= x - 1e-3 && px <= x + width + 1e-3 && py >= y - 1e-3 && py <= y + height + 1e-3, `${px} ${py} is outside the box`);
  }
  for (const middle of [[x + width / 2, y], [x + width, y + height / 2], [x + width / 2, y + height], [x, y + height / 2]] as Point[]) {
    assert.ok(distance(middle, points) < 0.01, `the outline misses the middle of an edge, ${middle}`);
  }
  // Each corner on its own: u and v run from 0 where the curve starts to 1 at the box's edge
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const cx = sx < 0 ? x + reach : x + width - reach;
    const cy = sy < 0 ? y + reach : y + height - reach;
    const onCurve = (px: number, py: number) => {
      const u = (sx * (px - cx)) / reach;
      const v = (sy * (py - cy)) / reach;
      return u > 0.01 && v > 0.01 ? (u ** exponent + v ** exponent) ** (1 / exponent) : null;
    };
    const drawn = points.filter(([px, py]) => onCurve(px, py) !== null);
    assert.ok(drawn.length >= 8, `a corner of ${drawn.length} points is a polygon, not a curve`);
    for (const [px, py] of drawn) near(onCurve(px, py)!, 1, 0.005, `the point ${px} ${py} against |x|^${exponent} + |y|^${exponent} = 1`);
    // Enlarged 16 times, a flat side between two points must not show
    points.forEach(([ax, ay], i) => {
      const [bx, by] = points[(i + 1) % points.length];
      const middle = onCurve((ax + bx) / 2, (ay + by) / 2);
      if (middle !== null && onCurve(ax, ay) !== null && onCurve(bx, by) !== null) near(middle, 1, 0.005, `the side from ${ax} ${ay} to ${bx} ${by}`);
    });
  }
}

test('a squircle is drawn as a superellipse of exponent 4 at --squircle-scale times the plain radius', () => {
  checkOutline(CARD, squircle(12), { reach: 28.8, exponent: 4 });
  checkOutline(CARD, { radius: 28.8, shape: 'squircle', squircleScale: 2.4 }, { reach: 28.8, exponent: 4 });
});

test('a round corner is drawn as a circle at its own radius', () => {
  checkOutline(CARD, round(12), { reach: 12, exponent: 2 });
  checkOutline(CARD, { ...round(12), shape: '' }, { reach: 12, exponent: 2 });
});

test('a corner reaches at most half the shorter side of its box', () => {
  checkOutline(BUTTON, squircle(8), { reach: 16, exponent: 4 }); // a Button sm: 19.2px in 32px
  checkOutline(BUTTON, PILL, { reach: 16, exponent: 2 });
  checkOutline({ x: 5, y: 5, width: 20, height: 48 }, PILL, { reach: 10, exponent: 2 });
});

test('a sharp box is its four corners', () => {
  const points = vertices(boxOutline(CARD, round(0)));
  for (const corner of [[10, 20], [330, 20], [330, 220], [10, 220]] as Point[]) assert.ok(distance(corner, points) < 1e-3, `no corner at ${corner}`);
  for (const p of points) assert.ok(Math.min(...[[10, 20], [330, 20], [330, 220], [10, 220]].map(([x, y]) => Math.hypot(p[0] - x, p[1] - y))) < 1e-3, `${p} is no corner`);
});

test('a box of zero size, or a scale of zero, draws no NaN and no Infinity', () => {
  for (const box of [{ x: 3, y: 4, width: 0, height: 0 }, { x: 3, y: 4, width: 40, height: 0 }]) {
    for (const corner of [squircle(8), round(8), PILL, round(0)]) {
      for (const [x, y] of vertices(boxOutline(box, corner))) assert.ok(Number.isFinite(x) && Number.isFinite(y));
    }
  }
  for (const [x, y] of vertices(boxOutline(BUTTON, { radius: 19.2, shape: 'superellipse(2)', squircleScale: 0 }))) assert.ok(Number.isFinite(x) && Number.isFinite(y));
});

/* ---------- the squares of the paper ---------- */

// squareFor(height, scale): the squares for a component this high that has room for this enlargement.
// `size` is one square in px of the component, `drawn` the same on the screen, a whole number, and
// `scale` the enlargement that gives it, a little less than the one asked for

test('a square is the smallest multiple of 4px of the component that is large enough and divides its height', () => {
  for (const [what, height, scale, size, drawn] of [
    ['a Button', 32, 4.55, 4, 18],
    ['an Input', 32, 2.2, 8, 17],
    ['an Input on a phone', 32, 1.1, 16, 17],
    ['a Card', 180, 1.4, 12, 16],
    ['the card of the landing', 180, 1.852, 12, 22],
    ['an Icon', 20, 6, 4, 24],
    ['a box 8px do not divide', 36, 1.8, 12, 21],
    ['the same, as a browser measures it', 35.98, 1.8, 12, 21],
  ] as const) {
    const square = squareFor(height, scale);
    assert.deepEqual([square.size, square.drawn], [size, drawn], what);
    near(square.scale, drawn / size, 1e-9, what);
  }
});

test('for a height no square divides, or only one over 32px on the screen, it is the smallest that is large enough', () => {
  for (const [what, height, scale, size, drawn] of [
    ['a Code', 21.5, 6, 4, 24],
    ['an Alert', 74, 1.9, 8, 15],
    ['an Accordion', 151, 1.6, 12, 19],
    ['a title with 4px too small', 28, 3.4, 8, 27],
    ['the card of the landing on a phone', 164, 1.066, 16, 17],
    ['a box only 36px on the screen would divide', 36, 1, 16, 16],
  ] as const) {
    const square = squareFor(height, scale);
    assert.deepEqual([square.size, square.drawn], [size, drawn], what);
  }
});

test('a square is whole px on the screen, 14 to 32 of them, and takes less than one from the room', () => {
  for (let height = 6; height <= 200; height++) for (const scale of [0.85, 1, 1.25, 1.468, 1.9, 2.6, 3.5, 4.8, 5.8, 6]) {
    const square = squareFor(height, scale);
    const what = `${height}px at ${scale}: ${JSON.stringify(square)}`;
    assert.ok(square.size > 0 && square.size % 4 === 0, what);
    assert.ok(Number.isInteger(square.drawn) && square.drawn >= 14 && square.drawn <= 32, what);
    near(square.scale * square.size, square.drawn, 1e-9, what);
    assert.ok(square.scale <= scale + 1e-9 && (scale - square.scale) * square.size < 1, what);
  }
});

/* ---------- the camera ---------- */

// A camera looks at a point of the component (x, y, in the component's pixels) at a scale
const WHOLE: Camera = { x: 160, y: 100, scale: 2 };
const CORNER: Camera = { x: 17, y: 11, scale: 16 };
const TEXT: Camera = { x: 90, y: 90, scale: 7 };
const steps = Array.from({ length: 101 }, (_, i) => i / 100);
/** Where the stop shows on the screen, from the middle of the drawing, while the camera is on its way */
const onScreen = (stop: Camera, at: Camera): Point => [(stop.x - at.x) * at.scale, (stop.y - at.y) * at.scale];

test('the camera starts and ends exactly at the two stops, also when a frame comes late', () => {
  for (const [from, to] of [[WHOLE, CORNER], [CORNER, TEXT], [TEXT, WHOLE]]) {
    assert.deepEqual(cameraBetween(from, to, 0), from);
    assert.deepEqual(cameraBetween(from, to, 1), to);
    assert.deepEqual(cameraBetween(from, to, 1.2), to);
    assert.deepEqual(cameraBetween(from, to, -0.1), from);
  }
});

test('the zoom changes by the same ratio in every equal step', () => {
  for (const [from, to] of [[WHOLE, CORNER], [CORNER, WHOLE]]) {
    const ratio = (to.scale / from.scale) ** (1 / 100);
    for (let i = 1; i <= 100; i++) {
      const [a, b] = [cameraBetween(from, to, steps[i - 1]), cameraBetween(from, to, steps[i])];
      near(b.scale / a.scale, ratio, 1e-6, `step ${i}`);
    }
  }
});

test('the target glides straight in: it never swings past the middle or away from it', () => {
  for (const [from, to] of [[WHOLE, CORNER], [CORNER, TEXT], [TEXT, WHOLE], [CORNER, WHOLE], [WHOLE, { ...TEXT, scale: 2 }]]) {
    const way = steps.map((t) => onScreen(to, cameraBetween(from, to, t)));
    for (const axis of [0, 1]) {
      const side = Math.sign(way[0][axis]);
      way.forEach((point, i) => {
        assert.ok(point[axis] * side >= -1e-6, `it swings past the middle at step ${i}`);
        if (i) assert.ok(Math.abs(point[axis]) <= Math.abs(way[i - 1][axis]) + 1e-6, `it moves away from the middle at step ${i}`);
      });
    }
  }
});

test('two stops at the same zoom, or nearly the same, move in a straight even line', () => {
  for (const scale of [6, 6 + 1e-9, 6 + 1e-4]) {
    const to = { x: 200, y: 160, scale };
    const from = { x: 100, y: 100, scale: 6 };
    steps.forEach((t) => {
      const at = cameraBetween(from, to, t);
      near(at.x, 100 + 100 * t, 0.05, `x at ${t}`);
      near(at.y, 100 + 60 * t, 0.05, `y at ${t}`);
      near(at.scale, 6, 1e-3, `scale at ${t}`);
    });
  }
  assert.deepEqual(cameraBetween(TEXT, TEXT, 0.5), TEXT);
});

test('a zoom of zero gives no NaN and no Infinity on the way', () => {
  const nothing: Camera = { x: 0, y: 0, scale: 0 };
  for (const [from, to] of [[nothing, CORNER], [CORNER, nothing], [nothing, nothing]]) {
    for (const t of steps) {
      const { x, y, scale } = cameraBetween(from, to, t);
      assert.ok([x, y, scale].every(Number.isFinite), `${x} ${y} ${scale} at ${t}`);
    }
  }
});
