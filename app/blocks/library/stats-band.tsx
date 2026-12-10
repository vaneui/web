import { Button, Col, Container, Grid4, PageTitle, Row, Section, SectionTitle, Text } from "@vaneui/ui";

const stats = [
  { value: "$1.9B", label: "revenue tracked every month", note: "Across 2,400 companies in 41 countries." },
  { value: "11 min", label: "to the first dashboard", note: "The median time from connecting billing to a chart." },
  { value: "18%", label: "less churn after a year", note: "The median for teams that act on churn alerts." },
  { value: "4.9", label: "average review score", note: "From 1,200 reviews by finance and growth teams." },
];

export function StatsBand() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Row justifyBetween itemsEnd flexWrap>
            <Col className="max-w-2xl">
              <SectionTitle xl className="text-balance">The numbers behind 2,400 subscription companies</SectionTitle>
              <Text lg secondary>Measured every hour from the billing data our customers connect, not from a survey.</Text>
            </Col>
            <Button href="/report-2026" secondary md>Read the 2026 report</Button>
          </Row>

          <Grid4 divided tabularNums className="max-tablet:grid-cols-2">
            {stats.map((s) => (
              <Col key={s.label} lg padding justifyBetween>
                <PageTitle tag="p" xl>{s.value}</PageTitle>
                <Col xs>
                  <Text fontMedium>{s.label}</Text>
                  <Text sm secondary>{s.note}</Text>
                </Col>
              </Col>
            ))}
          </Grid4>
        </Col>
      </Container>
    </Section>
  );
}
