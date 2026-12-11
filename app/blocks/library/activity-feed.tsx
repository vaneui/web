import { Col, Container, Row, SegmentedControl, SegmentedControlItem, Stack, Text, Title } from "@vaneui/ui";
import { ActivityTimelineCard } from "./activity-timeline";
import { MostActiveCard } from "./most-active";
import { WeekSummaryCard } from "./week-summary";

export function ActivityFeed() {
  return (
    <Col noGap secondary className="min-h-dvh">
      <Container tag="main" primary transparent itemsStretch>
        <Stack lg flexNoWrap>
          <Row justifyBetween itemsEnd flexWrap>
            <Col xs noGap>
              <Title tag="h1" xl>Activity</Title>
              <Text secondary>Everything that moved revenue or the team in the last 3 days.</Text>
            </Col>
            <SegmentedControl aria-label="Show" defaultValue="all">
              <SegmentedControlItem value="all">All</SegmentedControlItem>
              <SegmentedControlItem value="revenue">Revenue</SegmentedControlItem>
              <SegmentedControlItem value="team">Team</SegmentedControlItem>
            </SegmentedControl>
          </Row>

          <Row itemsStart tabletStack>
            <ActivityTimelineCard flex1 minW0 />

            <Col tabletWFull className="w-80">
              <WeekSummaryCard />
              <MostActiveCard />
            </Col>
          </Row>
        </Stack>
      </Container>
    </Col>
  );
}
