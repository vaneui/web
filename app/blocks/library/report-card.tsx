import { Avatar, Badge, Card, Col, Row, Text, Title } from "@vaneui/ui";
import { ACCENT, face, tint } from "./_shared";

type PreviewKind = "line" | "cohort" | "bars" | "stacked" | "funnel" | "regions";
type Report = { href: string; title: string; note: string; kind: PreviewKind; owner: string; avatar: string; updated: string; pinned?: boolean };

// Small report previews: the shapes take the accent and the text color, so they follow light and dark
function Preview({ kind }: { kind: PreviewKind }) {
  const W = 280, H = 96;
  if (kind === "line") {
    const pts = [70, 64, 66, 52, 55, 44, 40, 30, 34, 22, 18, 12];
    const d = pts.map((y, i) => `${i ? "L" : "M"}${12 + i * 23.3},${y}`).join(" ");
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
        <path d={`${d} L268,84 L12,84 Z`} style={{ fill: tint(14) }} />
        <path d={d} fill="none" style={{ stroke: ACCENT }} strokeWidth="2" strokeLinejoin="round" />
        <line x1="12" x2="268" y1="84" y2="84" stroke="currentColor" strokeOpacity="0.12" />
      </svg>
    );
  }
  if (kind === "cohort") {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
        {Array.from({ length: 5 }, (_, r) => Array.from({ length: 10 - r * 2 }, (_, c) => (
          <rect key={`${r}-${c}`} x={12 + c * 25.6} y={6 + r * 17} width="23" height="14" rx="3" style={{ fill: tint(100 - c * 8 - r * 6) }} />
        )))}
      </svg>
    );
  }
  if (kind === "bars") {
    const rows = [92, 64, 48, 30, 18];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
        {rows.map((v, i) => (
          <g key={i}>
            <rect x="12" y={8 + i * 17} width="256" height="11" rx="3" fill="currentColor" fillOpacity="0.06" />
            <rect x="12" y={8 + i * 17} width={v * 2.56} height="11" rx="3" style={{ fill: tint(100 - i * 15) }} />
          </g>
        ))}
      </svg>
    );
  }
  if (kind === "stacked") {
    const cols = [[20, 12, 8], [24, 14, 9], [26, 15, 12], [30, 18, 12], [33, 20, 14], [36, 22, 16], [40, 24, 18], [44, 26, 20]];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
        {cols.map((c, i) => {
          let y = 86;
          return c.map((v, j) => {
            y -= v;
            return <rect key={`${i}-${j}`} x={14 + i * 32.5} y={y} width="22" height={v - 1.5} rx="2" style={{ fill: tint(100 - j * 35) }} />;
          });
        })}
      </svg>
    );
  }
  if (kind === "funnel") {
    const steps = [100, 62, 41, 27];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
        {steps.map((v, i) => (
          <rect key={i} x={12 + i * 65} y={86 - v * 0.78} width="55" height={v * 0.78} rx="4" style={{ fill: tint(100 - i * 20) }} />
        ))}
      </svg>
    );
  }
  const regions = [44, 28, 18, 10];
  let x = 12;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
      {regions.map((v, i) => {
        const w = v * 2.56;
        const el = <rect key={i} x={x} y="30" width={w - 3} height="36" rx="4" style={{ fill: tint(100 - i * 24) }} />;
        x += w;
        return el;
      })}
    </svg>
  );
}

const mrrReport: Report = {
  href: "/reports/mrr", title: "Monthly recurring revenue", note: "$128,430, up 3.0% this month", kind: "line", owner: "Ana Diaz", avatar: "ana-diaz", updated: "12 min ago", pinned: true,
};

/** A saved report as a link card: a small chart preview on a tinted band, the title, a note, a pinned badge and the owner */
export function ReportCard({ report = mrrReport }: { report?: Report }) {
  return (
    <Card href={report.href} noPadding noGap overflowHidden>
      <Col padding secondary noGap borderB>
        <Preview kind={report.kind} />
      </Col>
      <Col padding gapSm>
        <Row justifyBetween itemsStart>
          <Col xs noGap minW0>
            <Title sm>{report.title}</Title>
            <Text sm secondary>{report.note}</Text>
          </Col>
          {report.pinned ? <Badge xs accent>Pinned</Badge> : null}
        </Row>
        <Row sm>
          <Avatar xs src={face(report.avatar)} name={report.owner} />
          <Text xs secondary>{report.owner}, updated {report.updated}</Text>
        </Row>
      </Col>
    </Card>
  );
}
