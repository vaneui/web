import { Badge, Button, Card, Code, Col, Grid2, IconButton, Menu, MenuItem, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { StatusTracker, type StatusTrackerItem } from "@vaneui/charts";
import { Ellipsis, Plus } from "lucide-react";

type Endpoint = { url: string; events: string; status: "healthy" | "failing" | "paused"; note: string; recent: string };

// The last 24 deliveries, oldest first: o = delivered, x = failed
const endpoints: Endpoint[] = [
  { url: "https://api.halcyonlabs.com/hooks/fieldnote", events: "churn.risk, payment.failed", status: "healthy", note: "Last delivery 3 minutes ago", recent: "oooooooooooooooooooooooo" },
  { url: "https://hooks.kettle.co/revenue", events: "All events", status: "failing", note: "5 of the last 24 failed with 503", recent: "oooooooooooooooooxxoxxox" },
  { url: "https://staging.brightwave.io/webhooks", events: "plan.changed", status: "paused", note: "Paused by Ana Diaz on Dec 2", recent: "oooooooooooooooooooooooo" },
];

const look = {
  healthy: { success: true, label: "Healthy" },
  failing: { danger: true, label: "Failing" },
  paused: { secondary: true, label: "Paused" },
} as const;

// The words of the table that screen readers get for the bars
const words = { period: "Delivery", success: "Delivered", danger: "Failed", neutral: "Delivered" };

// One block per delivery, so a run of failures stands out at a glance
const deliveries = ({ recent, status }: Endpoint): StatusTrackerItem[] => [...recent].map((r, i) => (
  { label: `Delivery ${i + 1}`, status: r === "x" ? "danger" : status === "paused" ? "neutral" : "success" }
));

/** Webhook endpoints, each with a health badge, a bar per recent delivery and a menu of actions. */
export function Webhooks(props: CardProps) {
  return (
    <Card lg {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap flex1 className="min-w-56">
          <Title as="h2">Webhooks</Title>
          <Text sm secondary>Fieldnote posts each event to these URLs as JSON, signed with your secret.</Text>
        </Col>
        <Button secondary noShrink><Plus size={14} /> Add endpoint</Button>
      </Row>

      <Col as="ul" noGap divided>
        {endpoints.map((e) => {
          const { label, ...tone } = look[e.status];
          const failed = e.recent.split("x").length - 1;
          return (
            <Col as="li" key={e.url} sm paddingY>
              <Row justifyBetween itemsStart>
                <Col xs minW0>
                  <Code truncate minW0>{e.url}</Code>
                  <Text xs secondary>{e.events}</Text>
                </Col>
                <Row xs noShrink>
                  <Badge dot {...tone}>{label}</Badge>
                  <Menu trigger={<IconButton xs ghost secondary aria-label={`Actions for ${e.url}`}><Ellipsis size={14} /></IconButton>}>
                    <MenuItem>Send a test event</MenuItem>
                    <MenuItem>{e.status === "paused" ? "Resume" : "Pause"}</MenuItem>
                    <MenuItem>Roll the secret</MenuItem>
                    <MenuItem danger>Delete endpoint</MenuItem>
                  </Menu>
                </Row>
              </Row>
              <Grid2 sm itemsCenter>
                <StatusTracker xs noXAxis noTooltip data={deliveries(e)} strings={words}
                               aria-label={`Last ${e.recent.length} deliveries to ${e.url}: ${failed} failed`} />
                <Text xs secondary={e.status !== "failing"} danger={e.status === "failing"} wFull textRight>{e.note}</Text>
              </Grid2>
            </Col>
          );
        })}
      </Col>
    </Card>
  );
}
