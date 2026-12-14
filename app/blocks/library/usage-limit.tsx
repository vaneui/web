import { Button, Card, Col, Progress, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { Svg } from "./_shared";

const GaugeIcon = () => <Svg size={20}><path d="M4 18a8 8 0 1 1 16 0" /><path d="m12 18 4-5" /></Svg>;

/** A plan limit about to run out: how much is used, when it runs out at this pace, and the upgrade */
export function UsageLimit({ used = 460200, limit = 500000, ...props }: { used?: number; limit?: number } & CardProps) {
  const pct = Math.round((used / limit) * 100);
  const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
  return (
    <Card lg warning {...props}>
      <Row itemsStart>
        <Col warning filled rounded itemsCenter justifyCenter noShrink className="size-10"><GaugeIcon /></Col>
        <Col xs>
          <Title tag="h2" primary>You have used {pct}% of your plan</Title>
          <Text sm primary>
            Growth tracks up to {usd(limit)} in monthly revenue. At this pace you pass it around Jan 9, and new invoices wait until you upgrade.
          </Text>
        </Col>
      </Row>
      <Col xs>
        <Row justifyBetween tabularNums>
          <Text sm primary fontMedium>{usd(used)}</Text>
          <Text sm primary>of {usd(limit)}</Text>
        </Row>
        <Progress sm warning value={pct} aria-label="Tracked revenue used" />
      </Col>
      <Row sm flexWrap>
        <Button href="/billing/plans?plan=scale" warning filled>Upgrade to Scale</Button>
        <Button href="/billing/usage" ghost primary>See usage</Button>
      </Row>
    </Card>
  );
}
