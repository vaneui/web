import { Button, Card, Col, Container, Grid2, Input, Link, PageTitle, Row, Section, Text, Title } from "@vaneui/ui";
import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { SearchIcon, Svg } from "./_shared";

const places = [
  { href: "/docs", title: "Docs", text: "Connect billing, read the metrics and set up alerts.", icon: <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7" /> },
  { href: "/pricing", title: "Pricing", text: "Plans from $49 a month, with a 14-day trial.", icon: <path d="M3 12V4h8l10 10-8 8zM7.5 7.5h.01" /> },
  { href: "/changelog", title: "Changelog", text: "What we shipped, week by week.", icon: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /> },
  { href: "/status", title: "Status", text: "Live uptime for the app, the API and billing sync.", icon: <path d="M3 12h4l3-8 4 16 3-8h4" /> },
];

export function NotFound() {
  return (
    <Col noGap>
      <Navbar current="" />
      <Section tag="main" lg>
        <Container itemsStretch>
          <Col xl>
            <Col lg itemsCenter className="py-12 max-mobile:py-4">
              <Col itemsCenter>
                <Text fontMono fontSemibold accent>Error 404</Text>
                <PageTitle lg textCenter className="max-w-2xl text-balance">We can&apos;t find that page</PageTitle>
                <Text lg secondary textCenter className="max-w-xl text-balance">
                  The link may be old, or the address has a typo. Search for what you need, or start from one of the pages below.
                </Text>
              </Col>
              <Row tag="form" role="search" mobileStack itemsStretch className="w-full max-w-md" onSubmit={(e) => e.preventDefault()}>
                <Input md type="search" name="q" aria-label="Search Fieldnote" placeholder="Search docs and pages" startSection={<SearchIcon />} />
                <Button md filled type="submit" noShrink mobileWFull>Search</Button>
              </Row>
            </Col>

            <Grid2 className="max-mobile:grid-cols-1">
              {places.map((p) => (
                <Card key={p.href} href={p.href} row itemsStart>
                  <Col accent rounded itemsCenter justifyCenter noShrink className="size-10"><Svg size={18}>{p.icon}</Svg></Col>
                  <Col xs noGap>
                    <Title tag="h2">{p.title}</Title>
                    <Text secondary>{p.text}</Text>
                  </Col>
                </Card>
              ))}
            </Grid2>

            <Text sm secondary textCenter wFull className="text-balance">
              Followed a broken link on our site? <Link href="/contact">Tell us where</Link> and we will fix it.
            </Text>
          </Col>
        </Container>
      </Section>
      <Footer />
    </Col>
  );
}
