import { Button, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ACCENT, tint } from "./_shared";

const steps = [
  { name: "Started a trial", value: 1120 },
  { name: "Connected billing", value: 784 },
  { name: "Invited a teammate", value: 512 },
  { name: "Opened a report", value: 470 },
  { name: "Became a customer", value: 212 },
];
const first = steps[0].value;
// The step that loses the most people
const worst = steps.slice(1).reduce((w, s, i) => (steps[i].value - s.value > w.lost ? { step: s, lost: steps[i].value - s.value } : w),
  { step: steps[1], lost: 0 });

/** A funnel as bars: each step's count and share of the first step, and how many dropped since the step before */
export function FunnelChartCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Title>Trial to paid</Title>
          <Text sm secondary>Trials started in October, followed for 30 days</Text>
        </Col>
        <Col xs noGap itemsEnd>
          <Text xs secondary>Converted</Text>
          <Text lg fontSemibold>{((steps[steps.length - 1].value / first) * 100).toFixed(1)}%</Text>
        </Col>
      </Row>
      <Col sm tag="ol">
        {steps.map((s, i) => {
          const share = (s.value / first) * 100;
          const dropped = i ? steps[i - 1].value - s.value : 0;
          return (
            <Col key={s.name} tag="li" xs>
              <Row justifyBetween itemsBaseline>
                <Text sm>{s.name}</Text>
                <Row sm itemsBaseline>
                  {i > 0 && <Text xs tertiary mobileHide>{dropped.toLocaleString("en-US")} dropped</Text>}
                  <Text sm fontMedium>{s.value.toLocaleString("en-US")}</Text>
                  <Text xs secondary textRight className="w-10">{Math.round(share)}%</Text>
                </Row>
              </Row>
              <svg className="block w-full h-2.5" aria-hidden="true">
                <rect width="100%" height="100%" rx="5" style={{ fill: tint(12) }} />
                <rect width={`${share}%`} height="100%" rx="5" style={{ fill: ACCENT }} />
              </svg>
            </Col>
          );
        })}
      </Col>
      <Row justifyBetween flexWrap>
        <Text xs secondary>Most lost before &ldquo;{worst.step.name.toLowerCase()}&rdquo;: {worst.lost} trials</Text>
        <Button href="/reports/activation" xs ghost>See who dropped</Button>
      </Row>
    </Card>
  );
}
