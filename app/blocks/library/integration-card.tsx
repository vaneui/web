import { useState } from "react";
import { Badge, Card, Col, Divider, Row, Switch, Text, Title, type CardProps } from "@vaneui/ui";

export type Integration = { name: string; category: string; text: string; color: string; connected?: boolean; synced?: string };

export const integrations: Integration[] = [
  { name: "Stripe", category: "Billing", color: "#5d6f82", connected: true, synced: "4 minutes ago",
    text: "Subscriptions, invoices, refunds and credits, back to the first invoice." },
  { name: "Chargebee", category: "Billing", color: "#c0714f", text: "Plans, add-ons and coupons, with every plan change on its date." },
  { name: "Paddle", category: "Billing", color: "#8a6fb0", text: "Sales in every currency, converted at the rate of the day." },
  { name: "Recurly", category: "Billing", color: "#7a8a5e", text: "Subscriptions and dunning, with failed payments flagged as they happen." },
  { name: "HubSpot", category: "CRM", color: "#d29a3a", connected: true, synced: "1 hour ago",
    text: "Owners and deal stages next to each account's revenue." },
  { name: "Salesforce", category: "CRM", color: "#4f8fb8", text: "Accounts and opportunities, matched to customers by domain." },
  { name: "Slack", category: "Alerts", color: "#b8546b", connected: true, synced: "just now",
    text: "Churn alerts and the Monday digest in the channels you pick." },
  { name: "Microsoft Teams", category: "Alerts", color: "#4a5fa8", text: "The same alerts and digest, posted to a Teams channel." },
  { name: "Snowflake", category: "Warehouse", color: "#5e9fb0", text: "Every metric as a table, refreshed each night." },
  { name: "BigQuery", category: "Warehouse", color: "#6f8fd0", text: "Metrics and accounts in your own project, updated hourly." },
  { name: "QuickBooks", category: "Accounting", color: "#6f9a5a", text: "Recognised revenue by month, for the books at month-end." },
  { name: "Xero", category: "Accounting", color: "#3f9ab8", text: "Invoices and payments matched to subscriptions." },
];

/** A square mark with the first letter, in the integration's own color */
function Mark({ name, color }: { name: string; color: string }) {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect width="40" height="40" rx="10" fill={color} />
      <text x="20" y="26" textAnchor="middle" fontSize="17" fontWeight="600" fill="white" fontFamily="inherit">{name[0]}</text>
    </svg>
  );
}

/** One integration: its mark, name and kind, what it brings in, and a switch that connects it */
export function IntegrationCard({ integration = integrations[0], ...props }: { integration?: Integration } & CardProps) {
  const i = integration;
  const [on, setOn] = useState(!!i.connected);
  return (
    <Card {...props}>
      <Row justifyBetween itemsStart>
        <Row sm minW0>
          <Mark name={i.name} color={i.color} />
          <Col noGap minW0>
            <Title tag="h3">{i.name}</Title>
            <Text xs secondary>{i.category}</Text>
          </Col>
        </Row>
        {on && <Badge success dot>Connected</Badge>}
      </Row>
      <Col noGap flex1>
        <Text sm secondary>{i.text}</Text>
      </Col>
      <Divider />
      <Row justifyBetween>
        <Text xs tertiary aria-live="polite">{on ? `Synced ${i.synced ?? "just now"}` : "Not connected"}</Text>
        <Switch aria-label={`Connect ${i.name}`} checked={on} onChange={() => setOn(!on)} />
      </Row>
    </Card>
  );
}
