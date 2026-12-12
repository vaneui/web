import { useState } from "react";
import { Card, Col, Row, SegmentedControl, SegmentedControlItem, Text, Title, type CardProps } from "@vaneui/ui";
import { BarList } from "@vaneui/charts";

// Trials started in the last 30 days, by where the visitor came from and by country
const lists = {
  source: [
    { label: "Organic search", value: 412 },
    { label: "Direct", value: 268 },
    { label: "Stripe App Marketplace", value: 190 },
    { label: "LinkedIn", value: 122 },
    { label: "Referral program", value: 84 },
    { label: "Revenue Notes newsletter", value: 45 },
  ],
  country: [
    { label: "United States", value: 384 },
    { label: "United Kingdom", value: 176 },
    { label: "Germany", value: 142 },
    { label: "Canada", value: 98 },
    { label: "Netherlands", value: 86 },
    { label: "Australia", value: 71 },
  ],
};
type View = keyof typeof lists;

/** A ranked list where each row's bar sits behind its name, sized to its share of the largest row */
export function BarListCard(props: CardProps) {
  const [view, setView] = useState<View>("source");
  const rows = lists[view];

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
        <BarList data={rows} aria-label={`Trials by ${view}, last 30 days`} />
      </Col>
      <Text xs tertiary>{rows.reduce((sum, r) => sum + r.value, 0).toLocaleString("en-US")} trials in all</Text>
    </Card>
  );
}
