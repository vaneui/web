import { Avatar, AvatarGroup, Badge, Col, Container, PageTitle, Row, Section, Text } from "@vaneui/ui";
import { Logo, Svg, face } from "./_shared";
import { SignUpForm } from "./sign-up-form";

const perks = [
  { title: "Connected in two clicks", text: "Stripe, Chargebee, Paddle and Recurly. We read your history back to the first invoice.",
    icon: <Svg><path d="M9 7V3M15 7V3M6 7h12v4a6 6 0 0 1-12 0zM12 17v4" /></Svg> },
  { title: "Every number from day one", text: "MRR, churn, cohorts and a twelve-month forecast, without a spreadsheet.",
    icon: <Svg><path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" /></Svg> },
  { title: "Bring the whole team", text: "Unlimited seats during the trial, with views for finance, sales and success.",
    icon: <Svg><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" /></Svg> },
];

const readers = ["maya-okafor", "jonas-lindqvist", "hannah-weiss", "ravi-menon", "amara-nwosu"];

export function SignUp() {
  return (
    <Section tag="main" justifyCenter lg className="min-h-dvh">
      <Container itemsStretch>
        <Row itemsCenter xl tabletStack>
          {/* Why sign up: what the trial gives, and who uses it */}
          <Col xl flex1 minW0 tabletWFull>
            <Row sm>
              <Logo />
              <Text lg fontSemibold>Fieldnote</Text>
            </Row>
            <Col>
              <Badge accent wFit>14-day free trial, no card needed</Badge>
              <PageTitle lg>Know your revenue by Monday morning</PageTitle>
              <Text lg secondary className="max-w-lg">Connect your billing and see where growth comes from, and where it leaks, in ten minutes.</Text>
            </Col>
            <Col lg tag="ul">
              {perks.map((p) => (
                <Row key={p.title} tag="li" itemsStart>
                  <Col accent pill itemsCenter justifyCenter noShrink className="size-9">{p.icon}</Col>
                  <Col xs noGap className="max-w-md">
                    <Text fontSemibold>{p.title}</Text>
                    <Text sm secondary>{p.text}</Text>
                  </Col>
                </Row>
              ))}
            </Col>
            <Row flexWrap>
              <AvatarGroup sm aria-label="Some of our customers">
                {readers.map((r) => <Avatar key={r} src={face(r)} name={r.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")} />)}
              </AvatarGroup>
              <Text sm secondary>Used by 1,200 finance and growth teams</Text>
            </Row>
          </Col>

          {/* The form */}
          <SignUpForm tabletWFull className="w-[440px]" />
        </Row>
      </Container>
    </Section>
  );
}
