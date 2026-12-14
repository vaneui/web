import { Badge, Button, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ACCENT, Svg, tint } from "./_shared";

const Check = () => <Svg><path d="m5 12 5 5 9-10" /></Svg>;
const LockIcon = () => <Svg size={12}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Svg>;

// A picture of the forecast: the measured line, then a dashed likely line inside a band that widens
function ForecastPreview() {
  return (
    <svg viewBox="0 0 320 120" width="100%" height="120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M160 62 L320 14 L320 50 L160 66 Z" style={{ fill: tint(14) }} />
      <path d="M0 100 L40 92 L80 84 L120 74 L160 64" fill="none" style={{ stroke: ACCENT }} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <path d="M160 64 L320 32" fill="none" style={{ stroke: ACCENT }} strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d="M160 8 V116" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const gets = ["The next four quarters with a likely range", "Each range explained by renewals, pipeline and churn", "A board slide you can share as a link"];

/** A feature the current plan does not include: a preview of it, what it does, and the upgrade */
export function FeatureUpsell(props: CardProps) {
  return (
    <Card lg {...props}>
      <Col sm secondary rounded padding relative overflowHidden>
        <ForecastPreview />
        <Row xs justifyBetween>
          <Text xs secondary>Dec</Text>
          <Text xs secondary>Jun 2027</Text>
        </Row>
        <Badge accent filled absolute className="top-3 right-3"><LockIcon /> Growth</Badge>
      </Col>
      <Col xs>
        <Title tag="h2">See where revenue goes next</Title>
        <Text sm secondary>Forecasts come with the Growth plan, $124 a month. Your history is already in Fieldnote, so the first forecast is ready as soon as you upgrade.</Text>
      </Col>
      <Col sm>
        {gets.map((g) => (
          <Row key={g} xs itemsStart>
            <Text tag="span" accent inheritSize><Check /></Text>
            <Text sm>{g}</Text>
          </Row>
        ))}
      </Col>
      <Row sm flexWrap>
        <Button href="/billing/plans?plan=growth" filled accent>Upgrade to Growth</Button>
        <Button href="/pricing" ghost secondary>Compare plans</Button>
      </Row>
    </Card>
  );
}
