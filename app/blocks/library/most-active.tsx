import { Avatar, Card, Col, Row, Text, Title } from "@vaneui/ui";
import { face } from "./_shared";

/** The three most active people this week, each with an avatar and what they did */
export function MostActiveCard() {
  return (
    <Card>
      <Title tag="h2">Most active</Title>
      <Col>
        {[["sofia-rossi", "Sofia Rossi", "14 replies"], ["kenji-sato", "Kenji Sato", "9 reports shared"], ["ana-diaz", "Ana Diaz", "6 comments"]].map(([file, name, note]) => (
          <Row key={name} sm>
            <Avatar sm src={face(file)} name={name} />
            <Col noGap>
              <Text sm fontMedium>{name}</Text>
              <Text xs tertiary>{note}</Text>
            </Col>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
