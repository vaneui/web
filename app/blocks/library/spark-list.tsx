import { Badge, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ACCENT, DownIcon, UpIcon, smooth } from "./_shared";
import { DANGER } from "./_charts";

// `good` says whether the change helps: churn going up is bad even though the number rose
const metrics = [
  { label: "MRR", value: "$128,430", change: "+3.0%", up: true, good: true, spark: [104, 109, 112, 115, 118, 121, 124.6, 128.4] },
  { label: "Average revenue per account", value: "$412", change: "+1.2%", up: true, good: true, spark: [392, 396, 395, 401, 404, 403, 407, 412] },
  { label: "Net revenue retention", value: "112%", change: "+2 pts", up: true, good: true, spark: [104, 105, 107, 106, 108, 110, 110, 112] },
  { label: "Logo churn", value: "1.9%", change: "+0.3 pts", up: true, good: false, spark: [1.4, 1.5, 1.3, 1.6, 1.5, 1.7, 1.6, 1.9] },
  { label: "Trial to paid", value: "18.9%", change: "−1.4 pts", up: false, good: false, spark: [19.8, 20.4, 21.1, 20.6, 20.3, 19.9, 20.3, 18.9] },
];

function Spark({ data, color }: { data: number[]; color: string }) {
  const w = 72, h = 28, max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => [(i * w) / (data.length - 1), 3 + (h - 6) * (1 - (v - min) / (max - min || 1))] as [number, number]);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ flexShrink: 0, overflow: "visible" }}>
      <path d={smooth(pts)} fill="none" style={{ stroke: color }} strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/** A list of numbers, each with a small line of the last eight months and its change, red when the change hurts */
export function SparkListCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween>
        <Title>Key metrics</Title>
        <Text xs tertiary>Last 8 months</Text>
      </Row>
      <Col divided tag="ul">
        {metrics.map((m) => (
          <Row key={m.label} tag="li" sm paddingY justifyBetween>
            <Col noGap minW0>
              <Text xs secondary truncate>{m.label}</Text>
              <Text fontSemibold>{m.value}</Text>
            </Col>
            <Row>
              <Spark data={m.spark} color={m.good ? ACCENT : DANGER} />
              <Badge success={m.good} danger={!m.good} justifyCenter className="w-20">{m.up ? <UpIcon /> : <DownIcon />} {m.change}</Badge>
            </Row>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
