import { Badge, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ACCENT, UpIcon, tint } from "./_shared";
import { ChartFrame, plotY } from "./_charts";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// New recurring revenue won each month, in thousands of dollars
const NEW_MRR = [6.2, 7.1, 5.8, 8.4, 7.9, 9.2, 8.8, 10.4, 9.6, 11.2, 12.8, 9.4];
const TICKS = [15, 10, 5, 0];
const BEST = NEW_MRR.indexOf(Math.max(...NEW_MRR));
const average = NEW_MRR.reduce((a, b) => a + b, 0) / NEW_MRR.length;

/** A bar per month with the best month in the accent and a dashed line at the average */
export function BarChartCard(props: CardProps) {
  const slot = 100 / NEW_MRR.length;
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Text sm secondary>New MRR, 2026</Text>
          <Row sm>
            <Title tag="p" xl>${NEW_MRR.reduce((a, b) => a + b, 0).toFixed(1)}k</Title>
            <Badge success><UpIcon /> 38% on 2025</Badge>
          </Row>
        </Col>
        <Col xs noGap itemsEnd>
          <Text xs secondary>Best month</Text>
          <Text sm fontSemibold>{MONTHS[BEST]}, ${NEW_MRR[BEST]}k</Text>
        </Col>
      </Row>
      <ChartFrame ticks={TICKS} format={(v) => (v ? `$${v}k` : "$0")} labels={MONTHS.map((m, i) => (i % 2 && i !== BEST ? "" : m))}
                  label="New MRR per month in 2026, in thousands of dollars">
        {NEW_MRR.map((v, i) => (
          <rect key={i} x={i * slot + slot * 0.18} width={slot * 0.64} y={plotY(v, TICKS)} height={100 - plotY(v, TICKS)}
                style={{ fill: i === BEST ? ACCENT : tint(35) }}>
            <title>{`${MONTHS[i]}: $${v}k`}</title>
          </rect>
        ))}
        <line x1="0" x2="100" y1={plotY(average, TICKS)} y2={plotY(average, TICKS)} stroke="currentColor" strokeOpacity="0.5"
              strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
      </ChartFrame>
      <Row xs>
        <Text tag="span" tertiary inheritSize>
          <svg width="14" height="10" aria-hidden="true"><line x1="0" x2="14" y1="5" y2="5" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" /></svg>
        </Text>
        <Text xs secondary>Average ${average.toFixed(1)}k a month</Text>
      </Row>
    </Card>
  );
}
