import { useState } from "react";
import { Badge, Card, Col, Row, SegmentedControl, SegmentedControlItem, Text, Title, type CardProps } from "@vaneui/ui";
import { ACCENT, UpIcon, smooth } from "./_shared";
import { ChartFrame, niceTicks, plotY, slotX } from "./_charts";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CUSTOMERS = [1012, 1034, 1051, 1068, 1090, 1112, 1138, 1160, 1187, 1215, 1233, 1284];
const RANGES = { "3": "3 months", "6": "6 months", "12": "12 months" } as const;
type Range = keyof typeof RANGES;

/** An area chart of one number over time, with its change over the picked range */
export function AreaChartCard(props: CardProps) {
  const [range, setRange] = useState<Range>("12");
  const n = Number(range);
  const data = CUSTOMERS.slice(-n), months = MONTHS.slice(-n);
  const ticks = niceTicks(Math.min(...data), Math.max(...data));
  const change = ((data[n - 1] - data[0]) / data[0]) * 100;
  const pts = data.map((v, i) => [slotX(i, n), plotY(v, ticks)] as [number, number]);
  const line = smooth(pts);

  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Text sm secondary>Active customers</Text>
          <Row sm>
            <Title tag="p" xl>{data[n - 1].toLocaleString("en-US")}</Title>
            <Badge success><UpIcon /> {change.toFixed(1)}%</Badge>
          </Row>
          <Text xs tertiary>Since {months[0]} 1, 2026</Text>
        </Col>
        <SegmentedControl xs aria-label="Range" value={range} onChange={(e) => setRange(e.target.value as Range)}>
          {(Object.keys(RANGES) as Range[]).map((r) => <SegmentedControlItem key={r} value={r} aria-label={RANGES[r]}>{r}M</SegmentedControlItem>)}
        </SegmentedControl>
      </Row>
      <ChartFrame ticks={ticks} format={(v) => v.toLocaleString("en-US")} label={`Active customers per month, last ${RANGES[range]}`}
                  labels={months.map((m, i) => (n === 12 && i % 2 ? "" : m))}>
        <defs>
          <linearGradient id="area-chart-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" style={{ stopColor: ACCENT, stopOpacity: 0.2 }} />
            <stop offset="1" style={{ stopColor: ACCENT, stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        <path d={`${line} L${pts[n - 1][0]},100 L${pts[0][0]},100 Z`} fill="url(#area-chart-fill)" />
        <path d={line} fill="none" style={{ stroke: ACCENT }} strokeWidth="2.25" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </ChartFrame>
    </Card>
  );
}
