import { Badge, Card, Row, Text, Title } from "@vaneui/ui";
import { DayBars, UpIcon } from "./_shared";

/** A weekly total with a bar per day */
export function StatBarsCard() {
  return (
    <Card tabularNums>
      <Row justifyBetween>
        <Text sm secondary>Trials started</Text>
        <Badge success><UpIcon /> 12%</Badge>
      </Row>
      <Title tag="p" xl>214</Title>
      <DayBars data={[24, 31, 28, 35, 22, 18, 36]} labels={["F", "S", "S", "M", "T", "W", "T"]} />
    </Card>
  );
}
