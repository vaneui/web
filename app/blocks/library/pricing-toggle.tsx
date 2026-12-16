import { Fragment, useState } from "react";
import { Badge, Button, Card, Col, Container, Row, Section, SectionTitle, SegmentedControl, SegmentedControlItem, Table, Tbody,
  Td, Text, Th, Thead, Title, Tr } from "@vaneui/ui";

type Billing = "monthly" | "yearly";

const plans = [
  { name: "Starter", monthly: 49, yearly: 41, href: "/signup?plan=starter" },
  { name: "Growth", monthly: 149, yearly: 124, href: "/signup?plan=growth", popular: true },
  { name: "Scale", monthly: 399, yearly: 332, href: "/signup?plan=scale" },
];

// true = included, false = not included, a string = the plan's limit
const groups: { name: string; rows: [string, (boolean | string)[]][] }[] = [
  {
    name: "Metrics",
    rows: [
      ["Tracked monthly revenue", ["$50k", "$500k", "$5M"]],
      ["MRR, churn and retention dashboards", [true, true, true]],
      ["Cohorts and segments", [false, true, true]],
      ["Forecasts", [false, "4 quarters", "8 quarters"]],
    ],
  },
  {
    name: "Alerts and reports",
    rows: [
      ["Churn alerts in your team chat", [false, true, true]],
      ["Board reports with comments", [false, true, true]],
      ["Email summaries", ["Weekly", "Daily", "Daily"]],
    ],
  },
  {
    name: "Data",
    rows: [
      ["Billing and CRM sources", ["1", "5", "Unlimited"]],
      ["Sync to your data warehouse", [false, false, true]],
      ["Several companies and currencies", [false, false, true]],
    ],
  },
  {
    name: "Security and support",
    rows: [
      ["Single sign-on and audit log", [false, false, true]],
      ["Support", ["Community", "Chat", "Answers in 4 hours"]],
    ],
  },
];

function Mark({ value }: { value: boolean | string }) {
  if (typeof value === "string") return <Text sm>{value}</Text>;
  return value ? (
    <Text tag="span" accent inheritSize>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 12 5 5 9-10" />
      </svg>
      <Text tag="span" srOnly>Included</Text>
    </Text>
  ) : (
    <Text tag="span" tertiary inheritSize>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M7 12h10" />
      </svg>
      <Text tag="span" srOnly>Not included</Text>
    </Text>
  );
}

export function PricingToggle() {
  const [billing, setBilling] = useState<Billing>("yearly");

  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Row justifyBetween itemsEnd flexWrap>
            <Col className="max-w-2xl">
              <SectionTitle xl>Compare plans</SectionTitle>
              <Text lg secondary>Every plan has unlimited seats and a 14-day trial. Pay yearly and two months are free.</Text>
            </Col>
            <Row sm>
              <SegmentedControl md aria-label="Billing period" value={billing} onChange={(e) => setBilling(e.target.value as Billing)}>
                <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
                <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
              </SegmentedControl>
              <Badge success>2 months free</Badge>
            </Row>
          </Row>

          {/* Below 768px the table scrolls inside its card (a tab stop, so a keyboard can scroll it) and the
              edges fade; the feature column stays readable. row makes the fade run along the scroll */}
          <Card noPadding relative row overflowXAuto scrollFade tabIndex={0} role="region" aria-label="Plan comparison">
            <Table md alignMiddle tabularNums className="min-w-[680px]">
              <Thead>
                <Tr>
                  <Th className="w-[34%]"><Text tag="span" srOnly>Feature</Text></Th>
                  {plans.map((p) => (
                    <Th key={p.name} className="w-[22%]">
                      <Col xs paddingY gapSm>
                        <Row xs>
                          <Title>{p.name}</Title>
                          {p.popular && <Badge accent filled>Popular</Badge>}
                        </Row>
                        <Row xs itemsBaseline>
                          <SectionTitle tag="p" lg>${billing === "yearly" ? p.yearly : p.monthly}</SectionTitle>
                          <Text sm secondary>per month</Text>
                        </Row>
                        <Text xs secondary>{billing === "yearly" ? `$${(p.yearly * 12).toLocaleString("en-US")} billed yearly` : "Billed monthly"}</Text>
                        <Button href={p.href} wFull filled={p.popular} secondary={!p.popular}>Start a free trial</Button>
                      </Col>
                    </Th>
                  ))}
                </Tr>
              </Thead>
              <Tbody>
                {groups.map((g) => (
                  <Fragment key={g.name}>
                    <Tr>
                      <Th colSpan={4} scope="colgroup" className="pt-6">
                        <Text sm fontSemibold>{g.name}</Text>
                      </Th>
                    </Tr>
                    {g.rows.map(([feature, values]) => (
                      <Tr key={feature}>
                        <Th scope="row"><Text sm secondary>{feature}</Text></Th>
                        {values.map((v, i) => <Td key={plans[i].name}><Mark value={v} /></Td>)}
                      </Tr>
                    ))}
                  </Fragment>
                ))}
              </Tbody>
            </Table>
          </Card>
        </Col>
      </Container>
    </Section>
  );
}
