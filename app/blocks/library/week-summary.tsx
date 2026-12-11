import { Card, Col, Row, Text, Title } from "@vaneui/ui";

/** The week in five counts, one per row, divided by thin lines */
export function WeekSummaryCard() {
  return (
    <Card>
      <Title tag="h2">This week</Title>
      <Col noGap divided tabularNums>
        {[["New customers", "12"], ["Upgrades", "4"], ["Failed payments", "2"], ["Cancellations", "1"], ["Comments", "23"]].map(([k, v]) => (
          <Row key={k} justifyBetween sm paddingY>
            <Text sm secondary>{k}</Text>
            <Text sm fontMedium>{v}</Text>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
