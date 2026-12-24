import { Button, Card, Col, Container, Grid2, Input, Link, PageTitle, Row, Section, Text, Title } from "@vaneui/ui";
import { Activity, BookText, ListIcon, Search, Tag } from "lucide-react";
import { Navbar } from "./navbar";
import { Footer } from "./footer";

const places = [
  { href: "/docs", title: "Docs", text: "Connect billing, read the metrics and set up alerts.", icon: BookText },
  { href: "/pricing", title: "Pricing", text: "Plans from $49 a month, with a 14-day trial.", icon: Tag },
  { href: "/changelog", title: "Changelog", text: "What we shipped, week by week.", icon: ListIcon },
  { href: "/status", title: "Status", text: "Live uptime for the app, the API and billing sync.", icon: Activity },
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
                <PageTitle lg textCenter className="max-w-2xl">We can&apos;t find that page</PageTitle>
                <Text lg secondary textCenter textBalance className="max-w-xl">
                  The link may be old, or the address has a typo. Search for what you need, or start from one of the pages below.
                </Text>
              </Col>
              <Row tag="form" role="search" mobileStack itemsStretch wFull className="max-w-md" onSubmit={(e) => e.preventDefault()}>
                <Input md type="search" name="q" aria-label="Search Fieldnote" placeholder="Search docs and pages" startSection={<Search size={14} />} />
                <Button md filled type="submit" noShrink mobileWFull>Search</Button>
              </Row>
            </Col>

            <Grid2>
              {places.map((p) => (
                <Card key={p.href} href={p.href} row itemsStart>
                  <Col accent rounded itemsCenter justifyCenter noShrink className="size-10"><p.icon size={18} /></Col>
                  <Col xs noGap>
                    <Title tag="h2">{p.title}</Title>
                    <Text secondary>{p.text}</Text>
                  </Col>
                </Card>
              ))}
            </Grid2>

            <Text sm secondary textCenter wFull textBalance>
              Followed a broken link on our site? <Link href="/contact">Tell us where</Link> and we will fix it.
            </Text>
          </Col>
        </Container>
      </Section>
      <Footer />
    </Col>
  );
}
