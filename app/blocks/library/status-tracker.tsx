import { Badge, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { DANGER, LegendItem, SUCCESS, WARNING } from "./_charts";

type Day = "ok" | "late" | "failed";
const DAYS = 60;
// The day each problem happened, counted back from today (0)
const sources: { name: string; detail: string; late: number[]; failed: number[] }[] = [
  { name: "Stripe", detail: "Billing, every 15 minutes", late: [41], failed: [] },
  { name: "HubSpot", detail: "CRM, every hour", late: [3, 4, 22], failed: [2] },
  { name: "Snowflake", detail: "Warehouse, nightly", late: [], failed: [] },
];
const fill: Record<Day, string> = { ok: SUCCESS, late: WARNING, failed: DANGER };
const words: Record<Day, string> = { ok: "synced on time", late: "synced late", failed: "sync failed" };

function dayOf(source: (typeof sources)[number], ago: number): Day {
  if (source.failed.includes(ago)) return "failed";
  return source.late.includes(ago) ? "late" : "ok";
}

/** A row of day bars per data source, green, amber or red, with the share of days it synced on time */
export function StatusTrackerCard(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Title>Data sync</Title>
          <Text sm secondary>Each bar is one day, the last 60 days</Text>
        </Col>
        <Badge warning dot>HubSpot is 2 hours behind</Badge>
      </Row>
      <Col lg>
        {sources.map((s) => {
          const days = Array.from({ length: DAYS }, (_, i) => dayOf(s, DAYS - 1 - i));
          const onTime = (days.filter((d) => d === "ok").length / DAYS) * 100;
          return (
            <Col key={s.name} xs>
              <Row justifyBetween itemsBaseline>
                <Row xs itemsBaseline minW0>
                  <Text sm fontMedium>{s.name}</Text>
                  <Text xs tertiary truncate>{s.detail}</Text>
                </Row>
                <Text sm secondary>{onTime.toFixed(1)}% on time</Text>
              </Row>
              <svg viewBox={`0 0 ${DAYS * 10} 32`} preserveAspectRatio="none" className="block w-full h-8" role="img"
                   aria-label={`${s.name}: ${days.filter((d) => d === "late").length} days late and ${days.filter((d) => d === "failed").length} failed in the last ${DAYS} days`}>
                {days.map((d, i) => (
                  <rect key={i} x={i * 10 + 1.5} width="7" height="32" style={{ fill: fill[d] }}>
                    <title>{`${DAYS - 1 - i === 0 ? "Today" : `${DAYS - 1 - i} days ago`}: ${words[d]}`}</title>
                  </rect>
                ))}
              </svg>
            </Col>
          );
        })}
      </Col>
      <Row flexWrap>
        <LegendItem color={SUCCESS} shape="square">On time</LegendItem>
        <LegendItem color={WARNING} shape="square">Late</LegendItem>
        <LegendItem color={DANGER} shape="square">Failed</LegendItem>
      </Row>
    </Card>
  );
}
