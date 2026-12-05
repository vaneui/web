import { useState } from "react";
import { Alert, Button, Card, Col, Container, Input, Row, Section, Text, Title } from "@vaneui/ui";

export function Newsletter() {
  const [email, setEmail] = useState("");
  // Once the form is sent, the success message replaces it
  const [sent, setSent] = useState(false);

  return (
    <Section>
      <Container>
        <Card wFull className="max-w-2xl">
          <Col xs>
            <Title tag="h2">Get the Acme newsletter</Title>
            <Text secondary>One email a month with new features, customer stories and tips. Unsubscribe any time.</Text>
          </Col>
          {sent ? (
            <Alert success polite>
              <Text>Almost done. We sent a link to {email}, open it to confirm.</Text>
            </Alert>
          ) : (
            <Row tag="form" mobileStack itemsStretch onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <Input type="email" name="email" aria-label="Email" placeholder="you@company.com" autoComplete="email" required
                     value={email} onChange={(e) => setEmail(e.target.value)} />
              <Button type="submit" filled noShrink mobileWFull>Subscribe</Button>
            </Row>
          )}
        </Card>
      </Container>
    </Section>
  );
}
