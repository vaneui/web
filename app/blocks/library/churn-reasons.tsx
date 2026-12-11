import { Button, Card, Col, Progress, Row, Text, Title, type CardProps } from "@vaneui/ui";

const reasons = [
  { label: "Price", value: 34 },
  { label: "Missing features", value: 22 },
  { label: "Built it in-house", value: 15 },
  { label: "Company closed", value: 12 },
  { label: "Support", value: 9 },
];

/** Why customers left, from exit surveys: a label, a share and a bar for each reason */
export function ChurnReasonsCard(props: CardProps) {
  return (
    <Card {...props}>
      <Col noGap>
        <Title tag="h2">Why customers leave</Title>
        <Text sm secondary>From 41 exit surveys since July</Text>
      </Col>
      <Col tabularNums>
        {reasons.map((r) => (
          <Col key={r.label} xs>
            <Row justifyBetween>
              <Text sm>{r.label}</Text>
              <Text sm fontMedium>{r.value}%</Text>
            </Row>
            <Progress xs accent value={r.value} max={40} aria-label={`${r.label}, ${r.value}%`} />
          </Col>
        ))}
      </Col>
      <Button secondary>Read the survey answers</Button>
    </Card>
  );
}
