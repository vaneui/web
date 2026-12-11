import { Badge, Button, Card, Col, Row, Text, Title } from "@vaneui/ui";
import { MailIcon } from "./_shared";

const invites = [
  { email: "lee@fieldnote.app", role: "Member", sent: "Invited by Ana Diaz 2 days ago" },
  { email: "noah@kettle.co", role: "Viewer", sent: "Invited by Kenji Sato 5 days ago, expires in 2 days" },
];

/** Invites still waiting for an answer, each with its role, who sent it and buttons to resend or revoke */
export function PendingInvitesCard() {
  return (
    <Card>
      <Row justifyBetween>
        <Title tag="h2">Pending invites</Title>
        <Badge>{invites.length}</Badge>
      </Row>
      <Col noGap divided>
        {invites.map((inv) => (
          <Row key={inv.email} justifyBetween paddingY mobileStack className="max-mobile:items-start">
            <Row minW0>
              <Col secondary noGap noShrink itemsCenter justifyCenter pill className="size-9"><MailIcon /></Col>
              <Col noGap minW0>
                <Row xs>
                  <Text sm fontMedium truncate>{inv.email}</Text>
                  <Badge xs>{inv.role}</Badge>
                </Row>
                <Text xs tertiary>{inv.sent}</Text>
              </Col>
            </Row>
            <Row sm noShrink>
              <Button secondary>Resend</Button>
              <Button ghost danger>Revoke</Button>
            </Row>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
