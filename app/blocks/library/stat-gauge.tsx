import { Card, Col, Grid4, Row, Text, Title } from "@vaneui/ui";
import { RingGauge } from "./_shared";

const quarters = [["Q1", "104%"], ["Q2", "107%"], ["Q3", "109%"], ["Q4", "112%"]];

/** A ring gauge toward a target, with the last four quarters under it */
export function StatGaugeCard() {
  return (
    <Card tabularNums>
      <Row lg>
        <RingGauge value={93} />
        <Col xs noGap>
          <Text sm secondary>Net revenue retention</Text>
          <Title tag="p" xl>112%</Title>
          <Text xs tertiary>93% of the way to 120% by June</Text>
        </Col>
      </Row>
      <Grid4 divided>
        {quarters.map(([q, v]) => (
          <Col key={q} xs paddingY noGap itemsCenter>
            <Text xs tertiary>{q}</Text>
            <Text sm fontMedium>{v}</Text>
          </Col>
        ))}
      </Grid4>
    </Card>
  );
}
