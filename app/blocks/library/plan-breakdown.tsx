import { Button, Card, Col, Text, Title, type CardProps } from "@vaneui/ui";
import { SegmentedBar } from "@vaneui/charts";
import { plans } from "./_data";

/** Recurring revenue split by plan: the total, a segmented bar and each plan's amount and share */
export function PlanBreakdownCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Col xs noGap>
        <Text sm secondary>Recurring revenue by plan</Text>
        <Title tag="p" xl>$128,430</Title>
      </Col>
      <SegmentedBar
        monochrome
        aria-label="Recurring revenue by plan"
        data={plans.map((p) => ({ label: p.name, value: p.amount }))}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />
      <Button secondary>View plan report</Button>
    </Card>
  );
}
