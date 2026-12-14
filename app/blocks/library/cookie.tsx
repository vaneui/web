import { useState } from "react";
import { Button, Card, Col, Link, Row, Section, Text, Title } from "@vaneui/ui";
import { CookiePreferencesDialog } from "./cookie-preferences";

function CookieIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.5A9 9 0 1 1 11.5 3a3 3 0 0 0 3.5 3.5 3 3 0 0 0 3.5 3.5 3 3 0 0 0 2.5 2.5z" />
      <path d="M8.5 9.5h.01M15.5 15h.01M9.5 15.5h.01M12 12h.01" strokeWidth="3" />
    </svg>
  );
}

export function CookieConsent() {
  const [answered, setAnswered] = useState(false);
  const [choicesOpen, setChoicesOpen] = useState(false);
  if (answered) return null;

  const close = () => { setChoicesOpen(false); setAnswered(true); };

  return (
    <Section fixed pointerEventsNone className="bottom-0 z-40">
      <Card tag="section" aria-labelledby="cookie-title" lg shadow wFull pointerEventsAuto className="max-w-md">
        <Row itemsStart>
          <Col accent pill itemsCenter justifyCenter noShrink className="size-10"><CookieIcon /></Col>
          <Col xs>
            <Title id="cookie-title" tag="h2">A few cookies, your choice</Title>
            <Text secondary>
              Some keep Fieldnote working. Others show us which pages help, and those stay off until you say yes.{" "}
              <Link href="/legal/cookies">Read the cookie policy</Link>
            </Text>
          </Col>
        </Row>
        <Row justifyBetween flexWrap>
          <Button type="button" ghost secondary onClick={() => setChoicesOpen(true)}>Choose cookies</Button>
          <Row sm>
            <Button type="button" onClick={close}>Reject all</Button>
            <Button type="button" onClick={close}>Accept all</Button>
          </Row>
        </Row>
      </Card>

      <CookiePreferencesDialog open={choicesOpen} onClose={() => setChoicesOpen(false)} onDone={close} />
    </Section>
  );
}
