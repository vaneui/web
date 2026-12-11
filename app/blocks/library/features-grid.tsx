import type { ReactNode } from "react";
import { Button, Col, Container, Grid3, Icon, Link, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const features = [
  {
    title: "Revenue dashboards",
    text: "MRR, ARR, churn and net retention, rebuilt from your billing data every hour.",
    icon: <path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" />,
  },
  {
    title: "Churn alerts",
    text: "A message in your team chat when an account's seats or logins start to slide.",
    icon: <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" />,
  },
  {
    title: "Cohorts",
    text: "How each month's new customers keep paying, side by side, a year out.",
    icon: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><path d="M14 17.5h7M17.5 14v7" /></>,
  },
  {
    title: "Forecasts",
    text: "Next quarter's revenue from renewals and pipeline, shown as a range you can trust.",
    icon: <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />,
  },
  {
    title: "Segments",
    text: "Split any number by plan, country, company size or the month a customer joined.",
    icon: <><circle cx="12" cy="12" r="9" /><path d="M12 3v9l6.4 6.4" /></>,
  },
  {
    title: "Board reports",
    text: "The monthly pack your investors ask for, ready on the first of every month.",
    icon: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5" />,
  },
];

export function FeaturesGrid() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Row justifyBetween itemsEnd flexWrap>
            <Col className="max-w-2xl">
              <SectionTitle xl className="text-balance">Every number your board asks for, already worked out</SectionTitle>
              <Text lg secondary>
                Connect your billing system once. Fieldnote keeps the metrics, the history behind them and the reasons they changed.
              </Text>
            </Col>
            <Button href="/product" secondary md noShrink>See how it works</Button>
          </Row>

          <Grid3 divided>
            {features.map((f) => (
              <Col key={f.title} lg padding>
                <Icon accent filled lg padding>
                  <Glyph>{f.icon}</Glyph>
                </Icon>
                <Col xs>
                  <Title>{f.title}</Title>
                  <Text secondary>{f.text}</Text>
                </Col>
              </Col>
            ))}
          </Grid3>

          <Row sm flexWrap justifyCenter>
            <Text secondary>Works with your billing system, CRM and data warehouse.</Text>
            <Link href="/integrations">See the 40 integrations</Link>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
