import { Avatar, AvatarGroup, Badge, Col, Container, PageTitle, Row, Section, Text } from "@vaneui/ui";
import { ChartColumn, Plug, Users } from "lucide-react";
import { Logo, face } from "./_shared";
import { SignUpForm } from "./sign-up-form";

const perks = [
  { title: "Connected in two clicks", text: "Stripe, Chargebee, Paddle and Recurly. We read your history back to the first invoice.",
    icon: Plug },
  { title: "Every number from day one", text: "MRR, churn, cohorts and a twelve-month forecast, without a spreadsheet.",
    icon: ChartColumn },
  { title: "Bring the whole team", text: "Unlimited seats during the trial, with views for finance, sales and success.",
    icon: Users },
];

const readers = ["maya-okafor", "jonas-lindqvist", "hannah-weiss", "ravi-menon", "amara-nwosu"];

export function SignUp() {
  return (
    <Section tag="main" justifyCenter lg minHDvh>
      <Container itemsStretch>
        <Row xl tabletStack>
          {/* Why sign up: what the trial gives, and who uses it */}
          <Col xl flex1 minW0 tabletWFull>
            <Row sm>
              <Logo />
              <Text lg fontSemibold>Fieldnote</Text>
            </Row>
            <Col>
              <Badge accent>14-day free trial, no card needed</Badge>
              <PageTitle lg>Know your revenue by Monday morning</PageTitle>
              <Text lg secondary className="max-w-lg">Connect your billing and see where growth comes from, and where it leaks, in ten minutes.</Text>
            </Col>
            <Col lg tag="ul">
              {perks.map((p) => (
                <Row key={p.title} tag="li" itemsStart>
                  <Col accent pill itemsCenter justifyCenter noShrink className="size-9"><p.icon size={16} /></Col>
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
