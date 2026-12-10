import { Button, Card, Col, Container, Row, Section, SectionTitle, Text } from "@vaneui/ui";

export function CtaBand() {
  return (
    <Section>
      <Container itemsStretch>
        <Card lg filled itemsCenter>
          <Col itemsCenter className="max-w-2xl">
            <SectionTitle xl textCenter className="text-balance">Bring your team&apos;s work into one place</SectionTitle>
            <Text lg textCenter>Free for teams of up to 5. Set up in minutes, and invite everyone when you are ready.</Text>
          </Col>
          <Row mobileStack mobileWFull>
            <Button href="/signup" md mobileWFull>Start for free</Button>
            <Button href="/sales" md ghost mobileWFull>Talk to sales</Button>
          </Row>
        </Card>
      </Container>
    </Section>
  );
}
