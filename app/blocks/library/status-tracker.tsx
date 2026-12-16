import { Badge, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { StatusTracker, type StatusTrackerItem } from "@vaneui/charts";

const DAYS = 60;
// The day each problem happened, counted back from today (0)
const sources: { name: string; detail: string; late: number[]; failed: number[] }[] = [
  { name: "Stripe", detail: "Billing, every 15 minutes", late: [41], failed: [] },
  { name: "HubSpot", detail: "CRM, every hour", late: [3, 4, 22], failed: [2] },
  { name: "Snowflake", detail: "Warehouse, nightly", late: [], failed: [] },
];
// The tracker's states, named for a sync: they show in its tooltip and its data table
const words = { success: "On time", warning: "Late", danger: "Failed" };

function daysOf(source: (typeof sources)[number]): StatusTrackerItem[] {
  return Array.from({ length: DAYS }, (_, i) => {
    const ago = DAYS - 1 - i;
    const status = source.failed.includes(ago) ? "danger" : source.late.includes(ago) ? "warning" : "success";
    return { label: ago === 0 ? "Today" : ago === 1 ? "Yesterday" : `${ago} days ago`, status };
  });
}

/** A row of day blocks per data source, green, amber or red, with the share of days it synced on time */
export function StatusTrackerCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Title>Data sync</Title>
          <Text sm secondary>The last 60 days, a block a day: green on time, amber late, red failed</Text>
        </Col>
        <Badge warning dot>HubSpot is 2 hours behind</Badge>
      </Row>
      <Col lg>
        {sources.map((s, i) => {
          const days = daysOf(s);
          const onTime = (days.filter((d) => d.status === "success").length / DAYS) * 100;
          return (
            <Col key={s.name} xs>
              <Row justifyBetween itemsBaseline>
                <Row xs itemsBaseline minW0>
                  <Text sm fontMedium>{s.name}</Text>
                  <Text xs tertiary truncate>{s.detail}</Text>
                </Row>
                <Text sm secondary whitespaceNowrap noShrink>{onTime.toFixed(1)}% on time</Text>
              </Row>
              <StatusTracker sm data={days} strings={words} noXAxis={i < sources.length - 1}
                             aria-label={`${s.name} sync, last ${DAYS} days`} />
            </Col>
          );
        })}
      </Col>
    </Card>
  );
}
