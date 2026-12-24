import { Button, Card, Col, Input, Row, Select, Text, Title } from "@vaneui/ui";
import { Mail } from "lucide-react";

/** Invite by email: several addresses, a role and a send button, in one row; in a narrow card the role and the button move under the field */
export function InvitePeopleCard() {
  return (
    <Card tag="form">
      <Col xs noGap>
        <Title tag="h2">Invite people</Title>
        <Text sm secondary>Separate several addresses with commas. Two seats are left on your plan.</Text>
      </Col>
      {/* The field keeps at least 12rem. Without room for all three, the role and the button wrap
          together onto a line of their own, at the end */}
      <Row flexWrap justifyEnd>
        <Input type="email" multiple aria-label="Email addresses" placeholder="name@company.com" startSection={<Mail size={16} />} flex1 className="min-w-48" />
        <Row>
          <Select aria-label="Role" defaultValue="member" autosize>
            <option value="member">Member</option>
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </Select>
          <Button filled type="submit">Send invites</Button>
        </Row>
      </Row>
    </Card>
  );
}
