import { Button, Col, Container, Row, Section, SectionTitle, Text } from "@vaneui/ui";
import { QuoteCard, quotes } from "./quote-card";

/** A wall of customer quotes in columns, under a title and the average rating */
export function TestimonialWall() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Col itemsCenter>
            <SectionTitle xl textCenter>What 1,900 finance teams say on a Monday</SectionTitle>
            <Text lg secondary textCenter textBalance>
              Reviews from the people who read Fieldnote every week. Rated 4.8 out of 5 from 312 reviews.
            </Text>
          </Col>

          {/* Columns let each quote keep its own height; a card never splits across two columns */}
          <Col block className="columns-3 max-tablet:columns-2 max-mobile:columns-1">
            {quotes.map((q) => (
              <QuoteCard key={q.name} quote={q} marginB className="break-inside-avoid" />
            ))}
          </Col>

          <Row justifyCenter>
            <Button href="/customers" secondary md>Read the customer stories</Button>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
