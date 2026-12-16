import { Button, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { FunnelChart } from "@vaneui/charts";

// Each step is a thing the trial did: started, connected billing, invited a teammate, opened a report, paid
const steps = [
  { label: "Trial", value: 1120 },
  { label: "Billing", value: 784 },
  { label: "Invite", value: 512 },
  { label: "Report", value: 470 },
  { label: "Paid", value: 212 },
];
const first = steps[0].value;
// The step that loses the most people
const worst = steps.slice(1).reduce((w, s, i) => (steps[i].value - s.value > w.lost ? { step: s, lost: steps[i].value - s.value } : w),
  { step: steps[1], lost: 0 });

/** A funnel as columns: each step's share of the first above its bar, the step before behind it, and the step that loses the most */
export function FunnelChartCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      {/* The figure sits at the end beside the title. Below the width where it runs out of room it goes
          under the title, lined up with its start edge (a container query: the row's own width) */}
      <Row justifyBetween itemsStart flexWrap className="@container">
        <Col xs noGap>
          <Title>Trial to paid</Title>
          <Text sm secondary>Trials started in October, followed for 30 days</Text>
        </Col>
        <Col xs noGap itemsEnd className="@max-[24rem]:basis-full @max-[24rem]:items-start">
          <Text xs secondary>Converted</Text>
          <Text lg fontSemibold>{((steps[steps.length - 1].value / first) * 100).toFixed(1)}%</Text>
        </Col>
      </Row>
      <FunnelChart data={steps} aria-label="Trial to paid: trials started in October, step by step" />
      <Row justifyBetween flexWrap>
        <Text xs secondary>Most lost at the {worst.step.label.toLowerCase()} step: {worst.lost} trials</Text>
        <Button href="/reports/activation" xs ghost>See who dropped</Button>
      </Row>
    </Card>
  );
}
