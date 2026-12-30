// Pure numbers, no DOM: scripts/audit-site.mjs checks what the drawings show in a page.

import test from 'node:test';
import assert from 'node:assert/strict';
import { boxOutline, cameraBetween, cornerCurve, paintedRadius, squareFor, type Box, type Camera, type Corner } from '../geometry';

type Point = [number, number];

// As Chromium computes them: the radius in px and the corner's shape.
const squircle = (radius: number): Corner => ({ radius, shape: 'superellipse(2)' });
const round = (radius: number): Corner => ({ radius, shape: 'superellipse(1)' });
const PILL: Corner = round(3.35544e7); // border-radius: calc(infinity * 1px)

const BUTTON: Box = { x: 0, y: 0, width: 100, height: 32 };
const CARD: Box = { x: 10, y: 20, width: 320, height: 200 };

const near = (actual: number, expected: number, tolerance: number, what: string) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: ${actual} instead of ${expected}`);

/* ---------- the painted radius ---------- */

test('a corner has the radius the browser computes, whatever its shape: 28.8 for a Card, not 12', () => {
  assert.equal(paintedRadius(squircle(28.8), CARD), 28.8);
  assert.equal(paintedRadius(squircle(19.2), { width: 240, height: 74 }), 19.2); // an Alert
  assert.equal(paintedRadius(round(12), CARD), 12);
  // a browser without corner-shape computes nothing for it
  assert.equal(paintedRadius({ radius: 12, shape: '' }, CARD), 12);
  assert.equal(paintedRadius(round(0), CARD), 0);
});

test('it is painted at most half the shorter side of its box', () => {
  assert.equal(paintedRadius(squircle(19.2), BUTTON), 16);
  assert.equal(paintedRadius(squircle(9.6), { width: 16, height: 16 }), 8); // a Checkbox
  assert.equal(paintedRadius(PILL, BUTTON), 16);
  assert.equal(paintedRadius(PILL, { width: 20, height: 48 }), 10);
  for (const corner of [squircle(19.2), round(8), PILL]) assert.equal(paintedRadius(corner, { width: 0, height: 20 }), 0);
});

/* ---------- the outline ---------- */

/** The vertices of a polyline of absolute M, L, H and V commands: a closed outline, or an open curve */
function vertices(d: string, closed = true): Point[] {
  assert.doesNotMatch(d, /NaN|Infinity|undefined/);
  assert.match(d.trim(), closed ? /^M.*Z$/is : /^M[^MZ]*$/is, `the path starts with M and is ${closed ? 'closed with Z' : 'one open line'}`);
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

test('a squircle is drawn as a superellipse of exponent 4 at its own radius', () => {
  checkOutline(CARD, squircle(28.8), { reach: 28.8, exponent: 4 });
  checkOutline(CARD, { radius: 28.8, shape: 'squircle' }, { reach: 28.8, exponent: 4 });
});

test('a round corner is drawn as a circle at its own radius', () => {
  checkOutline(CARD, round(12), { reach: 12, exponent: 2 });
  checkOutline(CARD, { ...round(12), shape: '' }, { reach: 12, exponent: 2 });
});

test('a corner reaches at most half the shorter side of its box', () => {
  checkOutline(BUTTON, squircle(19.2), { reach: 16, exponent: 4 }); // a Button sm
  checkOutline(BUTTON, PILL, { reach: 16, exponent: 2 });
  checkOutline({ x: 5, y: 5, width: 20, height: 48 }, PILL, { reach: 10, exponent: 2 });
});

test('a sharp box is its four corners', () => {
  const points = vertices(boxOutline(CARD, round(0)));
  for (const corner of [[10, 20], [330, 20], [330, 220], [10, 220]] as Point[]) assert.ok(distance(corner, points) < 1e-3, `no corner at ${corner}`);
  for (const p of points) assert.ok(Math.min(...[[10, 20], [330, 20], [330, 220], [10, 220]].map(([x, y]) => Math.hypot(p[0] - x, p[1] - y))) < 1e-3, `${p} is no corner`);
});

test('a box of zero size draws no NaN and no Infinity', () => {
  for (const box of [{ x: 3, y: 4, width: 0, height: 0 }, { x: 3, y: 4, width: 40, height: 0 }]) {
    for (const corner of [squircle(19.2), round(8), PILL, round(0)]) {
      for (const [x, y] of vertices(boxOutline(box, corner))) assert.ok(Number.isFinite(x) && Number.isFinite(y));
    }
  }
});

/* ---------- the curve of one corner ---------- */

test('the curve of a corner runs along the outline from where one edge stops being straight to where the next one starts', () => {
  for (const [corner, box, reach, exponent] of [[squircle(28.8), CARD, 28.8, 4], [squircle(19.2), BUTTON, 16, 4], [round(12), CARD, 12, 2]] as const) {
    for (const right of [false, true]) for (const low of [false, true]) {
      const what = `${corner.shape} at the ${low ? 'lower' : 'upper'} ${right ? 'right' : 'left'}`;
      // From the box's two edges at this corner, into the box
      const points = vertices(cornerCurve(box, corner, right, low), false)
        .map(([x, y]): Point => [right ? box.x + box.width - x : x - box.x, low ? box.y + box.height - y : y - box.y]);
      const ends = [points[0], points.at(-1)!].toSorted((a, b) => b[0] - a[0]);
      ends.forEach(([x, y], i) => near(Math.hypot(x - [reach, 0][i], y - [0, reach][i]), 0, 0.01, `an end of the ${what}`));
      const across = ([x, y]: Point) => (Math.abs(1 - x / reach) ** exponent + Math.abs(1 - y / reach) ** exponent) ** (1 / exponent);
      points.forEach((point, i) => {
        near(across(point), 1, 0.005, `the ${what}, at ${point}`);
        const next = points[i + 1];
        if (next) near(across([(point[0] + next[0]) / 2, (point[1] + next[1]) / 2]), 1, 0.005, `the ${what}, after ${point}`);
      });
    }
  }
});

test('the curve of a corner without a size stays at the corner, with no NaN', () => {
  for (const [box, corner] of [[{ x: 3, y: 4, width: 0, height: 0 }, squircle(19.2)], [{ x: 3, y: 4, width: 20, height: 20 }, round(0)]] as const) {
    for (const [x, y] of vertices(cornerCurve(box, corner, false, false), false)) near(Math.hypot(x - 3, y - 4), 0, 0.01, `${x} ${y}`);
  }
});

/* ---------- the squares of the paper ---------- */

// `size` is one square in px of the component, `drawn` the same on the screen, always a whole number.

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
