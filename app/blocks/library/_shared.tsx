// Helpers the blocks share. Not a block: a block's copy (lib/blocks/flatten.ts) takes in only the
// declarations it uses, so every copied file stays one self-contained file.
import type { ReactNode } from "react";
import { Card, Col, Row, Text, Title } from "@vaneui/ui";
import { plans } from "./_data";

// One accent hue for every drawing; the rest takes the text color, so it follows light and dark.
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
export const SearchIcon = () => <Svg size={14}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg>;
export const MailIcon = () => <Svg><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></Svg>;
export const CloseIcon = () => <Svg size={12}><path d="M6 6l12 12M18 6 6 18" /></Svg>;
export const TicketIcon = () => <Svg size={14}><path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 0 0-4V4H3zM13 4v16" /></Svg>;

/** The Fieldnote mark: a rounded square in the accent with a white trend line */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect width="28" height="28" rx="7" style={{ fill: ACCENT }} />
      <path d="M8 18.5 L12 13.5 L15.5 16.5 L20 9.5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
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
