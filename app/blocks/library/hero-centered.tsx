import { Avatar, AvatarGroup, Badge, Button, Card, Col, Container, Img, PageTitle, Row, Section, Text } from "@vaneui/ui";
import { ArrowRight, Play, Star } from "lucide-react";

// Illustrated avatars (CC0). Without the files, Avatar shows the initials.
const readers = [
  { name: "Maya Okafor", file: "maya-okafor" },
  { name: "Jonas Lindqvist", file: "jonas-lindqvist" },
  { name: "Lucía Fernández", file: "lucia-fernandez" },
  { name: "Kenji Sato", file: "kenji-sato" },
  { name: "Hannah Weiss", file: "hannah-weiss" },
];

function Stars() {
  return (
    <Text tag="span" warning inlineFlex itemsCenter className="h-6 gap-0.5">
      {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={16} fill="currentColor" strokeWidth={0} />)}
    </Text>
  );
}

export function HeroCentered() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl itemsCenter>
          <Col lg itemsCenter className="max-w-3xl">
            <Badge href="/changelog/forecasts" md whitespaceNormal>
              <Badge accent filled xs>New</Badge> Forecasts: see next quarter&apos;s revenue today <ArrowRight size={14} />
            </Badge>
            <PageTitle xl textCenter>Know why your revenue moved, not only that it did</PageTitle>
            <Text lg secondary textCenter textBalance>
              Fieldnote reads your billing data and turns every upgrade, downgrade and failed payment into a
              dashboard the whole team can follow.
            </Text>
            <Row mobileStack mobileWFull>
              <Button href="/signup" filled md mobileWFull>Start a 14-day trial</Button>
              <Button href="/demo" secondary md mobileWFull><Play size={14} fill="currentColor" strokeWidth={0} /> Watch the 2-minute tour</Button>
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
                 alt="The Fieldnote revenue dashboard: four stat cards, a revenue chart and a customer table" hidden className="dark:block" />
          </Card>
        </Col>
      </Container>
    </Section>
  );
}
