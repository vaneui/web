import { useState } from "react";
import { Button, Card, Col, Link, Row, Section, Text, Title } from "@vaneui/ui";
import { Cookie } from "lucide-react";
import { CookiePreferencesDialog } from "./cookie-preferences";

export function CookieConsent() {
  const [answered, setAnswered] = useState(false);
  const [choicesOpen, setChoicesOpen] = useState(false);
  if (answered) return null;

  const close = () => { setChoicesOpen(false); setAnswered(true); };

  return (
    <Section fixed pointerEventsNone className="bottom-0 z-40">
      <Card tag="section" aria-labelledby="cookie-title" lg shadow wFull pointerEventsAuto className="max-w-md">
        <Row itemsStart>
          <Col accent pill itemsCenter justifyCenter noShrink className="size-10"><Cookie size={20} /></Col>
          <Col xs>
            <Title id="cookie-title" tag="h2">A few cookies, your choice</Title>
            <Text secondary>
              Some keep Fieldnote working. Others show us which pages help, and those stay off until you say yes.{" "}
              <Link href="/legal/cookies">Read the cookie policy</Link>
            </Text>
          </Col>
        </Row>
        <Row justifyBetween flexWrap>
          <Button ghost secondary onClick={() => setChoicesOpen(true)}>Choose cookies</Button>
          <Row sm>
            <Button onClick={close}>Reject all</Button>
            <Button onClick={close}>Accept all</Button>
          </Row>
        </Row>
      </Card>

      <CookiePreferencesDialog open={choicesOpen} onClose={() => setChoicesOpen(false)} onDone={close} />
    </Section>
  );
}
