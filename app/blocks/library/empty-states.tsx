import type { ReactNode } from "react";
import { Button, Card, Chip, Col, Container, Grid2, Link, Row, Section, Text, Title } from "@vaneui/ui";

// One accent hue: the library's accent fill, or your --seed-accent.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
const SURFACE = "var(--color-bg-raised, var(--color-bg-primary))";
const tint = (pct: number) => `color-mix(in oklab, ${ACCENT} ${pct}%, transparent)`;
const ink = (pct: number) => `color-mix(in oklab, currentColor ${pct}%, transparent)`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
const PlusIcon = () => <Svg size={14}><path d="M12 5v14M5 12h14" /></Svg>;
const CloseIcon = () => <Svg size={12}><path d="M6 6l12 12M18 6 6 18" /></Svg>;

/* Spot illustrations: drawn from the accent and the text colour, so they follow the theme and dark mode */
function ReportsArt() {
  return (
    <svg width="168" height="112" viewBox="0 0 168 112" aria-hidden="true">
      <rect x="30" y="10" width="108" height="76" rx="10" style={{ fill: SURFACE, stroke: ink(14) }} transform="rotate(-6 84 48)" />
      <rect x="22" y="20" width="124" height="84" rx="10" style={{ fill: SURFACE, stroke: ink(18) }} />
      <rect x="34" y="32" width="40" height="6" rx="3" style={{ fill: ink(20) }} />
      {[24, 38, 30, 52, 46, 62].map((h, i) => <rect key={i} x={36 + i * 16} y={92 - h} width="10" height={h} rx="3" style={{ fill: tint(i === 5 ? 100 : 30) }} />)}
    </svg>
  );
}
function SearchArt() {
  return (
    <svg width="168" height="112" viewBox="0 0 168 112" aria-hidden="true">
      <rect x="18" y="14" width="120" height="84" rx="10" style={{ fill: SURFACE, stroke: ink(18) }} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx="34" cy={32 + i * 18} r="5" style={{ fill: ink(12) }} />
          <rect x="46" y={29 + i * 18} width={[60, 44, 52, 36][i]} height="6" rx="3" style={{ fill: ink(12) }} />
        </g>
      ))}
      <circle cx="118" cy="66" r="22" strokeWidth="6" fill="none" style={{ stroke: ACCENT, fill: SURFACE }} />
      <path d="M134 82 L150 98" strokeWidth="8" strokeLinecap="round" style={{ stroke: ACCENT }} />
      <path d="M110 58 L126 74 M126 58 L110 74" strokeWidth="3" strokeLinecap="round" style={{ stroke: tint(60) }} />
    </svg>
  );
}
function ConnectArt() {
  return (
    <svg width="168" height="112" viewBox="0 0 168 112" aria-hidden="true">
      <rect x="10" y="30" width="56" height="52" rx="12" style={{ fill: SURFACE, stroke: ink(18) }} />
      <path d="M26 64 L34 54 L41 59 L50 46" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: ACCENT }} />
      <rect x="102" y="30" width="56" height="52" rx="12" style={{ fill: SURFACE, stroke: ink(18) }} />
      <rect x="116" y="44" width="28" height="18" rx="3" style={{ fill: ink(14) }} />
      <rect x="116" y="66" width="18" height="4" rx="2" style={{ fill: ink(14) }} />
      <path d="M66 56 H78 M90 56 H102" strokeWidth="3" strokeDasharray="2 5" strokeLinecap="round" style={{ stroke: ink(35) }} />
      <circle cx="84" cy="56" r="10" style={{ fill: tint(16) }} />
      <path d="M80 56 H88 M84 52 V60" strokeWidth="2.5" strokeLinecap="round" style={{ stroke: ACCENT }} />
    </svg>
  );
}
function DoneArt() {
  return (
    <svg width="168" height="112" viewBox="0 0 168 112" aria-hidden="true">
      <circle cx="84" cy="56" r="40" style={{ fill: tint(10) }} />
      <circle cx="84" cy="56" r="26" style={{ fill: tint(22) }} />
      <path d="M72 56 L80 64 L97 46" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: ACCENT }} />
      {[[30, 26], [138, 30], [24, 84], [146, 80], [56, 14], [116, 98]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 3 : 4} style={{ fill: tint(40) }} />)}
    </svg>
  );
}

/** One empty state: a picture, what is missing, why, and what to do next */
function EmptyState({ art, title, text, children }: { art: ReactNode; title: string; text: string; children: ReactNode }) {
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

export function EmptyStates() {
  return (
    <Section>
      <Container itemsStretch>
        <Grid2>
          <EmptyState art={<ReportsArt />} title="No reports yet"
                      text="A report keeps a view of your numbers, sends it on a schedule and shows up on the home page.">
            <Row sm flexWrap justifyCenter>
              <Button href="/reports/new" filled><PlusIcon /> New report</Button>
              <Button href="/reports/templates">Start from a template</Button>
            </Row>
          </EmptyState>

          <EmptyState art={<SearchArt />} title="No customers match"
                      text="Nobody on the Enterprise plan is based in Japan yet. Remove a filter to see more.">
            <Row xs flexWrap justifyCenter>
              <Chip tag="button" type="button" cursorPointer focusVisible aria-label="Remove the filter Plan: Enterprise">Plan: Enterprise <CloseIcon /></Chip>
              <Chip tag="button" type="button" cursorPointer focusVisible aria-label="Remove the filter Country: Japan">Country: Japan <CloseIcon /></Chip>
            </Row>
            <Button type="button" ghost>Clear all filters</Button>
          </EmptyState>

          <EmptyState art={<ConnectArt />} title="Connect your billing to start"
                      text="Fieldnote reads subscriptions, invoices and refunds, and never writes to your billing account.">
            <Col sm wFull className="max-w-64">
              <Button href="/integrations/stripe" filled wFull>Connect Stripe</Button>
              <Row sm>
                <Button href="/integrations/chargebee" flex1>Chargebee</Button>
                <Button href="/integrations/paddle" flex1>Paddle</Button>
              </Row>
            </Col>
            <Text xs tertiary>Using something else? <Link href="/integrations/csv">Upload a CSV</Link></Text>
          </EmptyState>

          <EmptyState art={<DoneArt />} title="You're all caught up"
                      text="No new alerts since 9:00 this morning. We will tell you in Slack if MRR moves more than 5%.">
            <Button href="/settings/alerts">Change alert rules</Button>
          </EmptyState>
        </Grid2>
      </Container>
    </Section>
  );
}
