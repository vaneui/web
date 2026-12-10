import type { ReactNode } from "react";
import { Avatar, Badge, Button, Card, Col, Container, Input, Label, PageTitle, Row, Section, Text } from "@vaneui/ui";

// One accent hue for the charts: the library's accent fill, or your --seed-accent.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
const SURFACE = "var(--color-bg-raised, var(--color-bg-primary))";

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

// A smooth line through the points (Catmull-Rom as cubic curves)
function smooth(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
}

const MRR = [61, 64, 63, 69, 72, 71, 78, 84, 83, 91, 98, 104];
const PREV = [55, 56, 58, 57, 60, 62, 61, 65, 67, 70, 72, 75];

function MrrChart() {
  const W = 460, H = 240, T = 8, B = 8, x = (i: number) => i * (W / 11), y = (v: number) => T + (H - T - B) * (1 - (v - 40) / 80);
  const now = MRR.map((v, i) => [x(i), y(v)] as [number, number]);
  const prev = PREV.map((v, i) => [x(i), y(v)] as [number, number]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" style={{ overflow: "visible" }} aria-hidden="true">
      <defs>
        <linearGradient id="hero-split-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: ACCENT, stopOpacity: 0.18 }} />
          <stop offset="1" style={{ stopColor: ACCENT, stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="0" x2={W} y1={T + i * ((H - T - B) / 3)} y2={T + i * ((H - T - B) / 3)} stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 4" />
      ))}
      <path d={smooth(prev)} fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.75" strokeDasharray="4 4" />
      <path d={`${smooth(now)} L${W},${H} L0,${H} Z`} fill="url(#hero-split-area)" />
      <path d={smooth(now)} fill="none" style={{ stroke: ACCENT }} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx={x(11)} cy={y(104)} r="5" style={{ fill: SURFACE, stroke: ACCENT }} strokeWidth="2.5" />
    </svg>
  );
}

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
        <MrrChart />
        <Row justifyBetween>
          {["Jan", "Mar", "May", "Jul", "Sep", "Nov"].map((m) => <Text key={m} xs tertiary>{m}</Text>)}
        </Row>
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
    <Section lg>
      <Container itemsStretch>
        <Row tabletStack xl itemsCenter className="tablet:py-16">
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
