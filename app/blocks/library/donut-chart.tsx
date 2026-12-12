import { Card, Col, Text, Title, type CardProps } from "@vaneui/ui";
import { DonutChart } from "@vaneui/charts";

const regions = [
  { label: "North America", value: 54120 },
  { label: "Europe", value: 46230 },
  { label: "Asia Pacific", value: 19260 },
  { label: "Latin America", value: 8820 },
];
const total = regions.reduce((sum, r) => sum + r.value, 0);

/** A donut chart of a total split into a few parts, with the total in the ring and each part's value and share beside it */
export function DonutChartCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Col xs noGap>
        <Title>MRR by region</Title>
        <Text sm secondary>Where this month&apos;s recurring revenue comes from</Text>
      </Col>
      <DonutChart data={regions} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} aria-label="MRR by region">
        <Text lg fontSemibold>${(total / 1000).toFixed(1)}k</Text>
        <Text xs secondary>MRR</Text>
      </DonutChart>
    </Card>
  );
}
