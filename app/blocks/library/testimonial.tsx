import { Avatar, Blockquote, Col, Container, Row, Section, Text } from "@vaneui/ui";

export function Testimonial() {
  return (
    <Section lg>
      <Container>
        <Col tag="figure" xl itemsCenter className="max-w-3xl">
          <Text tag="div" xl fontBold tertiary>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 20V4l16 16V4" />
            </svg>{" "}
            Northwind
          </Text>
          <Blockquote xl fontMedium textCenter noBorder className="text-balance">
            &ldquo;We moved four tools into Acme in one week. Planning went from an hour to twenty minutes, and nobody
            asks where a spec lives any more.&rdquo;
          </Blockquote>
          <Row tag="figcaption">
            <Avatar name="Ana Diaz" />
            <Col noGap>
              <Text fontSemibold>Ana Diaz</Text>
              <Text sm secondary>Head of Product, Northwind</Text>
            </Col>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
