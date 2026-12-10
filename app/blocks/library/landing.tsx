import type { ReactNode } from "react";
import { Avatar, AvatarGroup, Badge, Button, Card, Col, Container, Divider, Grid3, Grid4, Grid6, Icon, IconButton, Img, Link, Menu, MenuItem,
  NavLink, PageTitle, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";

const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
const face = (file: string) => `/images/avatars/${file}.svg`;

function Svg({ size = 18, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

function Brand() {
  return (
    <Row href="/" xs aria-label="Fieldnote home">
      <Logo />
      <Text lg fontSemibold>Fieldnote</Text>
    </Row>
  );
}

const nav = [
  { href: "/product", label: "Product" },
  { href: "/customers", label: "Customers" },
  { href: "/pricing", label: "Pricing" },
  { href: "/docs", label: "Docs" },
];

// Made-up customers with one-color marks, so they follow light and dark mode
const logos: { name: string; mark: ReactNode; word: Record<string, boolean> }[] = [
  { name: "Halcyon Labs", mark: <><path d="M3 12a9 9 0 0 1 18 0z" fill="currentColor" /><path d="M3 15.5h18M6 19h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>, word: { fontSerif: true, fontMedium: true } },
  { name: "Brightwave", mark: <path d="M2 9c3-3 5-3 8 0s5 3 8 0c1-1 2.5-1.5 4-1.5M2 16c3-3 5-3 8 0s5 3 8 0c1-1 2.5-1.5 4-1.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />, word: { fontBold: true, uppercase: true, trackingWide: true } },
  { name: "Kettle & Co", mark: <><path d="M4 9h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="currentColor" /><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>, word: { fontSerif: true, italic: true, fontSemibold: true } },
  { name: "Orbital Freight", mark: <><ellipse cx="12" cy="12" rx="10.5" ry="4.5" transform="rotate(-28 12 12)" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="currentColor" /></>, word: { fontBold: true, trackingTight: true } },
  { name: "Pinecrest Health", mark: <path d="M12 2 5.5 10H9l-5 7h7v5h2v-5h7l-5-7h3.5z" fill="currentColor" />, word: { fontSemibold: true } },
  { name: "Lumen Studio", mark: <path d="M12 2c.8 5.3 4.7 9.2 10 10-5.3.8-9.2 4.7-10 10-.8-5.3-4.7-9.2-10-10 5.3-.8 9.2-4.7 10-10z" fill="currentColor" />, word: { fontMono: true, fontMedium: true } },
];

const features = [
  { title: "Revenue dashboards", text: "MRR, churn and net retention, rebuilt from your billing data every hour.", href: "/product/dashboards", icon: <path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" /> },
  { title: "Churn alerts", text: "A message in your team chat when an account's seats or logins start to slide.", href: "/product/alerts", icon: <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" /> },
  { title: "Forecasts", text: "Next quarter's revenue from renewals and pipeline, shown as a range.", href: "/product/forecasts", icon: <path d="m3 17 6-6 4 4 8-8M15 7h6v6" /> },
];

const customers = [
  { file: "jonas-lindqvist", name: "Jonas Lindqvist" },
  { file: "lucia-fernandez", name: "Lucía Fernández" },
  { file: "ravi-menon", name: "Ravi Menon" },
  { file: "hannah-weiss", name: "Hannah Weiss" },
];

const stats = [
  { value: "$1.9B", label: "revenue tracked every month" },
  { value: "11 min", label: "to the first dashboard" },
  { value: "18%", label: "less churn after a year" },
  { value: "4.9", label: "from 1,200 reviews" },
];

export function Landing() {
  return (
    <Col noGap>
      <Section tag="header" xs borderB>
        <Container itemsStretch>
          <Row justifyBetween>
            <Row xl>
              <Brand />
              <Row tag="nav" aria-label="Main" noGap tabletHide>
                {nav.map((n) => <NavLink key={n.href} href={n.href} secondary wFit>{n.label}</NavLink>)}
              </Row>
            </Row>
            <Row sm>
              <Button href="/signin" ghost secondary tabletHide>Sign in</Button>
              <Button href="/signup" filled>Start free trial</Button>
              <Menu trigger={<IconButton tabletShow ghost secondary aria-label="Open navigation"><Svg><path d="M4 6h16M4 12h16M4 18h16" /></Svg></IconButton>}>
                {nav.map((n) => <MenuItem key={n.href} href={n.href}>{n.label}</MenuItem>)}
                <MenuItem href="/signin">Sign in</MenuItem>
              </Menu>
            </Row>
          </Row>
        </Container>
      </Section>

      <Col noGap tag="main">
        <Section lg>
          <Container itemsStretch>
            <Col xl itemsCenter>
              <Col lg itemsCenter className="max-w-3xl">
                <Badge href="/changelog/forecasts" md><Badge accent filled xs>New</Badge> Forecasts are here</Badge>
                <PageTitle xl textCenter className="text-balance">Know why your revenue moved, not only that it did</PageTitle>
                <Text lg secondary textCenter className="text-balance">
                  Fieldnote reads your billing data and turns every upgrade, downgrade and failed payment into a dashboard the whole team can follow.
                </Text>
                <Row mobileStack mobileWFull>
                  <Button href="/signup" filled md mobileWFull>Start a 14-day trial</Button>
                  <Button href="/demo" secondary md mobileWFull>Book a demo</Button>
                </Row>
              </Col>
              <Card secondary sm wFull className="max-w-6xl">
                <Img src="/images/blocks/fieldnote-dashboard-light.webp" width={1920} height={1200} wFull border shadow
                     alt="The Fieldnote revenue dashboard" className="dark:hidden" />
                <Img src="/images/blocks/fieldnote-dashboard-dark.webp" width={1920} height={1200} wFull border shadow
                     alt="The Fieldnote revenue dashboard" className="hidden dark:block" />
              </Card>
            </Col>
          </Container>
        </Section>

        <Section>
          <Container itemsStretch>
            <Col lg itemsCenter>
              <Text secondary textCenter>Finance and growth teams at 2,400 subscription companies use Fieldnote</Text>
              <Grid6 wFull className="max-tablet:grid-cols-3 max-mobile:grid-cols-2">
                {logos.map((l) => (
                  <Row key={l.name} xs justifyCenter>
                    <Text tag="span" secondary inheritSize><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">{l.mark}</svg></Text>
                    <Text secondary whitespaceNowrap {...l.word}>{l.name}</Text>
                  </Row>
                ))}
              </Grid6>
            </Col>
          </Container>
        </Section>

        <Section lg>
          <Container itemsStretch>
            <Col xl>
              <Col className="max-w-2xl">
                <SectionTitle xl className="text-balance">Every number your board asks for, already worked out</SectionTitle>
                <Text lg secondary>Connect your billing system once. Fieldnote keeps the metrics, the history and the reasons they changed.</Text>
              </Col>
              <Grid3>
                {features.map((f) => (
                  <Card key={f.title} lg>
                    <Icon accent filled lg padding><Svg>{f.icon}</Svg></Icon>
                    <Col xs flex1>
                      <Title>{f.title}</Title>
                      <Text secondary>{f.text}</Text>
                    </Col>
                    <Link href={f.href} sm>Learn about {f.title.toLowerCase()}</Link>
                  </Card>
                ))}
              </Grid3>
            </Col>
          </Container>
        </Section>

        <Section lg secondary>
          <Container itemsStretch>
            <Col xl itemsCenter>
              <Text tag="blockquote" xl textCenter className="max-w-3xl text-balance">
                &ldquo;The board pack is ready on the first of the month, and we spend the week we used to lose to spreadsheets
                calling the accounts Fieldnote flags.&rdquo;
              </Text>
              <Row sm>
                <Avatar md src={face("maya-okafor")} name="Maya Okafor" />
                <Col noGap>
                  <Text sm fontMedium>Maya Okafor</Text>
                  <Text sm secondary>VP Finance, Halcyon Labs</Text>
                </Col>
              </Row>
              <Grid4 divided wFull tabularNums className="max-tablet:grid-cols-2">
                {stats.map((s) => (
                  <Col key={s.label} xs padding itemsCenter>
                    <SectionTitle tag="p" xl>{s.value}</SectionTitle>
                    <Text sm secondary textCenter>{s.label}</Text>
                  </Col>
                ))}
              </Grid4>
            </Col>
          </Container>
        </Section>

        <Section lg>
          <Container itemsStretch>
            <Card data-theme="dark" xl itemsCenter shadow>
              <Col itemsCenter className="max-w-2xl">
                <SectionTitle xl textCenter className="text-balance">Your next board meeting, already prepared</SectionTitle>
                <Text lg secondary textCenter>Connect billing today. Fieldnote rebuilds the last three years before your coffee is done.</Text>
              </Col>
              <Row mobileStack mobileWFull>
                <Button href="/signup" filled md mobileWFull>Start a 14-day trial</Button>
                <Button href="/contact-sales" secondary md mobileWFull>Talk to sales</Button>
              </Row>
              <Row sm>
                <AvatarGroup sm aria-label="Some of our customers">
                  {customers.map((c) => <Avatar key={c.file} src={face(c.file)} name={c.name} />)}
                </AvatarGroup>
                <Text sm secondary>Join 2,400 teams</Text>
              </Row>
            </Card>
          </Container>
        </Section>
      </Col>

      <Section tag="footer" borderT>
        <Container itemsStretch>
          <Col lg>
            <Row justifyBetween flexWrap>
              <Brand />
              <Row tag="nav" aria-label="Footer" flexWrap>
                {["Product", "Pricing", "Docs", "Security", "Privacy", "Terms"].map((l) => (
                  <Link key={l} href={`/${l.toLowerCase()}`} sm secondary noUnderline>{l}</Link>
                ))}
              </Row>
            </Row>
            <Divider />
            <Row justifyBetween flexWrap>
              <Text sm secondary>&copy; 2026 Fieldnote, Inc.</Text>
              <Badge href="/status" success dot>All systems working</Badge>
            </Row>
          </Col>
        </Container>
      </Section>
    </Col>
  );
}
