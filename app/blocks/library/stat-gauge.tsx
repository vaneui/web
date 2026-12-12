import { Card, Col, Grid4, Row, Text, Title } from "@vaneui/ui";
import { Gauge } from "@vaneui/charts";

const quarters = [["Q1", "104%"], ["Q2", "107%"], ["Q3", "109%"], ["Q4", "112%"]];

/** A gauge toward a target, with the last four quarters under it */
export function StatGaugeCard() {
  return (
    <Card tabularNums>
      <Row lg>
        <Gauge xs value={93} noLabels format={{ style: "unit", unit: "percent" }} aria-label="Progress to 120% net revenue retention" />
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
