import { Button, Card, Checkbox, Col, Row, Switch, Table, Tbody, Td, Text, Th, Thead, Title, Tr, type CardProps } from "@vaneui/ui";

// Short column heads keep the three checkbox columns narrow enough for a phone
const channels = [
  { label: "Email", name: "email" },
  { label: "Chat", name: "team chat" },
  { label: "App", name: "in-app notice" },
] as const;

// For each event, which channels start checked: email, team chat, in app
const events: { id: string; name: string; text: string; on: [boolean, boolean, boolean] }[] = [
  { id: "churn", name: "Churn risk", text: "An account worth over $500 a month shows risk", on: [true, true, true] },
  { id: "failed", name: "Failed payment", text: "A card is declined or a payment bounces", on: [true, true, true] },
  { id: "plan", name: "Plan change", text: "An upgrade, a downgrade or a cancellation", on: [false, true, true] },
  { id: "summary", name: "Weekly summary", text: "Revenue, churn and the top movers on Monday", on: [true, false, false] },
  { id: "mentions", name: "Mentions", text: "Someone mentions you on a report", on: [true, false, true] },
];

/** Notification settings as a grid: one row per event and a checkbox per channel, with a switch to pause alerts at weekends */
export function NotificationMatrix(props: CardProps) {
  return (
    <Card lg {...props}>
      <Col xs noGap>
        <Title tag="h2">Notifications</Title>
        <Text sm secondary>Pick where each alert reaches you. Team chat posts go to the channel set in Integrations.</Text>
      </Col>

      {/* In a card narrower than the table, the table scrolls sideways and its edges fade */}
      <Row noGap overflowXAuto scrollFade>
        <Table alignMiddle>
          <Thead>
            <Tr>
              <Th><Text srOnly>Event</Text></Th>
              {channels.map((c) => <Th key={c.label} textCenter><Text xs secondary fontMedium whitespaceNowrap textCenter wFull>{c.label}</Text></Th>)}
            </Tr>
          </Thead>
          <Tbody>
            {events.map((e) => (
              <Tr key={e.id}>
                <Th scope="row" className="min-w-32">
                  <Text sm fontMedium>{e.name}</Text>
                  <Text xs secondary fontNormal>{e.text}</Text>
                </Th>
                {channels.map((c, i) => (
                  <Td key={c.label}>
                    <Row justifyCenter>
                      <Checkbox defaultChecked={e.on[i]} aria-label={`${e.name} by ${c.name}`} />
                    </Row>
                  </Td>
                ))}
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Row>

      <Row justifyBetween>
        <Col noGap minW0>
          <Text sm fontMedium id="weekend-pause">Pause at weekends</Text>
          <Text sm secondary>Alerts wait until Monday 8:00, except failed payments.</Text>
        </Col>
        <Switch aria-labelledby="weekend-pause" />
      </Row>

      <Row justifyEnd>
        <Button filled>Save</Button>
      </Row>
    </Card>
  );
}
