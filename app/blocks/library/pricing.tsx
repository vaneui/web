import { Avatar, Button, Card, Col, Container, PageTitle, Row, Section, Text, Title } from "@vaneui/ui";
import { Check } from "lucide-react";
import { PricingPlan, plans } from "./pricing-plan";

const always = ["Unlimited seats", "14-day trial, no card", "Your data exported any time", "Cancel in one click"];

export function Pricing() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Col itemsCenter>
            <PageTitle lg textCenter>Pay for the revenue you track, not the seats you add</PageTitle>
            <Text lg secondary textCenter textBalance>
              Every plan has unlimited seats, so the whole company can read the numbers. Prices are per month, billed yearly.
            </Text>
          </Col>

          <Row tabletStack itemsStretch>
            {plans.map((p) => <PricingPlan key={p.name} plan={p} flex1 />)}
          </Row>

          <Card lg>
            <Row justifyBetween tabletStack itemsStretch>
              <Row lg itemsStart mobileStack>
                <Avatar lg src="/images/avatars/kenji-sato.svg" name="Kenji Sato" />
                <Col xs>
                  <Title>Enterprise</Title>
                  <Text secondary>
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
                <Text as="span" success inheritSize><Check size={16} style={{ marginTop: 2 }} /></Text>
                <Text sm secondary>{a}</Text>
              </Row>
            ))}
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
