import { useState } from "react";
import { Badge, Card, Col, Row, SegmentedControl, SegmentedControlItem, Text, Title, type CardProps } from "@vaneui/ui";
import { AreaChart } from "@vaneui/charts";
import { TrendingUp } from "lucide-react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CUSTOMERS = [940, 985, 1030, 1068, 1102, 1131, 1150, 1178, 1203, 1232, 1251, 1284];
const rows = MONTHS.map((month, i) => ({ month, customers: CUSTOMERS[i] }));
const RANGES = { "3": "3 months", "6": "6 months", "12": "12 months" } as const;
type Range = keyof typeof RANGES;

/** An area chart of one number over time, with its change over the picked range */
export function AreaChartCard(props: CardProps) {
  const [range, setRange] = useState<Range>("12");
  const data = rows.slice(-Number(range));
  const first = data[0].customers, last = data[data.length - 1].customers;
  const change = ((last - first) / first) * 100;

  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Text sm secondary>Active customers</Text>
          <Row sm>
            <Title tag="p" xl>{last.toLocaleString("en-US")}</Title>
            <Badge success><TrendingUp size={12} /> {change.toFixed(1)}%</Badge>
          </Row>
          <Text xs tertiary>Since {data[0].month} 1, 2026</Text>
        </Col>
        <SegmentedControl xs aria-label="Range" value={range} onChange={(e) => setRange(e.target.value as Range)}>
          {(Object.keys(RANGES) as Range[]).map((r) => <SegmentedControlItem key={r} value={r} aria-label={RANGES[r]}>{r}M</SegmentedControlItem>)}
        </SegmentedControl>
      </Row>
      <AreaChart data={data} x="month" series={[{ key: "customers", label: "Active customers" }]}
                 aria-label={`Active customers per month, last ${RANGES[range]}`} />
    </Card>
  );
}
