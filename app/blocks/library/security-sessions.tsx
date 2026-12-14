import { useState } from "react";
import { Badge, Button, Card, Col, Divider, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { Svg } from "./_shared";

type Session = { id: string; device: "laptop" | "phone"; name: string; place: string; active: string; current?: boolean };

const initial: Session[] = [
  { id: "s1", device: "laptop", name: "Chrome on macOS", place: "Lisbon, Portugal", active: "Now", current: true },
  { id: "s2", device: "phone", name: "Safari on iPhone", place: "Lisbon, Portugal", active: "1 hour ago" },
  { id: "s3", device: "laptop", name: "Firefox on Windows", place: "Porto, Portugal", active: "Dec 9" },
  { id: "s4", device: "laptop", name: "Edge on Windows", place: "Madrid, Spain", active: "Nov 21" },
];

const ShieldIcon = () => <Svg size={20}><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z" /><path d="m9 12 2 2 4-4" /></Svg>;
const LaptopIcon = () => <Svg><rect x="4" y="5" width="16" height="11" rx="1.5" /><path d="M2 19h20" /></Svg>;
const PhoneIcon = () => <Svg><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></Svg>;

/** Account security: two-step sign-in status with backup codes, then every signed-in device with a sign-out button each */
export function SecuritySessions(props: CardProps) {
  const [sessions, setSessions] = useState(initial);
  const others = sessions.filter((s) => !s.current).length;

  return (
    <Card lg {...props}>
      <Col xs noGap>
        <Title tag="h2">Security</Title>
        <Text sm secondary>How you sign in, and where you are signed in now.</Text>
      </Col>

      <Row itemsStart flexWrap>
        <Row itemsStart flex1 minW0 className="min-w-56">
          <Col success rounded itemsCenter justifyCenter noShrink className="size-10"><ShieldIcon /></Col>
          <Col xs minW0>
            <Row xs flexWrap>
              <Text sm fontMedium>Two-step sign-in</Text>
              <Badge success dot>On</Badge>
            </Row>
            <Text sm secondary>A code from your authenticator app after your password. 8 of 10 backup codes left.</Text>
          </Col>
        </Row>
        <Button secondary noShrink>Show backup codes</Button>
      </Row>

      <Divider />

      <Col sm>
        <Row justifyBetween>
          <Text sm fontMedium>Signed-in devices</Text>
          <Text sm secondary aria-live="polite" tabularNums>{sessions.length} devices</Text>
        </Row>
        <Col tag="ul" noGap divided>
          {sessions.map((s) => (
            <Row tag="li" key={s.id} sm paddingY justifyBetween>
              <Row sm minW0>
                <Text tag="span" secondary inlineFlex>{s.device === "phone" ? <PhoneIcon /> : <LaptopIcon />}</Text>
                <Col xs minW0>
                  <Row xs flexWrap>
                    <Text sm>{s.name}</Text>
                    {s.current ? <Badge success>This device</Badge> : null}
                  </Row>
                  <Text xs secondary>{s.place}, {s.current ? "active now" : `last active ${s.active}`}</Text>
                </Col>
              </Row>
              {s.current ? null : (
                <Button xs ghost secondary noShrink aria-label={`Sign out ${s.name} in ${s.place}`}
                        onClick={() => setSessions((all) => all.filter((x) => x.id !== s.id))}>Sign out</Button>
              )}
            </Row>
          ))}
        </Col>
      </Col>

      <Row>
        <Button danger disabled={others === 0} onClick={() => setSessions((all) => all.filter((x) => x.current))}>
          Sign out of all other devices
        </Button>
      </Row>
    </Card>
  );
}
