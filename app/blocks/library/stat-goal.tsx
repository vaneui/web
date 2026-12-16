import { Card, Progress, Row, Text, Title } from "@vaneui/ui";

/** A number on its way to a goal */
export function StatGoalCard() {
  return (
    <Card tabularNums>
      <Text sm secondary>New customers</Text>
      <Row xs itemsBaseline>
        <Title tag="p" xl whitespaceNowrap>86</Title>
        <Text sm secondary>of 120 goal</Text>
      </Row>
      <Progress sm accent value={72} aria-label="New customers, 72% of the goal" />
      <Row justifyBetween>
        <Text xs tertiary>34 to go</Text>
        <Text xs tertiary>21 days left</Text>
      </Row>
    </Card>
  );
}
