import { Avatar, Card, Col, Container, Grid3, Row, Section, SectionTitle, Text } from "@vaneui/ui";

// Illustrated avatars (CC0). Without the files, Avatar shows the initials.
const face = (file: string) => `/images/avatars/${file}.svg`;

const featured = {
  quote: "We used to spend the first week of every month rebuilding the same revenue spreadsheet. Now the board pack is ready on the first, and we spend that week calling the accounts Fieldnote flags.",
  name: "Maya Okafor",
  role: "VP Finance, Halcyon Labs",
  file: "maya-okafor",
  results: [
    { value: "18%", label: "less churn in two quarters" },
    { value: "6 days", label: "saved every month-end" },
  ],
};

const quotes = [
  { quote: "The churn alert for our own biggest account was humbling. We fixed onboarding the same week.", name: "Jonas Lindqvist", role: "Founder, Brightwave", file: "jonas-lindqvist" },
  { quote: "Cohorts finally match what our billing system says. That alone ended a lot of arguments.", name: "Lucía Fernández", role: "Head of Growth, Orbital Freight", file: "lucia-fernandez" },
  { quote: "Setup took ten minutes. Our investors now get the same numbers we do, as a link.", name: "Ravi Menon", role: "CFO, Kettle & Co", file: "ravi-menon" },
  { quote: "I read one email on Monday morning and know which three accounts to call.", name: "Hannah Weiss", role: "Operations, Lumen Studio", file: "hannah-weiss" },
  { quote: "Forecasts gave our hiring plan a number we could defend in front of the board.", name: "Amara Nwosu", role: "Head of Revenue, Pinecrest Health", file: "amara-nwosu" },
];

function HalcyonLogo() {
  return (
    <Row xs aria-label="Halcyon Labs">
      <Text tag="span" inheritSize>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 12a9 9 0 0 1 18 0z" fill="currentColor" />
          <path d="M3 15.5h18M6 19h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </Text>
      <Text lg fontSerif fontMedium aria-hidden="true">Halcyon Labs</Text>
    </Row>
  );
}

function Person({ name, role, file, lg = false }: { name: string; role: string; file: string; lg?: boolean }) {
  return (
    <Row sm>
      <Avatar md={!lg} lg={lg} src={face(file)} name={name} />
      <Col noGap minW0>
        <Text sm fontMedium>{name}</Text>
        <Text sm secondary>{role}</Text>
      </Col>
    </Row>
  );
}

export function Testimonial() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Col itemsCenter>
            <SectionTitle xl textCenter className="text-balance">Finance teams stopped rebuilding the same spreadsheet</SectionTitle>
            <Text lg secondary textCenter>What the people who read Fieldnote every Monday say about it.</Text>
          </Col>

          <Grid3>
            <Card tag="figure" lg justifyBetween className="col-span-2 row-span-2 max-tablet:col-span-2 max-mobile:col-span-1">
              <Col lg>
                <HalcyonLogo />
                <Text tag="blockquote" xl className="text-balance">&ldquo;{featured.quote}&rdquo;</Text>
              </Col>
              <Col lg>
                <Row xl flexWrap>
                  {featured.results.map((r) => (
                    <Col key={r.label} noGap>
                      <SectionTitle tag="p" lg tabularNums>{r.value}</SectionTitle>
                      <Text sm secondary>{r.label}</Text>
                    </Col>
                  ))}
                </Row>
                <figcaption>
                  <Person name={featured.name} role={featured.role} file={featured.file} lg />
                </figcaption>
              </Col>
            </Card>

            {quotes.map((q) => (
              <Card key={q.name} tag="figure" justifyBetween>
                <Text tag="blockquote">&ldquo;{q.quote}&rdquo;</Text>
                <figcaption>
                  <Person name={q.name} role={q.role} file={q.file} />
                </figcaption>
              </Card>
            ))}
          </Grid3>
        </Col>
      </Container>
    </Section>
  );
}
