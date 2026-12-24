import { Badge, Card, Col, IconButton, Row, Text, Title } from "@vaneui/ui";
import { Sparkline } from "@vaneui/charts";
import { Ellipsis, TrendingDown, TrendingUp } from "lucide-react";

type Kpi = { label: string; value: string; change: string; up: boolean; note: string; spark: number[] };

const recurringRevenue: Kpi = {
  label: "Recurring revenue", value: "$128,430", change: "3.0%", up: true, note: "vs last month", spark: [88, 94, 98, 105, 112, 118, 124.6, 128.4],
};

/** A number with its change, a note and a small line of the last eight periods */
export function StatSparkCard({ kpi = recurringRevenue }: { kpi?: Kpi }) {
  return (
    <Card tabularNums>
      <Row justifyBetween>
        <Text sm secondary>{kpi.label}</Text>
        <IconButton xs ghost secondary mobileHide aria-label={`More about ${kpi.label}`}><Ellipsis size={14} /></IconButton>
      </Row>
      <Row justifyBetween itemsEnd>
        <Title tag="p" xl whitespaceNowrap>{kpi.value}</Title>
        <Col noGap mobileHide className="w-21"><Sparkline area data={kpi.spark} aria-label={`${kpi.label}, last 8 periods`} /></Col>
      </Row>
      <Row xs flexWrap>
        <Badge success>{kpi.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {kpi.change}</Badge>
        <Text xs tertiary>{kpi.note}</Text>
      </Row>
    </Card>
  );
}
