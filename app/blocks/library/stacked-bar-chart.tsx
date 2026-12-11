import { Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ACCENT, tint } from "./_shared";
import { ChartFrame, DANGER, LegendItem, dangerTint, plotY } from "./_charts";

const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// Where recurring revenue came from and went each month, in thousands of dollars
const parts = [
  { name: "New", color: ACCENT, data: [8.8, 10.4, 9.6, 11.2, 12.8, 9.4] },
  { name: "Expansion", color: tint(45), data: [3.1, 2.6, 4.2, 3.8, 4.6, 3.9] },
  { name: "Contraction", color: dangerTint(60), data: [-1.2, -0.9, -1.6, -1.1, -2.0, -1.4] },
  { name: "Churn", color: DANGER, data: [-3.4, -2.8, -4.1, -3.0, -9.8, -3.2] },
];
const TICKS = [20, 10, 0, -10, -20];
const net = MONTHS.map((_, i) => parts.reduce((sum, p) => sum + p.data[i], 0));
const money = (v: number) => `${v < 0 ? "−" : "+"}$${Math.abs(v).toFixed(1)}k`;

/** Bars that stack gains above zero and losses below it, a month per bar, with the net change under each */
export function StackedBarChartCard(props: CardProps) {
  const slot = 100 / MONTHS.length;
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Title>MRR movements</Title>
          <Text sm secondary>New and expansion revenue against contraction and churn</Text>
        </Col>
        <Col xs noGap itemsEnd>
          <Text xs secondary>Net in December</Text>
          <Text lg fontSemibold success={net[5] > 0} danger={net[5] < 0}>{money(net[5])}</Text>
        </Col>
      </Row>
      <ChartFrame ticks={TICKS} format={(v) => (v ? `${v > 0 ? "+" : "−"}$${Math.abs(v)}k` : "$0")}
                  labels={MONTHS} label="MRR movements per month, July to December">
        {MONTHS.map((m, i) => {
          let up = 0, down = 0;
          return parts.map((p) => {
            const v = p.data[i];
            const from = v >= 0 ? up : down;
            if (v >= 0) up += v; else down += v;
            const y1 = plotY(from, TICKS), y2 = plotY(from + v, TICKS);
            return (
              <rect key={`${m}-${p.name}`} x={i * slot + slot * 0.24} width={slot * 0.52} y={Math.min(y1, y2)} height={Math.abs(y2 - y1)}
                    style={{ fill: p.color }}>
                <title>{`${m}, ${p.name.toLowerCase()}: ${money(v)}`}</title>
              </rect>
            );
          });
        })}
      </ChartFrame>
      <Row flexWrap>
        {parts.map((p) => <LegendItem key={p.name} color={p.color} shape="square">{p.name}</LegendItem>)}
      </Row>
    </Card>
  );
}
