import { Col, Container, Divider, Link, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";
import { MailIcon, Svg } from "./_shared";
import { ContactForm } from "./contact-form";

const LifebuoyIcon = () => <Svg><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><path d="m5.6 5.6 3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6" /></Svg>;
const PressIcon = () => <Svg><path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5" /></Svg>;
const PinIcon = () => <Svg size={14}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Svg>;
const ClockIcon = () => <Svg size={14}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;

const channels = [
  { icon: <MailIcon />, title: "Sales", text: "Plans, trials, invoices and custom contracts.", email: "sales@fieldnote.app" },
  { icon: <LifebuoyIcon />, title: "Support", text: "Within 4 hours on Scale, within a working day on the other plans.", email: "help@fieldnote.app" },
  { icon: <PressIcon />, title: "Press", text: "Interviews, data for a story and our logos.", email: "press@fieldnote.app" },
];

/** A contact page body: who to write to for what, the office, and the sales form beside them */
export function Contact({ titleTag = "h2" }: { titleTag?: "h1" | "h2" }) {
  return (
    <Section lg>
      <Container itemsStretch>
        <Row xl itemsStart tabletStack>
          <Col xl flex1 minW0 wFull>
            <Col>
              <SectionTitle tag={titleTag} xl className="text-balance">Talk to the people who build Fieldnote</SectionTitle>
              <Text lg secondary>Every message reaches a person on the team in Lisbon or Porto, not a ticket queue.</Text>
            </Col>

            <Col lg tag="ul" aria-label="Ways to reach us">
              {channels.map((c) => (
                <Row key={c.title} tag="li" itemsStart>
                  <Col accent rounded itemsCenter justifyCenter noShrink className="size-10">{c.icon}</Col>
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
                <Text tag="span" secondary><PinIcon /></Text>
                <Text sm secondary>Rua da Prata 80, 3rd floor, 1100-420 Lisboa, Portugal</Text>
              </Row>
              <Row xs itemsStart>
                <Text tag="span" secondary><ClockIcon /></Text>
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
