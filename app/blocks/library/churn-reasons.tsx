import { Button, Card, Col, Text, Title, type CardProps } from "@vaneui/ui";
import { BarList } from "@vaneui/charts";

const reasons = [
  { label: "Price", value: 34 },
  { label: "Missing features", value: 22 },
  { label: "Built it in-house", value: 15 },
  { label: "Company closed", value: 12 },
  { label: "Support", value: 9 },
];

/** Why customers left, from exit surveys: each reason with its share and a bar behind it */
export function ChurnReasonsCard(props: CardProps) {
  return (
    <Card {...props}>
      <Col noGap>
        <Title tag="h2">Why customers leave</Title>
        <Text sm secondary>From 41 exit surveys since July</Text>
      </Col>
      <BarList data={reasons} format={{ style: "unit", unit: "percent" }} aria-label="Reasons for leaving, share of exit surveys" />
      <Button secondary>Read the survey answers</Button>
    </Card>
  );
}
