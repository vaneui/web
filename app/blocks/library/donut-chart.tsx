import { Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ACCENT, tint } from "./_shared";

const regions = [
  { name: "North America", value: 54120, color: ACCENT },
  { name: "Europe", value: 46230, color: tint(62) },
  { name: "Asia Pacific", value: 19260, color: tint(36) },
  { name: "Latin America", value: 8820, color: tint(18) },
];
const total = regions.reduce((sum, r) => sum + r.value, 0);

/** A ring split into parts with the total in its middle; the segments are dashes along one circle */
function Donut() {
  const R = 52, C = 2 * Math.PI * R, GAP = 3;
  // Each segment starts where the ones before it end
  const starts = regions.map((_, i) => regions.slice(0, i).reduce((sum, r) => sum + r.value, 0));
  return (
    <svg width="148" height="148" viewBox="0 0 148 148" role="img" aria-label="MRR by region" style={{ flexShrink: 0 }}>
      <g transform="rotate(-90 74 74)">
        {regions.map((r, i) => (
          <circle key={r.name} cx="74" cy="74" r={R} fill="none" style={{ stroke: r.color }} strokeWidth="18"
                  strokeDasharray={`${Math.max(0, (r.value / total) * C - GAP)} ${C}`} strokeDashoffset={(-starts[i] / total) * C} />
        ))}
      </g>
      <text x="74" y="72" textAnchor="middle" fontSize="18" fontWeight="600" fill="currentColor">${(total / 1000).toFixed(1)}k</text>
      <text x="74" y="91" textAnchor="middle" fontSize="12" fill="currentColor" fillOpacity="0.6">MRR</text>
    </svg>
  );
}

/** A donut chart of a total split into a few parts, with a legend of each part's share and value */
export function DonutChartCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Col xs noGap>
        <Title>MRR by region</Title>
        <Text sm secondary>Where this month&apos;s recurring revenue comes from</Text>
      </Col>
      <Col lg itemsCenter>
        <Donut />
        <Col sm wFull tag="ul">
          {regions.map((r) => (
            <Row key={r.name} tag="li" justifyBetween>
              <Row xs minW0>
                <svg width="10" height="10" aria-hidden="true" style={{ flexShrink: 0 }}><rect width="10" height="10" rx="3" style={{ fill: r.color }} /></svg>
                <Text sm truncate>{r.name}</Text>
              </Row>
              <Row sm>
                <Text sm fontMedium>${r.value.toLocaleString("en-US")}</Text>
                <Text xs tertiary textRight className="w-8">{Math.round((r.value / total) * 100)}%</Text>
              </Row>
            </Row>
          ))}
        </Col>
      </Col>
    </Card>
  );
}
