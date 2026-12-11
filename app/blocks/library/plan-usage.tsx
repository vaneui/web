import { Badge, Button, Card, Col, Progress, Row, Text, Title, type CardProps } from "@vaneui/ui";

const usage = [
  { label: "Tracked revenue", used: "$128,430", limit: "$250,000", value: 51 },
  { label: "Events this month", used: "72,140", limit: "100,000", value: 72, note: "At this pace you reach the limit around Dec 22." },
  { label: "Seats", used: "8", limit: "10", value: 80 },
];

/** The current plan with its price, a usage bar per limit (amber with a note when one runs out) and plan buttons */
export function PlanUsageCard(props: CardProps) {
  return (
    <Card lg {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Row sm>
            <Title tag="h2">Growth plan</Title>
            <Badge success dot>Active</Badge>
          </Row>
          <Text sm secondary>Billed monthly. Renews on Jan 4, 2027.</Text>
        </Col>
        <Row xs itemsBaseline tabularNums>
          <Title tag="p" xl>$149</Title>
          <Text sm secondary>per month</Text>
        </Row>
      </Row>
      <Col noGap divided>
        {usage.map((u) => (
          <Col key={u.label} sm paddingY>
            <Row justifyBetween tabularNums>
              <Text sm fontMedium>{u.label}</Text>
              <Text sm secondary><Text tag="span" inheritSize primary fontMedium>{u.used}</Text> of {u.limit}</Text>
            </Row>
            <Progress sm accent={!u.note} warning={!!u.note} value={u.value} aria-label={`${u.label} used`} />
            {u.note ? <Text xs warning>{u.note}</Text> : null}
          </Col>
        ))}
      </Col>
      <Row sm flexWrap>
        <Button filled>Upgrade to Scale</Button>
        <Button secondary>Compare plans</Button>
        <Button ghost secondary>Cancel plan</Button>
      </Row>
    </Card>
  );
}
