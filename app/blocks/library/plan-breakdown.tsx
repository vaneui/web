import { Button, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { plans } from "./_data";
import { PlanSplit, tint } from "./_shared";

/** Recurring revenue split by plan: the total, a segmented bar and each plan's amount and share */
export function PlanBreakdownCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Col xs noGap>
        <Text sm secondary>Recurring revenue by plan</Text>
        <Title tag="p" xl>$128,430</Title>
      </Col>
      <PlanSplit />
      <Col divided>
        {plans.map((p) => (
          <Row key={p.name} sm justifyBetween paddingY>
            <Row sm>
              <svg width="10" height="10" aria-hidden="true"><rect width="10" height="10" rx="3" style={{ fill: tint(p.tone) }} /></svg>
              <Text sm>{p.name}</Text>
            </Row>
            <Row sm>
              <Text sm fontMedium>{p.value}</Text>
              <Text sm tertiary textRight className="w-10">{p.share}%</Text>
            </Row>
          </Row>
        ))}
      </Col>
      <Button secondary>View plan report</Button>
    </Card>
  );
}
