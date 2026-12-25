import { Badge, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { BarChart } from "@vaneui/charts";
import { TrendingUp } from "lucide-react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// New recurring revenue won each month, in dollars
const NEW_MRR = [6200, 7100, 5800, 8400, 7900, 9200, 8800, 10400, 9600, 11200, 12800, 9400];
const rows = MONTHS.map((month, i) => ({ month, newMrr: NEW_MRR[i] }));
const BEST = NEW_MRR.indexOf(Math.max(...NEW_MRR));
const total = NEW_MRR.reduce((a, b) => a + b, 0);
const average = total / NEW_MRR.length;
const money = (v: number) => `$${(v / 1000).toFixed(1)}k`;

/** A bar per month with the best month in the full accent and a dashed line at the average */
export function BarChartCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      {/* The figure sits at the end beside the title. Below the width where it runs out of room it goes
          under the title, lined up with its start edge (a container query: the row's own width) */}
      <Row justifyBetween itemsStart flexWrap className="@container">
        <Col xs noGap>
          <Text sm secondary>New MRR, 2026</Text>
          <Row sm>
            <Title tag="p" xl>{money(total)}</Title>
            <Badge success><TrendingUp size={12} /> 38% on 2025</Badge>
          </Row>
        </Col>
        <Col xs noGap itemsEnd className="@max-[20rem]:basis-full @max-[20rem]:items-start">
          <Text xs secondary>Best month</Text>
          <Text sm fontSemibold>{MONTHS[BEST]}, {money(NEW_MRR[BEST])}</Text>
        </Col>
      </Row>
      <BarChart data={rows} x="month" series={[{ key: "newMrr", label: "New MRR" }]} highlight={BEST}
                format={{ style: "currency", currency: "USD", notation: "compact" }}
                referenceLines={[{ y: average, label: "Average" }]}
                aria-label="New MRR per month in 2026" />
    </Card>
  );
}
