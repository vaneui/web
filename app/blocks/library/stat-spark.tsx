import { Badge, Card, Col, IconButton, Row, Text, Title } from "@vaneui/ui";
import { ACCENT, DownIcon, MoreIcon, UpIcon, smooth } from "./_shared";

type Kpi = { label: string; value: string; change: string; up: boolean; note: string; spark: number[] };

const recurringRevenue: Kpi = {
  label: "Recurring revenue", value: "$128,430", change: "3.0%", up: true, note: "vs last month", spark: [88, 94, 98, 105, 112, 118, 124.6, 128.4],
};

function Spark({ data, id }: { data: number[]; id: string }) {
  const w = 84, h = 36, max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => [i * (w / (data.length - 1)), 4 + (h - 8) * (1 - (v - min) / (max - min || 1))] as [number, number]);
  const line = smooth(pts);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ flexShrink: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: ACCENT, stopOpacity: 0.18 }} />
          <stop offset="1" style={{ stopColor: ACCENT, stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" style={{ stroke: ACCENT }} strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/** A number with its change, a note and a small line of the last eight periods; `id` names the line's gradient */
export function StatSparkCard({ kpi = recurringRevenue, id = "spark" }: { kpi?: Kpi; id?: string }) {
  return (
    <Card tabularNums>
      <Row justifyBetween>
        <Text sm secondary>{kpi.label}</Text>
        <IconButton xs ghost secondary mobileHide aria-label={`More about ${kpi.label}`}><MoreIcon /></IconButton>
      </Row>
      <Row justifyBetween itemsEnd>
        <Title tag="p" xl whitespaceNowrap>{kpi.value}</Title>
        <Col noGap mobileHide><Spark data={kpi.spark} id={id} /></Col>
      </Row>
      <Row xs flexWrap>
        <Badge success>{kpi.up ? <UpIcon /> : <DownIcon />} {kpi.change}</Badge>
        <Text xs tertiary>{kpi.note}</Text>
      </Row>
    </Card>
  );
}
