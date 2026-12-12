import { Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { LineChart } from "@vaneui/charts";

// Net revenue retention by plan, in percent: above 100 the plan grows without new customers
const rows = [
  { quarter: "Q1 25", enterprise: 112, business: 104, pro: 96 },
  { quarter: "Q2", enterprise: 114, business: 103, pro: 97 },
  { quarter: "Q3", enterprise: 113, business: 106, pro: 95 },
  { quarter: "Q4", enterprise: 116, business: 105, pro: 99 },
  { quarter: "Q1 26", enterprise: 118, business: 108, pro: 98 },
  { quarter: "Q2", enterprise: 117, business: 110, pro: 101 },
  { quarter: "Q3", enterprise: 121, business: 109, pro: 103 },
  { quarter: "Q4", enterprise: 124, business: 112, pro: 102 },
];
const plans = [
  { key: "enterprise", label: "Enterprise" },
  { key: "business", label: "Business" },
  { key: "pro", label: "Pro" },
] as const;
const latest = rows[rows.length - 1];

/** A line chart that compares a few series over time, with each series' latest value above it */
export function LineChartCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Col xs noGap>
        <Title>Net revenue retention by plan</Title>
        <Text sm secondary>Revenue kept from customers a year ago, upgrades included</Text>
      </Col>
      <Row lg flexWrap>
        {plans.map((p) => (
          <Col key={p.key} noGap>
            <Text xs secondary>{p.label}</Text>
            <Text lg fontSemibold>{latest[p.key]}%</Text>
          </Col>
        ))}
      </Row>
      {/* 100% is where a plan neither grows nor shrinks */}
      <LineChart data={rows} x="quarter" series={plans} format={{ style: "unit", unit: "percent" }}
                 referenceLines={[{ y: 100, label: "Break-even" }]}
                 aria-label="Net revenue retention by plan, last 8 quarters" />
    </Card>
  );
}
