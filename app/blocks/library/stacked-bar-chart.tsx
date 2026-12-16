import { Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { BarChart, type ChartSeries } from "@vaneui/charts";

// Where recurring revenue came from and went each month, in dollars: gains above zero, losses below
const rows = [
  { month: "Jul", new: 8800, expansion: 3100, contraction: -1200, churn: -3400 },
  { month: "Aug", new: 10400, expansion: 2600, contraction: -900, churn: -2800 },
  { month: "Sep", new: 9600, expansion: 4200, contraction: -1600, churn: -4100 },
  { month: "Oct", new: 11200, expansion: 3800, contraction: -1100, churn: -3000 },
  { month: "Nov", new: 12800, expansion: 4600, contraction: -2000, churn: -9800 },
  { month: "Dec", new: 9400, expansion: 3900, contraction: -1400, churn: -3200 },
];
type Movement = (typeof rows)[number];
// Gains in the accent and losses in the danger colour, each with a tint for the smaller part
const series: ChartSeries<Movement>[] = [
  { key: "new", label: "New", color: "accent" },
  { key: "expansion", label: "Expansion", color: "color-mix(in oklab, var(--chart-1) 45%, transparent)" },
  { key: "contraction", label: "Contraction", color: "color-mix(in oklab, var(--chart-danger) 50%, transparent)" },
  { key: "churn", label: "Churn", color: "danger" },
];
const last = rows[rows.length - 1];
const net = last.new + last.expansion + last.contraction + last.churn;
const money = (v: number) => `${v < 0 ? "−" : "+"}$${(Math.abs(v) / 1000).toFixed(1)}k`;

/** Bars that stack gains above zero and losses below it, a month per bar */
export function StackedBarChartCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      {/* The figure sits at the end beside the title. Below the width where it runs out of room it goes
          under the title, lined up with its start edge (a container query: the row's own width) */}
      <Row justifyBetween itemsStart flexWrap className="@container">
        <Col xs noGap>
          <Title>MRR movements</Title>
          <Text sm secondary>New and expansion revenue against contraction and churn</Text>
        </Col>
        <Col xs noGap itemsEnd className="@max-[32rem]:basis-full @max-[32rem]:items-start">
          <Text xs secondary>Net in December</Text>
          <Text lg fontSemibold success={net > 0} danger={net < 0}>{money(net)}</Text>
        </Col>
      </Row>
      <BarChart data={rows} x="month" series={series} stacked
                format={{ style: "currency", currency: "USD", notation: "compact", signDisplay: "exceptZero" }}
                aria-label="MRR movements per month, July to December" />
    </Card>
  );
}
