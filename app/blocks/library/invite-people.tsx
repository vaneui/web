import { Button, Card, Col, Input, Row, Select, Text, Title } from "@vaneui/ui";
import { MailIcon } from "./_shared";

/** Invite by email: several addresses, a role and a send button, in one row that stacks on a phone */
export function InvitePeopleCard() {
  return (
    <Card tag="form">
      <Col xs noGap>
        <Title tag="h2">Invite people</Title>
        <Text sm secondary>Separate several addresses with commas. Two seats are left on your plan.</Text>
      </Col>
      <Row mobileStack itemsStretch>
        {/* eslint-disable-next-line @vaneui/prefer-prop -- with a section, flex1 lands on the inner input and the wrapper stops growing; the class goes to the wrapper */}
        <Input type="email" multiple aria-label="Email addresses" placeholder="name@company.com" startSection={<MailIcon />} className="flex-1" />
        <Select aria-label="Role" defaultValue="member" autosize>
          <option value="member">Member</option>
          <option value="admin">Admin</option>
          <option value="viewer">Viewer</option>
        </Select>
        <Button filled type="submit">Send invites</Button>
      </Row>
    </Card>
  );
}
