import { Avatar, Button, Card, Col, Row, Text, type CardProps } from "@vaneui/ui";
import { Svg } from "./_shared";

const CalendarIcon = () => <Svg size={14}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Svg>;

/** A person to talk to: who they are, what the call is for, and a button to book it */
export function BookCall(props: CardProps) {
  return (
    <Card {...props}>
      <Row>
        <Avatar src="/images/avatars/sofia-rossi.svg" name="Sofia Rossi" />
        <Col noGap minW0>
          <Text sm fontSemibold>Sofia Rossi</Text>
          <Text sm secondary>Customer success</Text>
        </Col>
      </Row>
      <Text sm>Want a hand? Book 20 minutes and we set up your first board report together.</Text>
      <Button href="/book-setup-call" wFull><CalendarIcon /> Book a call</Button>
    </Card>
  );
}
