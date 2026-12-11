import { Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ACCENT, smooth, tint } from "./_shared";
import { ChartFrame, LegendItem, plotY, slotX } from "./_charts";

const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];
// Recurring revenue in thousands of dollars: six months measured, then six forecast with a likely range
const ACTUAL = [98, 105, 112, 118, 124.6, 128.4];
const LIKELY = [133, 138, 143, 149, 155, 161];
const LOW = [131, 134, 137, 141, 146, 152];
const HIGH = [135, 142, 149, 157, 164, 171];
const TICKS = [180, 160, 140, 120, 100, 80];
const N = MONTHS.length, TODAY = ACTUAL.length - 1;

/** Measured revenue, then a forecast as a dashed line inside a shaded range that widens with time */
export function ForecastChartCard(props: CardProps) {
  const at = (i: number, v: number) => [slotX(i, N), plotY(v, TICKS)] as [number, number];
  const actual = ACTUAL.map((v, i) => at(i, v));
  const likely = [at(TODAY, ACTUAL[TODAY]), ...LIKELY.map((v, i) => at(TODAY + 1 + i, v))];
  const high = [at(TODAY, ACTUAL[TODAY]), ...HIGH.map((v, i) => at(TODAY + 1 + i, v))];
  const low = [at(TODAY, ACTUAL[TODAY]), ...LOW.map((v, i) => at(TODAY + 1 + i, v))];
  const band = `M${high.map((p) => p.join(",")).join(" L")} L${[...low].reverse().map((p) => p.join(",")).join(" L")} Z`;

  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Text sm secondary>MRR in June 2027</Text>
          <Title tag="p" xl>$152k to $171k</Title>
          <Text xs tertiary>Most likely $161k, from renewals, pipeline and the last 12 months of churn</Text>
        </Col>
      </Row>
      <ChartFrame ticks={TICKS} format={(v) => `$${v}k`} labels={MONTHS.map((m, i) => (i % 2 ? "" : m))}
                  label="MRR from July to December, then the forecast to June with its likely range">
        <path d={band} style={{ fill: tint(14) }} />
        <line x1={slotX(TODAY, N)} x2={slotX(TODAY, N)} y1="0" y2="100" stroke="currentColor" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
        <path d={smooth(likely)} fill="none" style={{ stroke: ACCENT }} strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
        <path d={smooth(actual)} fill="none" style={{ stroke: ACCENT }} strokeWidth="2.25" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </ChartFrame>
      <Row flexWrap>
        <LegendItem color={ACCENT}>Measured</LegendItem>
        <LegendItem color={ACCENT} shape="dash">Forecast</LegendItem>
        <LegendItem color={tint(30)} shape="square">Likely range</LegendItem>
      </Row>
    </Card>
  );
}
