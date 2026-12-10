import { Avatar, AvatarGroup, Badge, Button, Card, Col, Container, Img, PageTitle, Row, Section, Text } from "@vaneui/ui";

// Illustrated avatars (CC0). Without the files, Avatar shows the initials.
const readers = [
  { name: "Maya Okafor", file: "maya-okafor" },
  { name: "Jonas Lindqvist", file: "jonas-lindqvist" },
  { name: "Lucía Fernández", file: "lucia-fernandez" },
  { name: "Kenji Sato", file: "kenji-sato" },
  { name: "Hannah Weiss", file: "hannah-weiss" },
];

function ArrowRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" />
    </svg>
  );
}

function Stars() {
  return (
    <Text tag="span" warning inheritSize>
      <svg width="88" height="16" viewBox="0 0 88 16" aria-hidden="true">
        {[0, 18, 36, 54, 72].map((x) => (
          <path key={x} transform={`translate(${x} 0)`} fill="currentColor"
                d="M8 1.2l2 4.3 4.7.6-3.4 3.3.8 4.7L8 11.9l-4.1 2.2.8-4.7L1.3 6.1 6 5.5z" />
        ))}
      </svg>
    </Text>
  );
}

export function HeroCentered() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl itemsCenter>
          <Col lg itemsCenter className="max-w-3xl">
            <Badge href="/changelog/forecasts" md>
              <Badge accent filled xs>New</Badge> Forecasts: see next quarter&apos;s revenue today <ArrowRight />
            </Badge>
            <PageTitle xl textCenter className="text-balance">Know why your revenue moved, not only that it did</PageTitle>
            <Text lg secondary textCenter className="text-balance">
              Fieldnote reads your billing data and turns every upgrade, downgrade and failed payment into a
              dashboard the whole team can follow.
            </Text>
            <Row mobileStack mobileWFull>
              <Button href="/signup" filled md mobileWFull>Start a 14-day trial</Button>
              <Button href="/demo" secondary md mobileWFull><PlayIcon /> Watch the 2-minute tour</Button>
            </Row>
            <Row sm flexWrap justifyCenter>
              <AvatarGroup sm aria-label="Some of our customers">
                {readers.map((r) => <Avatar key={r.name} src={`/images/avatars/${r.file}.svg`} name={r.name} />)}
              </AvatarGroup>
              <Col noGap>
                <Stars />
                <Text sm secondary>4.9 from 1,200 finance and growth teams</Text>
              </Col>
            </Row>
          </Col>

          {/* The product picture: a screenshot of the app, with a dark one for dark mode */}
          <Card secondary sm wFull className="max-w-6xl">
            <Img src="/images/blocks/fieldnote-dashboard-light.webp" width={1920} height={1200} wFull border shadow
                 alt="The Fieldnote revenue dashboard: four stat cards, a revenue chart and a customer table" className="dark:hidden" />
            <Img src="/images/blocks/fieldnote-dashboard-dark.webp" width={1920} height={1200} wFull border shadow
                 alt="The Fieldnote revenue dashboard: four stat cards, a revenue chart and a customer table" className="hidden dark:block" />
          </Card>
        </Col>
      </Container>
    </Section>
  );
}
