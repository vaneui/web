import { Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { LineChart, type ChartSeries } from "@vaneui/charts";

const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];
// Recurring revenue in dollars: six months measured, then six forecast with a likely range
const ACTUAL = [98000, 105000, 112000, 118000, 124600, 128400];
const LIKELY = [133000, 138000, 143000, 149000, 155000, 161000];
const LOW = [131000, 134000, 137000, 141000, 146000, 152000];
const HIGH = [135000, 142000, 149000, 157000, 164000, 171000];
const TODAY = ACTUAL.length - 1;
// The forecast lines start at the last measured month, so they join the measured line
const rows = MONTHS.map((month, i) => {
  const f = i - TODAY - 1;
  const ahead = (list: number[]) => (i === TODAY ? ACTUAL[TODAY] : f >= 0 ? list[f] : null);
  return { month, measured: i <= TODAY ? ACTUAL[i] : null, forecast: ahead(LIKELY), high: ahead(HIGH), low: ahead(LOW) };
});
const series: ChartSeries<(typeof rows)[number]>[] = [
  { key: "measured", label: "Measured", color: "accent" },
  { key: "forecast", label: "Forecast", color: "accent", dashed: true },
  { key: "high", label: "High case", color: "tertiary", dashed: true },
  { key: "low", label: "Low case", color: "tertiary", dashed: true },
];

/** Measured revenue, then a forecast as a dashed line between a high and a low case that spread with time */
export function ForecastChartCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Text sm secondary>MRR in June 2027</Text>
          <Title tag="p" xl>$152k to $171k</Title>
          <Text xs tertiary>Most likely $161k, from renewals, pipeline and the last 12 months of churn</Text>
        </Col>
      </Row>
      <LineChart data={rows} x="month" series={series} format={{ style: "currency", currency: "USD", notation: "compact" }}
                 referenceRanges={[{ x: [MONTHS[TODAY], MONTHS[MONTHS.length - 1]], label: "Forecast" }]}
                 aria-label="MRR from July to December, then the forecast to June with a high and a low case" />
    </Card>
  );
}
