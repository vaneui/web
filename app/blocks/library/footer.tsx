import { Badge, Button, Col, Container, Divider, Grid4, IconButton, Input, Label, Link, Row, Section, Text } from "@vaneui/ui";
import { Rss } from "lucide-react";
import { Logo } from "./_shared";

const columns = [
  { title: "Product", links: [["Dashboards", "/product/dashboards"], ["Churn alerts", "/product/alerts"], ["Forecasts", "/product/forecasts"], ["Board reports", "/product/reports"], ["Integrations", "/integrations"], ["Pricing", "/pricing"]] },
  { title: "Resources", links: [["Docs", "/docs"], ["API reference", "/docs/api"], ["Revenue Notes", "/notes"], ["Benchmarks 2026", "/report-2026"], ["Changelog", "/changelog"]] },
  { title: "Company", links: [["About", "/about"], ["Customers", "/customers"], ["Careers", "/careers"], ["Press kit", "/press"], ["Contact", "/contact"]] },
  { title: "Trust", links: [["Security", "/security"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Data processing", "/dpa"], ["Status", "/status"]] },
];

// Company marks, which lucide-react does not have
function XMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

function LinkedInMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function YouTubeMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

const social = [
  { label: "Fieldnote on X", href: "https://x.com/", icon: XMark },
  { label: "Fieldnote on LinkedIn", href: "https://www.linkedin.com/", icon: LinkedInMark },
  { label: "Fieldnote on YouTube", href: "https://www.youtube.com/", icon: YouTubeMark },
  { label: "Revenue Notes feed", href: "/notes/feed.xml", icon: Rss },
];

export function Footer() {
  return (
    <Section tag="footer" lg borderT>
      <Container itemsStretch>
        <Col xl>
          <Row xl itemsStart tabletStack>
            <Col lg noShrink tabletWFull className="w-80 max-desktop:w-72">
              <Col>
                <Row href="/" xs aria-label="Fieldnote home">
                  <Logo />
                  <Text lg fontSemibold>Fieldnote</Text>
                </Row>
                <Text secondary>Revenue analytics for subscription companies. Built in Lisbon and Porto.</Text>
              </Col>
              <form action="/subscribe">
                <Col sm>
                  <Text sm fontMedium>Revenue Notes, every other Tuesday</Text>
                  <Row sm>
                    <Label srOnly flex1>
                      Email
                      <Input type="email" name="email" autoComplete="email" required placeholder="you@company.com" />
                    </Label>
                    <Button type="submit" filled noShrink>Subscribe</Button>
                  </Row>
                </Col>
              </form>
            </Col>

            <Grid4 flex1 wFull className="max-tablet:grid-cols-4 max-mobile:grid-cols-2">
              {columns.map((c) => (
                <Col key={c.title} tag="nav" aria-label={c.title}>
                  <Text sm fontMedium>{c.title}</Text>
                  <Col sm>
                    {c.links.map(([label, href]) => (
                      <Link key={href} href={href} sm secondary noUnderline>{label}</Link>
                    ))}
                  </Col>
                </Col>
              ))}
            </Grid4>
          </Row>

          <Divider />

          <Row justifyBetween flexWrap>
            <Row flexWrap>
              <Text sm secondary>&copy; 2026 Fieldnote, Inc.</Text>
              <Badge href="/status" success dot>All systems working</Badge>
            </Row>
            <Row xs>
              {social.map((s) => (
                <IconButton key={s.href} href={s.href} ghost secondary aria-label={s.label}><s.icon size={18} /></IconButton>
              ))}
            </Row>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
