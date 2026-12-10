import { Accordion, AccordionItem, Avatar, Button, Card, Col, Container, Row, Section, SectionTitle, Text } from "@vaneui/ui";

const faqs = [
  { q: "Which billing systems does Fieldnote read from?", a: "The common subscription billing systems, plus CSV files and a REST API for anything else. Most teams connect in under ten minutes with read-only access." },
  { q: "How far back does the history go?", a: "As far as your billing data does. On the first sync Fieldnote rebuilds every month since your first invoice, so your charts start with your real history." },
  { q: "Who can see the numbers?", a: "Everyone you invite, with a role: viewers read dashboards, editors build reports, admins manage sources and billing. Seats are unlimited on every plan." },
  { q: "How do churn alerts decide an account is at risk?", a: "They watch seat usage, logins, failed payments and plan changes for each account, and flag the ones that move the way churned accounts did before they left." },
  { q: "Where is our data stored?", a: "In the EU or the US, chosen when you create the workspace. It is encrypted at rest and in transit, and you can export or delete all of it at any time." },
  { q: "What happens when the trial ends?", a: "Nothing is charged until you pick a plan. If you do not, the workspace becomes read-only for 30 days and then is deleted." },
];

export function Faq() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Row xl itemsStart tabletStack>
          <Col lg noShrink className="w-96 max-tablet:w-full">
            <Col>
              <SectionTitle xl className="text-balance">Questions finance teams ask before they connect billing</SectionTitle>
              <Text lg secondary>The short answers. The security page and the docs have the long ones.</Text>
            </Col>
            <Card>
              <Row sm>
                <Avatar md src="/images/avatars/sofia-rossi.svg" name="Sofia Rossi" />
                <Col noGap>
                  <Text sm fontMedium>Sofia Rossi</Text>
                  <Text sm secondary>Customer success</Text>
                </Col>
              </Row>
              <Text secondary>Still not sure Fieldnote fits? Book 20 minutes and Sofia will walk through your own data with you.</Text>
              <Button href="/book-a-call" secondary wFull>Book a call with Sofia</Button>
            </Card>
          </Col>
          <Col flex1 minW0 wFull>
            <Accordion>
              {faqs.map((f, i) => (
                <AccordionItem key={f.q} title={f.q} defaultOpen={i === 0}>
                  <Text secondary>{f.a}</Text>
                </AccordionItem>
              ))}
            </Accordion>
          </Col>
        </Row>
      </Container>
    </Section>
  );
}
