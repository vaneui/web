import { Badge, Card, Col, Container, Grid4, Progress, Row, Stack, Text, Title } from "@vaneui/ui";
import { RecordHeader } from "./record-header";

export function PageHeader({ current = "/customers/halcyon-labs" }: { current?: string }) {
  return (
    <Col noGap secondary className="min-h-dvh">
      <RecordHeader current={current} />

      <Container tag="main" primary transparent itemsStretch>
        <Stack flexNoWrap noPadding className="p-6 max-mobile:p-4">
          <Grid4 tabularNums className="max-tablet:grid-cols-2">
            <Card>
              <Text sm secondary>Recurring revenue</Text>
              <Title tag="p" xl>$4,800</Title>
              <Row xs flexWrap><Badge success>+$600</Badge><Text xs tertiary className="flex-1 min-w-28">since the upgrade in Oct</Text></Row>
            </Card>
            <Card>
              <Text sm secondary>Seats in use</Text>
              <Title tag="p" xl>82 of 100</Title>
              <Progress xs accent value={82} aria-label="Seats in use" />
            </Card>
            <Card>
              <Text sm secondary>Health score</Text>
              <Title tag="p" xl>92</Title>
              <Row xs flexWrap><Badge success dot>Healthy</Badge><Text xs tertiary className="flex-1 min-w-20">up 4 this month</Text></Row>
            </Card>
            <Card>
              <Text sm secondary>Renews</Text>
              <Title tag="p" xl>Mar 14</Title>
              <Text xs tertiary>Annual plan, invoice sent 30 days before</Text>
            </Card>
          </Grid4>
        </Stack>
      </Container>
    </Col>
  );
}
