import { Badge, Card, Row, Text, Title } from "@vaneui/ui";

type Stat = { label: string; value: string; change: string; good: boolean; note: string };

const retention: Stat = { label: "Net revenue retention", value: "112%", change: "+3 pts", good: true, note: "vs last quarter" };

/** A label, a large number, its change in a green or amber badge and a note */
export function StatSimpleCard({ stat = retention }: { stat?: Stat }) {
  return (
    <Card tabularNums>
      <Text sm secondary>{stat.label}</Text>
      <Title tag="p" xl>{stat.value}</Title>
      <Row xs flexWrap>
        <Badge success={stat.good} warning={!stat.good}>{stat.change}</Badge>
        <Text xs tertiary>{stat.note}</Text>
      </Row>
    </Card>
  );
}
