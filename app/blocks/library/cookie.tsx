import { useState } from "react";
import { Badge, Button, Card, Col, Label, Link, Modal, ModalBody, ModalCloseButton, ModalFooter, ModalHeader, Row, Section, Switch, Text,
  Title } from "@vaneui/ui";

const kinds = [
  { id: "necessary", label: "Necessary", text: "Sign-in, security and your workspace settings. The app does not work without them.", locked: true, count: 4 },
  { id: "preferences", label: "Preferences", text: "Your language, theme and the last report you opened.", count: 3 },
  { id: "analytics", label: "Analytics", text: "Counts of visits and clicks, so we know which pages help. No ads, no selling.", count: 2 },
  { id: "marketing", label: "Marketing", text: "Measures our ads on other sites. Off unless you turn it on.", count: 5 },
];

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
  const [allowed, setAllowed] = useState<string[]>(["necessary", "preferences"]);
  if (answered) return null;

  const toggle = (id: string) => setAllowed((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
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

      <Modal open={choicesOpen} onClose={() => setChoicesOpen(false)} className="max-w-lg">
        <ModalHeader>
          <Col xs noGap>
            <Title>Cookie choices</Title>
            <Text sm secondary>Change them any time under Settings, Privacy.</Text>
          </Col>
          <ModalCloseButton />
        </ModalHeader>
        <ModalBody>
          <Col noGap>
            {kinds.map((k, i) => (
              <Row key={k.id} paddingY borderT={i > 0}>
                <Label row justifyBetween itemsStart flex1>
                <Col xs noGap>
                  <Row sm>
                    <Text fontMedium>{k.label}</Text>
                    {k.locked && <Badge>Always on</Badge>}
                  </Row>
                  <Text sm secondary>{k.text}</Text>
                  <Text xs tertiary>{k.count} cookies</Text>
                </Col>
                  <Switch checked={k.locked || allowed.includes(k.id)} disabled={k.locked} onChange={() => toggle(k.id)} />
                </Label>
              </Row>
            ))}
          </Col>
        </ModalBody>
        <ModalFooter>
          <Button type="button" secondary onClick={close}>Accept all</Button>
          <Button type="button" filled onClick={close}>Save my choices</Button>
        </ModalFooter>
      </Modal>
    </Section>
  );
}
