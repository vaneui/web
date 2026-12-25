import { Badge, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { LineChart } from "@vaneui/charts";
import { TrendingUp } from "lucide-react";

// MRR at the end of each month in 2026, in dollars, against the board's target range for December
const MRR = [72400, 75100, 77800, 79200, 82600, 85300, 88900, 91200, 92800, 96400, 98200, 104400];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const rows = MONTHS.map((month, i) => ({ month, mrr: MRR[i] }));
const TARGET: [number, number] = [100000, 110000];

/** A line against a shaded target band, with a second band for the months of a pricing test */
export function RevenueTarget(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Text sm secondary>MRR against target, 2026</Text>
          <Row sm flexWrap>
            <Title tag="p" xl>$104.4k</Title>
            <Badge success><TrendingUp size={12} /> In range</Badge>
          </Row>
        </Col>
        <Col xs noGap>
          <Text xs secondary>Target for December</Text>
          <Text sm fontSemibold>$100k to $110k</Text>
        </Col>
      </Row>
      <LineChart data={rows} x="month" series={[{ key: "mrr", label: "MRR" }]}
                 format={{ style: "currency", currency: "USD", notation: "compact" }}
                 referenceRanges={[
                   { y: TARGET, label: "Target", color: "success" },
                   { x: ["Sep", "Oct"], label: "Pricing test" },
                 ]}
                 aria-label="MRR by month in 2026 against a target range of $100k to $110k" />
    </Card>
  );
}
