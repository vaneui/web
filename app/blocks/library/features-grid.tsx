import { Button, Col, Container, Grid3, Icon, Link, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";
import { Bell, ChartPie, FileText, Grid3x3, LayoutDashboard, TrendingUp } from "lucide-react";

const features = [
  {
    title: "Revenue dashboards",
    text: "MRR, ARR, churn and net retention, rebuilt from your billing data every hour.",
    icon: LayoutDashboard,
  },
  {
    title: "Churn alerts",
    text: "A message in your team chat when an account's seats or logins start to slide.",
    icon: Bell,
  },
  {
    title: "Cohorts",
    text: "How each month's new customers keep paying, side by side, a year out.",
    icon: Grid3x3,
  },
  {
    title: "Forecasts",
    text: "Next quarter's revenue from renewals and pipeline, shown as a range you can trust.",
    icon: TrendingUp,
  },
  {
    title: "Segments",
    text: "Split any number by plan, country, company size or the month a customer joined.",
    icon: ChartPie,
  },
  {
    title: "Board reports",
    text: "The monthly pack your investors ask for, ready on the first of every month.",
    icon: FileText,
  },
];

export function FeaturesGrid() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Row justifyBetween itemsEnd flexWrap>
            <Col className="max-w-2xl">
              <SectionTitle xl>Every number your board asks for, already worked out</SectionTitle>
              <Text lg secondary>
                Connect your billing system once. Fieldnote keeps the metrics, the history behind them and the reasons they changed.
              </Text>
            </Col>
            <Button href="/product" secondary md noShrink>See how it works</Button>
          </Row>

          <Grid3 divided>
            {features.map((f) => (
              <Col key={f.title} lg padding>
                <Icon accent filled lg padding><f.icon /></Icon>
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
