import { Badge, Button, Card, Col, Row, Text, type CardProps } from "@vaneui/ui";
import { ACCENT, Logo, Svg } from "./_shared";

const DownIcon = () => <Svg size={12}><path d="m3 7 6 6 4-4 8 8M21 11v6h-6" /></Svg>;

/** The last two weeks of MRR, in thousands, ending in the drop the alert reports */
const DAYS = [101.2, 101.8, 102.4, 102.1, 103.0, 103.6, 103.9, 104.2, 104.0, 104.6, 104.9, 104.6, 98.1];
function Spark() {
  const W = 240, H = 48, min = 96, max = 106;
  const pts = DAYS.map((v, i) => `${(i * W) / (DAYS.length - 1)},${H - ((v - min) / (max - min)) * H}`);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-12" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts.join(" ")} fill="none" style={{ stroke: ACCENT }} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** What a revenue alert looks like in a Slack channel: the message, a mini chart and two actions */
export function SlackAlert({ channel = "revenue-alerts", drop = "5", ...props }: { channel?: string; drop?: string } & CardProps) {
  return (
    <Card tag="aside" aria-label="Alert preview" {...props}>
      <Text xs secondary>Preview in #{channel || "channel"}</Text>
      <Row itemsStart sm>
        <Logo size={36} />
        <Col xs flex1 minW0>
          <Row xs flexWrap>
            <Text sm fontSemibold>Fieldnote</Text>
            <Badge xs>App</Badge>
            <Text xs tertiary>9:41 AM</Text>
          </Row>
          <Text sm>
            <Text tag="span" sm fontSemibold>MRR dropped 6.2% today</Text>, past your {drop || 0}% limit.
            Three accounts cancelled: Brightwave, Tidewell and Quarry Supply.
          </Text>
          <Card sm noGap>
            <Row justifyBetween>
              <Text sm fontSemibold tabularNums>$98,120</Text>
              <Badge danger><DownIcon /> $6,480</Badge>
            </Row>
            <Spark />
          </Card>
          <Row xs flexWrap>
            <Button xs href="/revenue">Open in Fieldnote</Button>
            <Button xs ghost secondary>Mute for a day</Button>
          </Row>
        </Col>
      </Row>
    </Card>
  );
}
