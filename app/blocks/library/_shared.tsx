// Helpers the blocks share. Not a block: a block's copy (lib/blocks/flatten.ts) takes in only the
// declarations it uses, so every copied file stays one self-contained file.
import type { ReactNode } from "react";
import { Card, Col, Text, Title } from "@vaneui/ui";

// One accent hue for every drawing; the rest takes the text color, so it follows light and dark.
export const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
export const tint = (pct: number) => `color-mix(in oklab, ${ACCENT} ${pct}%, transparent)`;
// The surface a card paints, and the text color at a lower strength, for drawings on a card
export const SURFACE = "var(--color-bg-raised, var(--color-bg-primary))";
export const ink = (pct: number) => `color-mix(in oklab, currentColor ${pct}%, transparent)`;
// Sample faces, free to use (CC0) and served by vaneui.com: replace them with your users' photos
export const face = (name: string) => `/images/avatars/${name.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").replace(" ", "-")}.svg`;

/** The Fieldnote mark: a rounded square in the accent with a white trend line */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect width="28" height="28" rx="7" style={{ fill: ACCENT }} />
      <path d="M8 18.5 L12 13.5 L15.5 16.5 L20 9.5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** One empty state: a picture, what is missing, why, and what to do next */
export function EmptyState({ art, title, text, children }: { art: ReactNode; title: string; text: string; children: ReactNode }) {
  return (
    <Card tag="section" lg itemsCenter justifyCenter className="min-h-96">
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
