import { Avatar, Button, Card, Col, Row, Text, type CardProps } from "@vaneui/ui";
import { Calendar } from "lucide-react";
import { face } from "./_shared";

/** A person to talk to: who they are, what the call is for, and a button to book it */
export function BookCall(props: CardProps) {
  return (
    <Card {...props}>
      <Row>
        <Avatar src={face("Sofia Rossi")} name="Sofia Rossi" />
        <Col noGap minW0>
          <Text sm fontSemibold>Sofia Rossi</Text>
          <Text sm secondary>Customer success</Text>
        </Col>
      </Row>
      <Text sm>Want a hand? Book 20 minutes and we set up your first board report together.</Text>
      <Button href="/book-setup-call" wFull><Calendar size={14} /> Book a call</Button>
    </Card>
  );
}
