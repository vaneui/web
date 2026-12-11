import { Card, Col, Row, Switch, Text, Title } from "@vaneui/ui";

const alerts = [
  { id: "summary", title: "Weekly summary", text: "Revenue, churn and the top movers, every Monday at 8:00.", on: true },
  { id: "churn", title: "Churn alerts", text: "When an account worth more than $500 a month shows risk.", on: true },
  { id: "mentions", title: "Mentions and comments", text: "When someone mentions you on a report.", on: true },
  { id: "product", title: "Product updates", text: "New features and changes, about once a month.", on: false },
];

/** A switch per email alert, each with a title and one line on when it is sent */
export function EmailAlertsCard() {
  return (
    <Card lg>
      <Col xs noGap>
        <Title tag="h2">Email alerts</Title>
        <Text secondary>Pick what reaches your inbox. Alerts in the app stay on.</Text>
      </Col>
      <Col noGap divided>
        {alerts.map((a) => (
          <Row key={a.id} justifyBetween paddingY>
            <Col noGap minW0>
              <Text sm fontMedium id={`alert-${a.id}`}>{a.title}</Text>
              <Text sm secondary>{a.text}</Text>
            </Col>
            <Switch aria-labelledby={`alert-${a.id}`} defaultChecked={a.on} />
          </Row>
        ))}
      </Col>
    </Card>
  );
}
