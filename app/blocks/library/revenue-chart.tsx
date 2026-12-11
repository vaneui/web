import { Badge, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ACCENT, SURFACE, UpIcon, smooth } from "./_shared";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const THIS_YEAR = [72, 78, 81, 79, 88, 94, 98, 105, 112, 118, 124.6, 128.4];
const LAST_YEAR = [58, 61, 63, 66, 64, 70, 74, 79, 83, 88, 104.1, 98];
// Lines and labels take the text color (currentColor), so the chart follows light and dark
function RevenueChart({ compact = false }: { compact?: boolean }) {
  // The phone layout draws a narrower chart, so the axis labels keep their size.
  const W = compact ? 340 : 600, H = compact ? 220 : 300, L = 44, R = compact ? 12 : 18, T = 10, B = 28, max = 250;
  const gradient = compact ? "revenue-area-compact" : "revenue-area";
  const x = (i: number) => L + i * ((W - L - R) / 11);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const now = THIS_YEAR.map((v, i) => [x(i), y(v)] as [number, number]);
  const prev = LAST_YEAR.map((v, i) => [x(i), y(v)] as [number, number]);
  const hi = 10; // November is selected
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Revenue per month, this year against last year">
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: ACCENT, stopOpacity: 0.16 }} />
          <stop offset="1" style={{ stopColor: ACCENT, stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      {[0, 50, 100, 150, 200, 250].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity="0.08" strokeDasharray={v ? "3 4" : undefined} />
          <text x={L - 10} y={y(v) + 4} textAnchor="end" fontSize="11" fill="currentColor" fillOpacity="0.55">{v ? `$${v}k` : "$0"}</text>
        </g>
      ))}
      {MONTHS.map((m, i) => (compact && i % 2 && i !== hi) ? null : (
        <text key={m} x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity={i === hi ? 1 : 0.55} fontWeight={i === hi ? 500 : 400}>{m}</text>
      ))}
      <path d={smooth(prev)} fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.75" strokeDasharray="4 4" />
      <path d={`${smooth(now)} L${x(11)},${y(0)} L${x(0)},${y(0)} Z`} fill={`url(#${gradient})`} />
      <path d={smooth(now)} fill="none" style={{ stroke: ACCENT }} strokeWidth="2.25" strokeLinecap="round" />
      <line x1={x(hi)} x2={x(hi)} y1={T} y2={y(0)} stroke="currentColor" strokeOpacity="0.2" />
      <circle cx={x(hi)} cy={y(LAST_YEAR[hi])} r="4" style={{ fill: SURFACE }} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.75" />
      <circle cx={x(hi)} cy={y(THIS_YEAR[hi])} r="5" style={{ fill: SURFACE, stroke: ACCENT }} strokeWidth="2.25" />
    </svg>
  );
}

/** Revenue per month, this year against last year, with a legend and the selected month's values */
export function RevenueChartCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Text sm secondary>Revenue, last 12 months</Text>
          <Row sm>
            <Title tag="p" xl>$1,178,000</Title>
            <Badge success><UpIcon /> 29.7%</Badge>
          </Row>
        </Col>
        <Row>
          <Row xs><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="4" style={{ fill: ACCENT }} /></svg><Text xs secondary>This year</Text></Row>
          <Row xs><Text tag="span" tertiary inheritSize><svg width="14" height="10" aria-hidden="true"><line x1="0" x2="14" y1="5" y2="5" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" /></svg></Text><Text xs secondary>Last year</Text></Row>
        </Row>
      </Row>
      <Col noGap mobileShow>
        <RevenueChart compact />
      </Col>
      <Col relative noGap mobileHide>
        <RevenueChart />
        <Card xs shadow absolute mobileHide className="top-2 w-44" style={{ left: "calc(88.9% - 11rem - 12px)" }}>
          <Text xs fontMedium>November 2026</Text>
          <Row xs justifyBetween><Row xs><svg width="8" height="8" aria-hidden="true"><circle cx="4" cy="4" r="4" style={{ fill: ACCENT }} /></svg><Text xs secondary>This year</Text></Row><Text xs fontMedium>$124,600</Text></Row>
          <Row xs justifyBetween><Row xs><Text tag="span" tertiary inheritSize><svg width="8" height="8" aria-hidden="true"><circle cx="4" cy="4" r="4" fill="currentColor" /></svg></Text><Text xs secondary>Last year</Text></Row><Text xs fontMedium>$104,100</Text></Row>
        </Card>
      </Col>
    </Card>
  );
}
