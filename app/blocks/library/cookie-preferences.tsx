import { useState } from "react";
import { Badge, Button, Col, Label, Modal, ModalBody, ModalCloseButton, ModalFooter, ModalHeader, Row, Switch, Text, Title } from "@vaneui/ui";

const kinds = [
  { id: "necessary", label: "Necessary", text: "Sign-in, security and your workspace settings. The app does not work without them.", locked: true, count: 4 },
  { id: "preferences", label: "Preferences", text: "Your language, theme and the last report you opened.", count: 3 },
  { id: "analytics", label: "Analytics", text: "Counts of visits and clicks, so we know which pages help. No ads, no selling.", count: 2 },
  { id: "marketing", label: "Marketing", text: "Measures our ads on other sites. Off unless you turn it on.", count: 5 },
];

/**
 * The cookie choices: a switch, a note and a count per kind, with the necessary ones always on.
 * `onClose` dismisses the dialog; `onDone` runs when Accept all or Save my choices answers it.
 */
export function CookiePreferencesDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const [allowed, setAllowed] = useState<string[]>(["necessary", "preferences"]);
  const toggle = (id: string) => setAllowed((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  return (
    <Modal lg open={open} onClose={onClose}>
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
                <Col xs>
                  <Row sm>
                    <Text fontMedium>{k.label}</Text>
                    {k.locked && <Badge>Always on</Badge>}
                  </Row>
                  <Text sm secondary>{k.text}</Text>
                  <Text xs tertiary>{k.count} cookies</Text>
                </Col>
                {/* A column one title line tall keeps the switch beside the kind's name */}
                <Col justifyCenter noShrink className="h-6">
                  <Switch checked={k.locked || allowed.includes(k.id)} disabled={k.locked} onChange={() => toggle(k.id)} />
                </Col>
              </Label>
            </Row>
          ))}
        </Col>
      </ModalBody>
      <ModalFooter>
        <Button type="button" secondary onClick={onDone}>Accept all</Button>
        <Button type="button" filled onClick={onDone}>Save my choices</Button>
      </ModalFooter>
    </Modal>
  );
}

/** The dialog over its page: open when the page loads, and the button opens it again */
export function CookiePreferences() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Cookie choices</Button>
      <CookiePreferencesDialog open={open} onClose={() => setOpen(false)} onDone={() => setOpen(false)} />
    </>
  );
}
