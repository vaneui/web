import type { ReactNode } from "react";
import { Badge, Button, Col, Container, Divider, Grid4, IconButton, Input, Label, Link, Row, Section, Text } from "@vaneui/ui";

const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect width="28" height="28" rx="7" style={{ fill: ACCENT }} />
      <path d="M8 18.5 L12 13.5 L15.5 16.5 L20 9.5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const columns = [
  { title: "Product", links: [["Dashboards", "/product/dashboards"], ["Churn alerts", "/product/alerts"], ["Forecasts", "/product/forecasts"], ["Board reports", "/product/reports"], ["Integrations", "/integrations"], ["Pricing", "/pricing"]] },
  { title: "Resources", links: [["Docs", "/docs"], ["API reference", "/docs/api"], ["Revenue Notes", "/notes"], ["Benchmarks 2026", "/report-2026"], ["Changelog", "/changelog"]] },
  { title: "Company", links: [["About", "/about"], ["Customers", "/customers"], ["Careers", "/careers"], ["Press kit", "/press"], ["Contact", "/contact"]] },
  { title: "Trust", links: [["Security", "/security"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Data processing", "/dpa"], ["Status", "/status"]] },
];

const social = [
  { label: "Fieldnote on X", href: "https://x.com/", icon: <path d="m4 4 16 16M20 4 4 20" /> },
  { label: "Fieldnote on LinkedIn", href: "https://www.linkedin.com/", icon: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></> },
  { label: "Fieldnote on YouTube", href: "https://www.youtube.com/", icon: <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" /></> },
  { label: "Revenue Notes feed", href: "/notes/feed.xml", icon: <path d="M5 4a15 15 0 0 1 15 15M5 10a9 9 0 0 1 9 9M5 17a2 2 0 0 1 2 2" /> },
];

export function Footer() {
  return (
    <Section tag="footer" lg borderT>
      <Container itemsStretch>
        <Col xl>
          <Row xl itemsStart tabletStack>
            <Col lg noShrink className="w-80 max-tablet:w-full">
              <Col>
                <Row href="/" xs aria-label="Fieldnote home">
                  <Logo />
                  <Text lg fontSemibold>Fieldnote</Text>
                </Row>
                <Text secondary>Revenue analytics for subscription companies. Built in Lisbon and Toronto.</Text>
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
                <IconButton key={s.href} href={s.href} ghost secondary aria-label={s.label}><Svg>{s.icon}</Svg></IconButton>
              ))}
            </Row>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
