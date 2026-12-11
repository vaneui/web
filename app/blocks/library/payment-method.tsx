import { Button, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ACCENT } from "./_shared";

// A card picture drawn in SVG: the accent hue with the text color on top
function PaymentCard() {
  return (
    <svg viewBox="0 0 320 196" className="w-full h-auto" role="img" aria-label="Visa card ending in 4242, expires 09/28">
      <defs>
        <linearGradient id="billing-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: ACCENT }} />
          <stop offset="1" style={{ stopColor: `color-mix(in oklab, ${ACCENT} 55%, black)` }} />
        </linearGradient>
      </defs>
      <rect width="320" height="196" rx="16" fill="url(#billing-card)" />
      <circle cx="268" cy="-10" r="90" fill="white" fillOpacity="0.07" />
      <circle cx="300" cy="190" r="70" fill="white" fillOpacity="0.06" />
      <rect x="24" y="58" width="40" height="30" rx="6" fill="white" fillOpacity="0.85" />
      <path d="M24 73h40M44 58v30" stroke={ACCENT} strokeOpacity="0.5" />
      <text x="24" y="40" fill="white" fontSize="13" fontWeight="600">Fieldnote Inc.</text>
      <text x="24" y="130" fill="white" fontSize="18" letterSpacing="2.5" fontFamily="ui-monospace, monospace">•••• •••• •••• 4242</text>
      <text x="24" y="170" fill="white" fillOpacity="0.75" fontSize="11">ANA DIAZ</text>
      <text x="150" y="170" fill="white" fillOpacity="0.75" fontSize="11">09/28</text>
      <text x="296" y="172" fill="white" fontSize="20" fontWeight="800" fontStyle="italic" textAnchor="end">VISA</text>
    </svg>
  );
}

/** The card on file drawn in the accent, with billing details under it */
export function PaymentMethodCard(props: CardProps) {
  return (
    <Card lg {...props}>
      <Row justifyBetween>
        <Title tag="h2">Payment method</Title>
        <Button ghost secondary>Update</Button>
      </Row>
      <PaymentCard />
      <Col noGap divided>
        <Row justifyBetween sm paddingY>
          <Text sm secondary>Billing email</Text>
          <Text sm>ana@fieldnote.app</Text>
        </Row>
        <Row justifyBetween sm paddingY>
          <Text sm secondary>Company</Text>
          <Text sm>Fieldnote Inc.</Text>
        </Row>
        <Row justifyBetween sm paddingY>
          <Text sm secondary>VAT number</Text>
          <Text sm tabularNums>ES B12345678</Text>
        </Row>
      </Col>
    </Card>
  );
}
