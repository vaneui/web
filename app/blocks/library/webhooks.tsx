import { Badge, Button, Card, Code, Col, IconButton, Menu, MenuItem, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { Ellipsis, Plus } from "lucide-react";

type Endpoint = { url: string; events: string; status: "healthy" | "failing" | "paused"; note: string; recent: string };

// The last 24 deliveries, oldest first: o = delivered, x = failed
const endpoints: Endpoint[] = [
  { url: "https://api.halcyonlabs.com/hooks/fieldnote", events: "churn.risk, payment.failed", status: "healthy", note: "Last delivery 3 minutes ago", recent: "oooooooooooooooooooooooo" },
  { url: "https://hooks.kettle.co/revenue", events: "All events", status: "failing", note: "5 of the last 24 failed with 503", recent: "ooooooooooooooooooxoxxox" },
  { url: "https://staging.brightwave.io/webhooks", events: "plan.changed", status: "paused", note: "Paused by Ana Diaz on Dec 2", recent: "oooooooooooooooooooooooo" },
];

const look = {
  healthy: { success: true, label: "Healthy" },
  failing: { danger: true, label: "Failing" },
  paused: { secondary: true, label: "Paused" },
} as const;

// One small bar per delivery, so a run of failures stands out at a glance
function Deliveries({ recent, paused }: { recent: string; paused: boolean }) {
  const failed = [...recent].filter((r) => r === "x").length;
  return (
    // eslint-disable-next-line @vaneui/no-theme-classes -- 2px between the delivery ticks, below the smallest gap step
    <Row noGap role="img" aria-label={`Last ${recent.length} deliveries: ${failed} failed`} className="gap-0.5">
      {[...recent].map((r, i) => (
        <Col key={i} noGap rounded filled className="h-5 w-1.5" success={r === "o" && !paused} danger={r === "x"} tertiary={paused && r === "o"} />
      ))}
    </Row>
  );
}

/** Webhook endpoints: the URL, which events it gets, a health badge and a bar per recent delivery, with actions in a menu */
export function Webhooks(props: CardProps) {
  return (
    <Card lg {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap flex1 className="min-w-56">
          <Title tag="h2">Webhooks</Title>
          <Text sm secondary>Fieldnote posts each event to these URLs as JSON, signed with your secret.</Text>
        </Col>
        <Button secondary noShrink><Plus size={14} /> Add endpoint</Button>
      </Row>

      <Col tag="ul" noGap divided>
        {endpoints.map((e) => {
          const { label, ...tone } = look[e.status];
          return (
            <Col tag="li" key={e.url} sm paddingY>
              <Row justifyBetween itemsStart>
                <Col xs minW0>
                  <Code truncate className="max-w-full">{e.url}</Code>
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
              <Row justifyBetween flexWrap>
                <Deliveries recent={e.recent} paused={e.status === "paused"} />
                <Text xs secondary={e.status !== "failing"} danger={e.status === "failing"}>{e.note}</Text>
              </Row>
            </Col>
          );
        })}
      </Col>
    </Card>
  );
}
