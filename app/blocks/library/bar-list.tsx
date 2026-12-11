import { useState } from "react";
import { Card, Col, Row, SegmentedControl, SegmentedControlItem, Text, Title, type CardProps } from "@vaneui/ui";
import { tint } from "./_shared";

// Trials started in the last 30 days, by where the visitor came from and by country
const lists = {
  source: [
    { name: "Organic search", value: 412 },
    { name: "Direct", value: 268 },
    { name: "Stripe App Marketplace", value: 190 },
    { name: "LinkedIn", value: 122 },
    { name: "Referral program", value: 84 },
    { name: "Revenue Notes newsletter", value: 45 },
  ],
  country: [
    { name: "United States", value: 384 },
    { name: "United Kingdom", value: 176 },
    { name: "Germany", value: 142 },
    { name: "Canada", value: 98 },
    { name: "Netherlands", value: 86 },
    { name: "Australia", value: 71 },
  ],
};
type View = keyof typeof lists;

/** A ranked list where each row's bar sits behind its name, sized to its share of the largest row */
export function BarListCard(props: CardProps) {
  const [view, setView] = useState<View>("source");
  const rows = lists[view];
  const max = Math.max(...rows.map((r) => r.value));

  return (
    <Card tabularNums {...props}>
      <Row justifyBetween flexWrap>
        <Title>Trials, last 30 days</Title>
        <SegmentedControl xs aria-label="Group by" value={view} onChange={(e) => setView(e.target.value as View)}>
          <SegmentedControlItem value="source">Source</SegmentedControlItem>
          <SegmentedControlItem value="country">Country</SegmentedControlItem>
        </SegmentedControl>
      </Row>
      <Col sm>
        <Row justifyBetween>
          <Text xs fontMedium tertiary>{view === "source" ? "Source" : "Country"}</Text>
          <Text xs fontMedium tertiary>Trials</Text>
        </Row>
        <Col xs tag="ul">
          {rows.map((r) => (
            <Row key={r.name} tag="li">
              <Row xs paddingX paddingY relative flex1 minW0>
                <svg className="absolute inset-y-0 left-0 h-full" style={{ width: `${(r.value / max) * 100}%` }} aria-hidden="true">
                  <rect width="100%" height="100%" rx="6" style={{ fill: tint(16) }} />
                </svg>
                <Text sm truncate relative>{r.name}</Text>
              </Row>
              <Text sm fontMedium textRight className="w-10">{r.value}</Text>
            </Row>
          ))}
        </Col>
      </Col>
      <Text xs tertiary>{rows.reduce((sum, r) => sum + r.value, 0).toLocaleString("en-US")} trials in all</Text>
    </Card>
  );
}
