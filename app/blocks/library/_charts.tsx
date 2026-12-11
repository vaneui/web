// Chart helpers the chart cards share. Not a block: a block's copy (lib/blocks/flatten.ts) takes in
// only the declarations it uses, so every copied card stays one self-contained file.
import type { ReactNode } from "react";
import { Col, Row, Text } from "@vaneui/ui";

// Status fills: the library's filled colours, or your --seed-success, --seed-warning and --seed-danger
export const SUCCESS = "var(--seed-success, var(--color-bg-filled-success))";
export const WARNING = "var(--seed-warning, var(--color-bg-filled-warning))";
export const DANGER = "var(--seed-danger, var(--color-bg-filled-danger))";
export const dangerTint = (pct: number) => `color-mix(in oklab, ${DANGER} ${pct}%, transparent)`;

/** Round steps for an axis from `min` to `max`: about `count` ticks at 1, 2, 2.5 or 5 times a power of ten */
export function niceTicks(min: number, max: number, count = 4) {
  const raw = (max - min) / Math.max(1, count - 1);
  const pow = 10 ** Math.floor(Math.log10(raw || 1));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = hi; v >= lo - step / 2; v -= step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

/** The x of slot `i` of `n` in the plot's 0 to 100 box: the middle of its column, so labels sit under it */
export const slotX = (i: number, n: number) => ((i + 0.5) * 100) / n;
/** The y of value `v` in the plot's 0 to 100 box, with `ticks` running from the top to the bottom */
export const plotY = (v: number, ticks: number[]) => ((ticks[0] - v) / (ticks[0] - ticks[ticks.length - 1] || 1)) * 100;

/**
 * A chart's frame: value labels down the start side, the plot, and one label under each slot. The plot is an SVG whose
 * 0 to 100 box stretches to the card (lines keep their width with vectorEffect), so the labels stay text at the page's
 * size on any card width. `ticks` runs from the top of the plot to the bottom, one grid line each; `plotY` maps a value
 * to the box.
 */
export function ChartFrame({ ticks, format, labels, label, height = 160, children }: {
  ticks: number[]; format: (v: number) => string; labels: string[]; label: string; height?: number; children: ReactNode;
}) {
  const bottom = ticks[ticks.length - 1];
  const y = (v: number) => plotY(v, ticks);
  return (
    <Row sm itemsStart>
      {/* The labels' box is one line taller than the plot and starts half a line higher, so each label is centred on its line */}
      <Col noGap justifyBetween noShrink aria-hidden="true" style={{ height: height + 16, marginTop: -8 }}>
        {ticks.map((t) => <Text key={t} xs tertiary textRight tabularNums className="leading-4">{format(t)}</Text>)}
      </Col>
      <Col xs flex1 minW0>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="block w-full overflow-visible" style={{ height }}
             role="img" aria-label={label}>
          {ticks.map((t) => (
            <line key={t} x1="0" x2="100" y1={y(t)} y2={y(t)} stroke="currentColor" strokeOpacity={t === 0 || t === bottom ? 0.2 : 0.08}
                  strokeDasharray={t === 0 || t === bottom ? undefined : "3 4"} vectorEffect="non-scaling-stroke" />
          ))}
          {children}
        </svg>
        <Row noGap aria-hidden="true">
          {labels.map((l, i) => (
            <Col key={i} noGap flex1 minW0 itemsCenter><Text xs tertiary whitespaceNowrap>{l}</Text></Col>
          ))}
        </Row>
      </Col>
    </Row>
  );
}

/** A legend entry: a small swatch (a dot, a dashed line or a square) and its name */
export function LegendItem({ color, shape = "dot", children }: { color: string; shape?: "dot" | "dash" | "square"; children: ReactNode }) {
  return (
    <Row xs>
      <svg width="14" height="10" aria-hidden="true" style={{ flexShrink: 0 }}>
        {shape === "dot" && <circle cx="5" cy="5" r="4" style={{ fill: color }} />}
        {shape === "square" && <rect x="1" y="1" width="8" height="8" rx="2" style={{ fill: color }} />}
        {shape === "dash" && <line x1="0" x2="14" y1="5" y2="5" style={{ stroke: color }} strokeWidth="2" strokeDasharray="3 3" />}
      </svg>
      <Text xs secondary>{children}</Text>
    </Row>
  );
}
