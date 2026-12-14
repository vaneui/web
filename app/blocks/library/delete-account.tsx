import { Button, Card, Col, Row, Text, Title } from "@vaneui/ui";

/** A danger zone: what deleting the account does, and the button that does it */
export function DeleteAccountCard() {
  return (
    <Card lg danger>
      {/* The button moves under the text when the card is too narrow for both, at any screen width */}
      <Row justifyBetween flexWrap>
        <Col xs noGap flex1 className="min-w-60">
          <Title tag="h2" primary>Delete your account</Title>
          <Text primary>Your reports move to Kenji Sato, the workspace owner. This cannot be undone.</Text>
        </Col>
        <Button danger filled noShrink>Delete account</Button>
      </Row>
    </Card>
  );
}
