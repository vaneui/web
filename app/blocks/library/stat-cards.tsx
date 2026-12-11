import { Col, Grid3, Grid4, Row, SegmentedControl, SegmentedControlItem, Stack, Text, Title } from "@vaneui/ui";
import { StatBarsCard } from "./stat-bars";
import { StatComparisonCard } from "./stat-comparison";
import { StatGaugeCard } from "./stat-gauge";
import { StatGoalCard } from "./stat-goal";
import { StatGroupCard } from "./stat-group";
import { StatMoversCard } from "./stat-movers";
import { StatSplitCard } from "./stat-split";
import { StatTrendCard } from "./stat-trend";

export function StatCards() {
  return (
    <Col noGap secondary className="min-h-dvh">
      <Stack lg flexNoWrap primary transparent tabularNums>
        <Row justifyBetween itemsEnd flexWrap>
          <Col xs noGap>
            <Title tag="h1" xl>Overview</Title>
            <Text secondary>December 1 to 10, compared with the same days in November.</Text>
          </Col>
          <SegmentedControl aria-label="Period" defaultValue="month">
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
            <SegmentedControlItem value="month">Month</SegmentedControlItem>
            <SegmentedControlItem value="quarter">Quarter</SegmentedControlItem>
          </SegmentedControl>
        </Row>

        <Grid4 className="max-tablet:grid-cols-2">
          <StatTrendCard />
          <StatGoalCard />
          <StatBarsCard />
          <StatComparisonCard />
        </Grid4>

        <Grid3 className="max-tablet:grid-cols-1">
          <StatSplitCard />
          <StatGaugeCard />
          <StatMoversCard />
        </Grid3>

        <StatGroupCard />
      </Stack>
    </Col>
  );
}
