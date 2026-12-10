import { Avatar, Badge, Button, Card, Col, Container, Divider, Grid3, PageTitle, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }}>
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

const plans = [
  {
    name: "Starter",
    price: "$41",
    blurb: "For young companies tracking their first numbers.",
    limit: "Up to $50k in monthly revenue",
    includes: "What you get",
    features: ["MRR, churn and retention dashboards", "One billing source", "A weekly email summary", "Help from the community"],
    cta: "Start a free trial",
    href: "/signup?plan=starter",
  },
  {
    name: "Growth",
    price: "$124",
    blurb: "For teams that report to a board every month.",
    limit: "Up to $500k in monthly revenue",
    includes: "Everything in Starter, plus",
    features: ["Churn alerts in your team chat", "Cohorts and segments", "Forecasts for the next 4 quarters", "Board reports with comments", "Five data sources"],
    cta: "Start a free trial",
    href: "/signup?plan=growth",
    popular: true,
  },
  {
    name: "Scale",
    price: "$332",
    blurb: "For finance teams with many products and currencies.",
    limit: "Up to $5M in monthly revenue",
    includes: "Everything in Growth, plus",
    features: ["Several companies and currencies", "Sync to your data warehouse", "Single sign-on and an audit log", "Answers within 4 hours"],
    cta: "Start a free trial",
    href: "/signup?plan=scale",
  },
];

const always = ["Unlimited seats", "14-day trial, no card", "Your data exported any time", "Cancel in one click"];

export function Pricing() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Col itemsCenter>
            <PageTitle lg textCenter className="text-balance">Pay for the revenue you track, not the seats you add</PageTitle>
            <Text lg secondary textCenter className="max-w-2xl text-balance">
              Every plan has unlimited seats, so the whole company can read the numbers. Prices are per month, billed yearly.
            </Text>
          </Col>

          <Grid3 itemsStretch className="max-tablet:grid-cols-1">
            {plans.map((p) => (
              // The popular plan takes the accent tint; primary keeps its text neutral
              <Card key={p.name} lg accent={p.popular} shadow={p.popular}>
                <Col sm>
                  <Row justifyBetween>
                    <Title primary>{p.name}</Title>
                    {p.popular && <Badge accent filled>Most popular</Badge>}
                  </Row>
                  <Text sm secondary>{p.blurb}</Text>
                </Col>
                <Col xs noGap>
                  <Row xs itemsBaseline>
                    <SectionTitle tag="p" xl primary tabularNums>{p.price}</SectionTitle>
                    <Text sm secondary>per month</Text>
                  </Row>
                  <Text sm secondary>{p.limit}</Text>
                </Col>
                <Button href={p.href} md wFull filled={p.popular} accent={p.popular} secondary={!p.popular}>{p.cta}</Button>
                <Divider />
                <Col sm flex1>
                  <Text sm primary fontMedium>{p.includes}</Text>
                  {p.features.map((f) => (
                    <Row key={f} xs itemsStart>
                      <Text tag="span" accent inheritSize><Check /></Text>
                      <Text sm primary>{f}</Text>
                    </Row>
                  ))}
                </Col>
              </Card>
            ))}
          </Grid3>

          <Card lg>
            <Row justifyBetween tabletStack itemsStretch>
              <Row lg itemsStart mobileStack>
                <Avatar lg src="/images/avatars/kenji-sato.svg" name="Kenji Sato" />
                <Col xs>
                  <Title>Enterprise</Title>
                  <Text secondary className="max-w-xl">
                    Over $5M a month, custom contracts or your own data region? Kenji and the team set up a plan
                    with a named analyst and a review every quarter.
                  </Text>
                </Col>
              </Row>
              <Row sm noShrink mobileStack itemsStretch>
                <Button href="/enterprise" secondary md mobileWFull>Read about Enterprise</Button>
                <Button href="/contact-sales" filled md mobileWFull>Talk to sales</Button>
              </Row>
            </Row>
          </Card>

          <Row lg flexWrap justifyCenter>
            {always.map((a) => (
              <Row key={a} xs>
                <Text tag="span" success inheritSize><Check /></Text>
                <Text sm secondary>{a}</Text>
              </Row>
            ))}
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
