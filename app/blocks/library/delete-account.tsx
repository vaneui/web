import { Button, Card, Col, Row, Text, Title } from "@vaneui/ui";

/** A danger zone: what deleting the account does, and the button that does it */
export function DeleteAccountCard() {
  return (
    <Card lg danger>
      <Row justifyBetween tabletStack className="max-tablet:items-start">
        <Col xs noGap>
          <Title tag="h2" primary>Delete your account</Title>
          <Text primary>Your reports move to Kenji Sato, the workspace owner. This cannot be undone.</Text>
        </Col>
        <Button danger filled noShrink>Delete account</Button>
      </Row>
    </Card>
  );
}
