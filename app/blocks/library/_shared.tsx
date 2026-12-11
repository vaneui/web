// Helpers the blocks share. Not a block: a block's copy (lib/blocks/flatten.ts) takes in only the
// declarations it uses, so every copied file stays one self-contained file.
import type { ReactNode } from "react";
import { Card, Col, Row, Text, Title } from "@vaneui/ui";
import { plans } from "./_data";

// One accent hue for every chart; the rest takes the text color, so it follows light and dark.
export const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
export const tint = (pct: number) => `color-mix(in oklab, ${ACCENT} ${pct}%, transparent)`;
// The surface a card paints, and the text color at a lower strength, for drawings on a card
export const SURFACE = "var(--color-bg-raised, var(--color-bg-primary))";
export const ink = (pct: number) => `color-mix(in oklab, currentColor ${pct}%, transparent)`;
// Illustrated avatars (CC0). Without the files, Avatar shows the initials.
export const face = (file: string) => `/images/avatars/${file}.svg`;

export function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const UpIcon = () => <Svg size={12}><path d="m3 17 6-6 4 4 8-8M15 7h6v6" /></Svg>;
export const DownIcon = () => <Svg size={12}><path d="m3 7 6 6 4-4 8 8M15 17h6v-6" /></Svg>;
export const MoreIcon = () => <Svg size={14}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></Svg>;
export const PlusIcon = () => <Svg size={14}><path d="M12 5v14M5 12h14" /></Svg>;
export const CloseIcon = () => <Svg size={12}><path d="M6 6l12 12M18 6 6 18" /></Svg>;

/** A filled area under a line, scaled to the card's width */
export function TrendArea({ data }: { data: number[] }) {
  const w = 240, h = 56, max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => `${(i * w) / (data.length - 1)},${4 + (h - 8) * (1 - (v - min) / (max - min || 1))}`);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="w-full h-14" aria-hidden="true">
      <path d={`M${pts.join(" L")} L${w},${h} L0,${h} Z`} style={{ fill: tint(14) }} />
      <path d={`M${pts.join(" L")}`} fill="none" style={{ stroke: ACCENT }} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

/** A bar per day, the last one in the full accent */
export function DayBars({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(...data);
  return (
    <Row xs itemsEnd className="h-16">
      {data.map((v, i) => (
        <Col key={i} xs noGap flex1 itemsCenter>
          <svg width="100%" height={Math.round((v / max) * 44)} aria-hidden="true">
            <rect width="100%" height="100%" rx="2" style={{ fill: i === data.length - 1 ? ACCENT : tint(28) }} />
          </svg>
          <Text xs tertiary>{labels[i]}</Text>
        </Col>
      ))}
    </Row>
  );
}

/** A ring filled to `value` percent */
export function RingGauge({ value }: { value: number }) {
  const r = 34, c = 2 * Math.PI * r, shown = Math.min(value, 100) / 100;
  return (
    <svg width="88" height="88" viewBox="0 0 88 88" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="44" cy="44" r={r} fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="9" />
      <circle cx="44" cy="44" r={r} fill="none" style={{ stroke: ACCENT }} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${c * shown} ${c}`} transform="rotate(-90 44 44)" />
    </svg>
  );
}

/** Revenue by plan as one bar split into segments, with a small gap between them */
export function PlanSplit() {
  const starts = plans.map((_, i) => plans.slice(0, i).reduce((sum, p) => sum + p.share, 0));
  return (
    <Row pill overflowHidden role="img" aria-label={plans.map((p) => `${p.name} ${p.share}%`).join(", ")}>
      <svg width="100%" height="10" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
        {plans.map((p, i) => (
          <rect key={p.name} x={starts[i]} width={i < plans.length - 1 ? p.share - 1 : p.share} height="10" style={{ fill: tint(p.tone) }} />
        ))}
      </svg>
    </Row>
  );
}

/** One empty state: a picture, what is missing, why, and what to do next */
export function EmptyState({ art, title, text, children }: { art: ReactNode; title: string; text: string; children: ReactNode }) {
  return (
    <Card tag="section" lg itemsCenter justifyCenter paddingY className="min-h-96">
      <Col itemsCenter lg className="max-w-sm">
        {art}
        <Col xs itemsCenter>
          <Title tag="h2" lg textCenter>{title}</Title>
          <Text sm secondary textCenter>{text}</Text>
        </Col>
        {children}
      </Col>
    </Card>
  );
}
