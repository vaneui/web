import { Badge, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { LineChart } from "@vaneui/charts";
import { TrendingUp } from "lucide-react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const THIS_YEAR = [72000, 78000, 81000, 79000, 88000, 94000, 98000, 105000, 112000, 118000, 124600, 128400];
const LAST_YEAR = [58000, 61000, 63000, 66000, 64000, 70000, 74000, 79000, 83000, 88000, 104100, 98000];
const rows = MONTHS.map((month, i) => ({ month, thisYear: THIS_YEAR[i], lastYear: LAST_YEAR[i] }));

/** Revenue per month, this year against last year; hover or the arrow keys show a month's values */
export function RevenueChartCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Col xs noGap>
        <Text sm secondary>Revenue, last 12 months</Text>
        <Row sm>
          <Title tag="p" xl>$1,178,000</Title>
          <Badge success><TrendingUp size={12} /> 29.7%</Badge>
        </Row>
      </Col>
      <LineChart data={rows} x="month" height={260} format={{ style: "currency", currency: "USD", notation: "compact" }}
                 series={[{ key: "thisYear", label: "This year", color: "accent" }, { key: "lastYear", label: "Last year", color: "tertiary", dashed: true }]}
                 aria-label="Revenue per month, this year against last year" />
    </Card>
  );
}
