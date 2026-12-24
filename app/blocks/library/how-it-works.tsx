import type { ReactNode } from "react";
import { Badge, Button, Card, Col, Container, Divider, Grid3, Progress, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";
import { TrendingUp } from "lucide-react";
import { Logo } from "./_shared";

// A lettered mark in the source's own color, like the integration cards
function Source({ letter, color, name, children }: { letter: string; color: string; name: string; children: ReactNode }) {
  return (
    <Row sm justifyBetween>
      <Row sm>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <rect width="24" height="24" rx="6" fill={color} />
          <text x="12" y="16.5" textAnchor="middle" fontSize="12" fontWeight="600" fill="white">{letter}</text>
        </svg>
        <Text sm fontMedium>{name}</Text>
      </Row>
      {children}
    </Row>
  );
}

function ConnectPanel() {
  return (
    <Col sm>
      <Source letter="S" color="#5b6b8c" name="Stripe"><Badge success dot>Connected</Badge></Source>
      <Divider />
      <Source letter="C" color="#b4693f" name="Chargebee"><Button xs secondary>Connect</Button></Source>
    </Col>
  );
}

function RebuildPanel() {
  return (
    <Col sm>
      <Row justifyBetween tabularNums>
        <Text sm fontMedium>Rebuilding 24 months</Text>
        <Text sm secondary>68%</Text>
      </Row>
      <Progress sm accent value={68} aria-label="History rebuilt" />
      <Row justifyBetween tabularNums>
        <Text xs secondary>18,240 invoices</Text>
        <Text xs secondary>412 refunds</Text>
      </Row>
    </Col>
  );
}

function EmailPanel() {
  return (
    <Col sm>
      <Row sm>
        <Logo size={24} />
        <Col noGap minW0>
          <Text sm fontMedium truncate>Your Monday numbers</Text>
          <Text xs secondary>Fieldnote, 8:00</Text>
        </Col>
      </Row>
      <Divider />
      <Row justifyBetween tabularNums>
        <Text sm secondary>MRR</Text>
        <Row xs>
          <Text sm fontMedium>$482,310</Text>
          <Text tag="span" xs success inlineFlex><TrendingUp size={12} /></Text>
        </Row>
      </Row>
      <Row justifyBetween>
        <Text sm secondary>Accounts to call</Text>
        <Badge warning>3</Badge>
      </Row>
    </Col>
  );
}

const steps = [
  { title: "Connect billing", time: "2 minutes", text: "Sign in to your billing system. Fieldnote reads invoices, refunds and plan changes and never writes back.", panel: <ConnectPanel /> },
  { title: "Fieldnote rebuilds your history", time: "About 4 minutes", text: "Every invoice since your first customer becomes MRR, churn and cohorts, in each currency you bill in.", panel: <RebuildPanel /> },
  { title: "Read one email on Monday", time: "Every week", text: "What moved, why, and the accounts worth a call this week. The whole team gets it, at no cost per seat.", panel: <EmailPanel /> },
];

/** Three numbered steps, each with a small live picture of what happens in it */
export function HowItWorks() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Col itemsCenter>
            <SectionTitle xl textCenter>From billing data to a Monday email in ten minutes</SectionTitle>
            <Text lg secondary textCenter textBalance className="max-w-2xl">No spreadsheet to clean first and no analyst to hire. Three steps, and the first two run once.</Text>
          </Col>

          <Grid3 tag="ol" lg itemsStretch className="max-tablet:grid-cols-1">
            {steps.map((s, i) => (
              <Col tag="li" key={s.title} lg>
                {/* The panels are pictures of the product: inert keeps them out of the tab order and away from screen readers */}
                <Card secondary justifyCenter inert className="min-h-52 max-tablet:min-h-0">
                  <Card sm>{s.panel}</Card>
                </Card>
                <Col sm>
                  <Row sm>
                    <Badge accent filled tabularNums>{i + 1}</Badge>
                    <Text sm secondary>{s.time}</Text>
                  </Row>
                  <Title>{s.title}</Title>
                  <Text secondary>{s.text}</Text>
                </Col>
              </Col>
            ))}
          </Grid3>
        </Col>
      </Container>
    </Section>
  );
}
