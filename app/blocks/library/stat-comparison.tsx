import { Badge, Card, Col, Row, Text, Title } from "@vaneui/ui";
import { TrendingDown } from "lucide-react";
import { ACCENT, tint } from "./_shared";

/** This month against the last one, as two bars */
export function StatComparisonCard() {
  return (
    <Card tabularNums>
      <Text sm secondary>Revenue per account</Text>
      <Row sm itemsEnd flexWrap>
        <Title tag="p" xl whitespaceNowrap>$100.02</Title>
        <Badge danger><TrendingDown size={12} /> 1.1%</Badge>
      </Row>
      <Col xs>
        <Row sm>
          <Text xs secondary noShrink className="w-16">December</Text>
          <svg width="56%" height="8" aria-hidden="true"><rect width="100%" height="8" rx="4" style={{ fill: ACCENT }} /></svg>
        </Row>
        <Row sm>
          <Text xs secondary noShrink className="w-16">November</Text>
          <svg width="57%" height="8" aria-hidden="true"><rect width="100%" height="8" rx="4" style={{ fill: tint(28) }} /></svg>
        </Row>
      </Col>
      <Text xs tertiary>Down while Starter grew faster</Text>
    </Card>
  );
}
