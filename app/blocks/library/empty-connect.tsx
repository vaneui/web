import { Button, Col, Link, Row, Text } from "@vaneui/ui";
import { ACCENT, EmptyState, ink, SURFACE, tint } from "./_shared";

/* A spot illustration drawn from the accent and the text colour, so it follows the theme and dark mode */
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

/** Nothing connected: one main integration, two others and a fallback */
export function EmptyConnect() {
  return (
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
  );
}
