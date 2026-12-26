import { Avatar, Card, Col, Row, Text } from "@vaneui/ui";
import { face } from "./_shared";

const movers = [
  { company: "Brightwave", contact: "Jonas Lindqvist", change: "+$700", note: "Moved to Business", up: true },
  { company: "Halcyon Labs", contact: "Maya Okafor", change: "+$600", note: "20 more seats", up: true },
  { company: "Lumen Studio", contact: "Hannah Weiss", change: "-$1,250", note: "Canceled", up: false },
];

/** The accounts that moved revenue the most this month */
export function StatMoversCard() {
  return (
    <Card tabularNums>
      <Text sm secondary>Biggest changes this month</Text>
      <Col noGap divided>
        {movers.map((m) => (
          <Row key={m.company} sm justifyBetween paddingY>
            <Row sm minW0>
              <Avatar xs src={face(m.contact)} name={m.contact} />
              <Row sm itemsBaseline minW0>
                <Text sm fontMedium truncate>{m.company}</Text>
                <Text xs tertiary truncate>{m.note}</Text>
              </Row>
            </Row>
            <Text sm fontMedium success={m.up} danger={!m.up} whitespaceNowrap>{m.change}</Text>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
