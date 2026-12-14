import { Badge, Col, Container, Link, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";
import { CodeWindow } from "./code-window";

const steps = [
  { title: "Create a key", text: "Settings, then API keys. Keys are read-only unless you ask for more." },
  { title: "Install the library", text: "Or skip it and call the API from any language." },
  { title: "Send your first event", text: "It shows up on the dashboard within a minute." },
];

const guides = [
  { href: "/docs/quickstart", label: "Quickstart" },
  { href: "/docs/events", label: "Event reference" },
  { href: "/docs/api", label: "API reference" },
];

export function Install() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Row xl itemsCenter tabletStack>
          <Col xl flex1 minW0 wFull>
            <Col>
              <SectionTitle xl className="text-balance">Send revenue events from your own app</SectionTitle>
              <Text lg secondary>
                Billing data covers most of it. For trials, usage and anything your billing system never sees, one call does the rest.
              </Text>
            </Col>
            <Col tag="ol" lg>
              {steps.map((s, i) => (
                <Row key={s.title} tag="li" itemsStart>
                  <Badge accent tabularNums>{i + 1}</Badge>
                  <Col xs noGap>
                    <Title sm tag="h3">{s.title}</Title>
                    <Text secondary>{s.text}</Text>
                  </Col>
                </Row>
              ))}
            </Col>
            <Row flexWrap>
              {guides.map((g) => <Link key={g.href} href={g.href}>{g.label}</Link>)}
            </Row>
          </Col>

          <CodeWindow flex1 minW0 wFull />
        </Row>
      </Container>
    </Section>
  );
}
