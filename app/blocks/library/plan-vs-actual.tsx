import { Badge, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ComboChart } from "@vaneui/charts";

// New MRR won each month against the plan set in July, in dollars
const rows = [
  { month: "Jul", won: 8800, plan: 8500 },
  { month: "Aug", won: 10400, plan: 9000 },
  { month: "Sep", won: 9600, plan: 9500 },
  { month: "Oct", won: 11200, plan: 10000 },
  { month: "Nov", won: 12800, plan: 10500 },
  { month: "Dec", won: 9400, plan: 11000 },
];
const won = rows.reduce((sum, r) => sum + r.won, 0);
const plan = rows.reduce((sum, r) => sum + r.plan, 0);
const onPlan = rows.filter((r) => r.won >= r.plan).length;
const money = (v: number) => `$${(v / 1000).toFixed(1)}k`;

/** Bars for what was won each month and a dashed line for the plan, in one chart on one axis */
export function PlanVsActual(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Text sm secondary>New MRR against plan, H2 2026</Text>
          <Row sm flexWrap itemsBaseline>
            <Title as="p" xl>{money(won)}</Title>
            <Text sm secondary>of {money(plan)} planned</Text>
          </Row>
        </Col>
        <Badge success>{onPlan} of {rows.length} months on plan</Badge>
      </Row>
      <ComboChart data={rows} x="month"
                  bars={[{ key: "won", label: "Won" }]}
                  lines={[{ key: "plan", label: "Plan", dashed: true, color: "secondary" }]}
                  legend dots
                  format={{ style: "currency", currency: "USD", notation: "compact" }}
                  aria-label="New MRR won each month against plan, July to December 2026" />
    </Card>
  );
}
