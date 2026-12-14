import { Badge, Button, Card, Col, Divider, Row, SectionTitle, Text, Title, type CardProps } from "@vaneui/ui";

export function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }}>
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

export type Plan = {
  name: string; price: string; blurb: string; limit: string; includes: string; features: string[]; cta: string; href: string; popular?: boolean;
};

export const plans: Plan[] = [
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

/** One plan: name, price, the button and what it includes. The popular plan takes the accent tint. */
export function PricingPlan({ plan = plans[1], ...props }: { plan?: Plan } & CardProps) {
  return (
    // primary on the texts keeps them neutral on the accent tint
    <Card lg accent={plan.popular} shadow={plan.popular} {...props}>
      <Col sm>
        <Row justifyBetween>
          <Title primary>{plan.name}</Title>
          {plan.popular && <Badge accent filled>Most popular</Badge>}
        </Row>
        <Text sm secondary>{plan.blurb}</Text>
      </Col>
      <Col xs noGap>
        <Row xs itemsBaseline>
          <SectionTitle tag="p" xl primary tabularNums>{plan.price}</SectionTitle>
          <Text sm secondary>per month</Text>
        </Row>
        <Text sm secondary>{plan.limit}</Text>
      </Col>
      <Button href={plan.href} md wFull filled={plan.popular} accent={plan.popular} secondary={!plan.popular}>{plan.cta}</Button>
      <Divider />
      <Col sm flex1>
        <Text sm primary fontMedium>{plan.includes}</Text>
        {plan.features.map((f) => (
          <Row key={f} xs itemsStart>
            <Text tag="span" accent inheritSize><Check /></Text>
            <Text sm primary>{f}</Text>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
