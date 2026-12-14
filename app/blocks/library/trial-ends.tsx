import { Button, Card, Col, Divider, Progress, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { Svg } from "./_shared";

const built = [
  { value: "3", label: "reports" },
  { value: "14", label: "alerts" },
  { value: "9", label: "readers" },
];

const ClockIcon = () => <Svg size={20}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;

/** The end of a free trial: days left as a bar, what the team built so far, and the plan buttons */
export function TrialEnds({ daysLeft = 3, ...props }: { daysLeft?: number } & CardProps) {
  const total = 14;
  return (
    <Card lg {...props}>
      <Row itemsStart>
        <Col accent rounded itemsCenter justifyCenter noShrink className="size-10"><ClockIcon /></Col>
        <Col xs>
          <Title tag="h2">Your trial ends in {daysLeft} days</Title>
          <Text sm secondary>Pick a plan by Dec 17 to keep your reports, alerts and the history Fieldnote rebuilt.</Text>
        </Col>
      </Row>

      <Col xs>
        <Row justifyBetween tabularNums>
          <Text sm secondary>Day {total - daysLeft} of {total}</Text>
          <Text sm secondary>{daysLeft} left</Text>
        </Row>
        <Progress sm accent value={((total - daysLeft) / total) * 100} aria-label="Trial days used" />
      </Col>

      <Divider />
      <Col xs>
        <Text sm fontMedium>Your team so far</Text>
        <Row tabularNums divided>
          {built.map((b, i) => (
            <Col key={b.label} noGap flex1 paddingX={i > 0}>
              <Text lg fontSemibold>{b.value}</Text>
              <Text xs secondary>{b.label}</Text>
            </Col>
          ))}
        </Row>
      </Col>

      <Row sm flexWrap>
        <Button href="/billing/plans" filled>Choose a plan</Button>
        <Button href="/contact-sales" ghost secondary>Ask for more time</Button>
      </Row>
    </Card>
  );
}
