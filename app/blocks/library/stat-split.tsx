import { Card, Col, Row, Text } from "@vaneui/ui";
import { plans } from "./_data";
import { PlanSplit, tint } from "./_shared";

/** One number split into its parts: a segmented bar and a legend with shares */
export function StatSplitCard() {
  return (
    <Card tabularNums>
      <Text sm secondary>Recurring revenue by plan</Text>
      <PlanSplit />
      <Col noGap divided>
        {plans.map((p) => (
          <Row key={p.name} xs paddingY justifyBetween>
            <Row sm>
              <svg width="10" height="10" aria-hidden="true"><rect width="10" height="10" rx="3" style={{ fill: tint(p.tone) }} /></svg>
              <Text sm>{p.name}</Text>
            </Row>
            <Text sm fontMedium>{p.share}%</Text>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
