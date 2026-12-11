import { Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ACCENT, ink, smooth, tint } from "./_shared";
import { ChartFrame, LegendItem, plotY, slotX } from "./_charts";

const QUARTERS = ["Q1 25", "Q2", "Q3", "Q4", "Q1 26", "Q2", "Q3", "Q4"];
// Net revenue retention by plan, in percent: above 100 the plan grows without new customers
const series = [
  { name: "Enterprise", color: ACCENT, data: [112, 114, 113, 116, 118, 117, 121, 124] },
  { name: "Business", color: tint(50), data: [104, 103, 106, 105, 108, 110, 109, 112] },
  { name: "Pro", color: ink(40), data: [96, 97, 95, 99, 98, 101, 103, 102] },
];
const TICKS = [130, 120, 110, 100, 90];

/** A line chart that compares a few series over time, with a legend that holds each series' latest value */
export function LineChartCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Col xs noGap>
        <Title>Net revenue retention by plan</Title>
        <Text sm secondary>Revenue kept from customers a year ago, upgrades included</Text>
      </Col>
      <Row lg flexWrap>
        {series.map((s) => (
          <Col key={s.name} noGap>
            <LegendItem color={s.color}>{s.name}</LegendItem>
            <Text lg fontSemibold>{s.data[s.data.length - 1]}%</Text>
          </Col>
        ))}
      </Row>
      <ChartFrame ticks={TICKS} format={(v) => `${v}%`} labels={QUARTERS} label="Net revenue retention by plan, last 8 quarters">
        {/* 100% is where a plan neither grows nor shrinks */}
        <line x1="0" x2="100" y1={plotY(100, TICKS)} y2={plotY(100, TICKS)} stroke="currentColor" strokeOpacity="0.35" vectorEffect="non-scaling-stroke" />
        {[...series].reverse().map((s) => (
          <path key={s.name} d={smooth(s.data.map((v, i) => [slotX(i, s.data.length), plotY(v, TICKS)] as [number, number]))}
                fill="none" style={{ stroke: s.color }} strokeWidth="2.25" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        ))}
      </ChartFrame>
    </Card>
  );
}
