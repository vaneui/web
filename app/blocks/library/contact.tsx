import { Col, Container, Divider, Link, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";
import { Clock, LifeBuoy, Mail, MapPin, Newspaper } from "lucide-react";
import { ContactForm } from "./contact-form";


const channels = [
  { icon: Mail, title: "Sales", text: "Plans, trials, invoices and custom contracts.", email: "sales@fieldnote.app" },
  { icon: LifeBuoy, title: "Support", text: "Within 4 hours on Scale, within a working day on the other plans.", email: "help@fieldnote.app" },
  { icon: Newspaper, title: "Press", text: "Interviews, data for a story and our logos.", email: "press@fieldnote.app" },
];

/** A contact page body: who to write to for what, the office, and the sales form beside them */
export function Contact({ titleTag = "h2" }: { titleTag?: "h1" | "h2" }) {
  return (
    <Section lg>
      <Container itemsStretch>
        <Row xl itemsStart tabletStack>
          <Col xl flex1 minW0 wFull>
            <Col>
              <SectionTitle tag={titleTag} xl>Talk to the people who build Fieldnote</SectionTitle>
              <Text lg secondary>Every message reaches a person on the team in Lisbon or Porto, not a ticket queue.</Text>
            </Col>

            <Col lg tag="ul" aria-label="Ways to reach us">
              {channels.map((c) => (
                <Row key={c.title} tag="li" itemsStart>
                  <Col accent rounded itemsCenter justifyCenter noShrink className="size-10"><c.icon size={16} /></Col>
                  <Col xs noGap minW0>
                    <Title sm tag="h3">{c.title}</Title>
                    <Text sm secondary>{c.text}</Text>
                    <Text sm><Link href={`mailto:${c.email}`}>{c.email}</Link></Text>
                  </Col>
                </Row>
              ))}
            </Col>

            <Divider />

            <Col sm>
              <Title sm tag="h3">Lisbon office</Title>
              <Row xs itemsStart>
                <Text tag="span" secondary><MapPin size={14} /></Text>
                <Text sm secondary>Rua da Prata 80, 3rd floor, 1100-420 Lisboa, Portugal</Text>
              </Row>
              <Row xs itemsStart>
                <Text tag="span" secondary><Clock size={14} /></Text>
                <Text sm secondary>Monday to Friday, 9:00 to 18:00 Lisbon time</Text>
              </Row>
            </Col>
          </Col>

          <ContactForm flex1 minW0 wFull />
        </Row>
      </Container>
    </Section>
  );
}
