import type { ReactNode } from "react";
import { Avatar, Badge, Button, Card, Col, Container, Input, Label, PageTitle, Row, Section, Text } from "@vaneui/ui";
import { AreaChart } from "@vaneui/charts";

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const Check = () => <Text tag="span" success inheritSize><Svg size={14}><path d="m5 12 5 5 9-10" /></Svg></Text>;
const UpIcon = () => <Svg size={12}><path d="m3 17 6-6 4 4 8-8M15 7h6v6" /></Svg>;
const BellIcon = () => <Svg size={14}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" /></Svg>;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MRR = [61000, 64000, 63000, 69000, 72000, 71000, 78000, 84000, 83000, 91000, 98000, 104200];
const mrr = MONTHS.map((month, i) => ({ month, mrr: MRR[i] }));

const perks = ["14-day trial", "No credit card", "Set up in 10 minutes"];


/** The product picture, made of real components: a revenue card with an alert and a retention card over its corners */
function ProductCollage() {
  return (
    <Col relative flex1 minW0 wFull>
      <Card lg shadow className="tablet:ml-12 tablet:mr-8">
        <Row>
          <Col xs noGap>
            <Text sm secondary>Monthly recurring revenue</Text>
            <Row sm>
              <Text xl fontSemibold tabularNums>$104,200</Text>
              <Badge success><UpIcon /> 6.3%</Badge>
            </Row>
          </Col>
        </Row>
        <AreaChart data={mrr} x="month" series={[{ key: "mrr", label: "MRR" }]} noYAxis height={200}
                   format={{ style: "currency", currency: "USD", notation: "compact" }} aria-label="Monthly recurring revenue, last 12 months" />
      </Card>

      {/* Below 1024px the alert sits under the chart instead of over its corner, and the retention card hides below 1280px */}
      <Card sm shadow absolute tabletHide className="left-0 -bottom-10 w-72">
        <Row sm itemsStart>
          <Avatar sm src="/images/avatars/jonas-lindqvist.svg" name="Jonas Lindqvist" />
          <Col xs noGap minW0>
            <Row xs><Text tag="span" danger inheritSize><BellIcon /></Text><Text sm fontMedium>Brightwave moved to Pro</Text></Row>
            <Text sm secondary>MRR down $640. Seats used fell 41% over 30 days.</Text>
          </Col>
        </Row>
      </Card>
      <Card sm shadow absolute desktopHide className="right-0 -top-10 w-48">
        <Text sm secondary>Net retention</Text>
        <Row sm>
          <Text xl fontSemibold tabularNums>112%</Text>
          <Badge success><UpIcon /> 3 pts</Badge>
        </Row>
      </Card>
      <Card sm tabletShow>
        <Row sm itemsStart>
          <Avatar sm src="/images/avatars/jonas-lindqvist.svg" name="Jonas Lindqvist" />
          <Col xs noGap minW0>
            <Text sm fontMedium>Brightwave moved to Pro</Text>
            <Text sm secondary>MRR down $640 this month.</Text>
          </Col>
        </Row>
      </Card>
    </Col>
  );
}

export function HeroSplit() {
  return (
    <Section xl>
      <Container itemsStretch>
        <Row tabletStack xl itemsCenter>
          <Col lg flex1 minW0 wFull>
            <Col>
              <PageTitle xl className="text-balance">Catch churn a month before it hits revenue</PageTitle>
              <Text lg secondary>
                Fieldnote watches seat usage, logins and failed payments for every account, and tells you which
                customers are about to downgrade while there is still time to call them.
              </Text>
            </Col>
            <form action="/signup">
              <Col sm>
              <Row mobileStack itemsStretch>
                <Label srOnly flex1>
                  Work email
                  <Input md type="email" name="email" autoComplete="email" required placeholder="you@company.com" />
                </Label>
                <Button type="submit" filled md noShrink mobileWFull>Start free trial</Button>
              </Row>
              <Row flexWrap>
                {perks.map((p) => (
                  <Row key={p} xs><Check /><Text sm secondary>{p}</Text></Row>
                ))}
              </Row>
              </Col>
            </form>
          </Col>
          <ProductCollage />
        </Row>
      </Container>
    </Section>
  );
}
