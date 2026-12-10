import type { ReactNode } from "react";
import { Col, Container, Grid6, Link, Row, Section, Text } from "@vaneui/ui";

// Made-up companies. Each mark is one color (currentColor), so the logos follow light and dark mode,
// and each wordmark has its own type, the way real logos differ.
const logos: { name: string; mark: ReactNode; word: Record<string, boolean> }[] = [
  {
    name: "Halcyon Labs",
    mark: <><path d="M3 12a9 9 0 0 1 18 0z" fill="currentColor" /><path d="M3 15.5h18M6 19h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>,
    word: { fontSerif: true, fontMedium: true },
  },
  {
    name: "Brightwave",
    mark: <path d="M2 9c3-3 5-3 8 0s5 3 8 0c1-1 2.5-1.5 4-1.5M2 16c3-3 5-3 8 0s5 3 8 0c1-1 2.5-1.5 4-1.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />,
    word: { fontBold: true, uppercase: true, trackingWide: true },
  },
  {
    name: "Kettle & Co",
    mark: <><path d="M4 9h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="currentColor" /><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>,
    word: { fontSerif: true, italic: true, fontSemibold: true },
  },
  {
    name: "Orbital Freight",
    mark: <><ellipse cx="12" cy="12" rx="10.5" ry="4.5" transform="rotate(-28 12 12)" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="currentColor" /></>,
    word: { fontBold: true, trackingTight: true },
  },
  {
    name: "Pinecrest Health",
    mark: <path d="M12 2 5.5 10H9l-5 7h7v5h2v-5h7l-5-7h3.5z" fill="currentColor" />,
    word: { fontSemibold: true },
  },
  {
    name: "Lumen Studio",
    mark: <path d="M12 2c.8 5.3 4.7 9.2 10 10-5.3.8-9.2 4.7-10 10-.8-5.3-4.7-9.2-10-10 5.3-.8 9.2-4.7 10-10z" fill="currentColor" />,
    word: { fontMono: true, fontMedium: true },
  },
];

function CompanyLogo({ name, mark, word }: (typeof logos)[number]) {
  return (
    <Row xs noShrink>
      <Text tag="span" secondary inheritSize><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">{mark}</svg></Text>
      <Text secondary whitespaceNowrap {...word}>{name}</Text>
    </Row>
  );
}

export function LogoCloud() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col lg itemsCenter>
          <Text secondary textCenter className="text-balance">
            Finance and growth teams at 2,400 subscription companies start their week in Fieldnote
          </Text>
          <Grid6 divided wFull className="max-tablet:grid-cols-3 max-mobile:grid-cols-2" aria-label="Customers">
            {logos.map((logo) => (
              <Row key={logo.name} lg paddingY justifyCenter>
                <CompanyLogo {...logo} />
              </Row>
            ))}
          </Grid6>
          <Row sm flexWrap justifyCenter>
            <Text sm secondary>Halcyon Labs cut churn by 18% in two quarters.</Text>
            <Link href="/customers/halcyon-labs" sm>Read their story</Link>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
