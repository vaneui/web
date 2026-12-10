import { Col, Container, Grid4, Section, SectionTitle, Text, Title } from "@vaneui/ui";

const stats = [
  { value: "12,000+", label: "teams plan their work in Acme" },
  { value: "99.98%", label: "uptime over the last 12 months" },
  { value: "4.8/5", label: "average rating from 2,300 reviews" },
  { value: "35", label: "countries, with support in 9 languages" },
];

export function StatsBand() {
  return (
    <Section>
      <Container itemsStretch>
        <Col xl>
          <Col className="max-w-2xl">
            <SectionTitle xl className="text-balance">Teams of every size run on Acme</SectionTitle>
            <Text lg secondary>From five-person startups to companies with offices in a dozen countries.</Text>
          </Col>
          <Grid4 lg className="max-tablet:grid-cols-2">
            {stats.map((s) => (
              <Col key={s.value} xs borderT paddingY>
                <Title xl tag="p" className="tabular-nums">{s.value}</Title>
                <Text secondary>{s.label}</Text>
              </Col>
            ))}
          </Grid4>
        </Col>
      </Container>
    </Section>
  );
}
