import { Badge, Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { ScatterChart } from "@vaneui/charts";

// One bubble per account: share of seats active each week, MRR in dollars, and seats for the size
const accounts = [
  { name: "Halcyon Labs", usage: 82, mrr: 4800, seats: 100, plan: "Enterprise" },
  { name: "Brightwave", usage: 31, mrr: 3960, seats: 80, plan: "Enterprise" },
  { name: "Northbeam", usage: 74, mrr: 3100, seats: 60, plan: "Enterprise" },
  { name: "Tidewell", usage: 27, mrr: 2400, seats: 45, plan: "Business" },
  { name: "Kettle & Co", usage: 64, mrr: 1900, seats: 40, plan: "Business" },
  { name: "Lumen Studio", usage: 18, mrr: 1250, seats: 25, plan: "Business" },
  { name: "Orchard", usage: 88, mrr: 1400, seats: 22, plan: "Business" },
  { name: "Parcel", usage: 57, mrr: 690, seats: 12, plan: "Pro" },
  { name: "Quill", usage: 92, mrr: 540, seats: 9, plan: "Pro" },
  { name: "Ridgeway", usage: 46, mrr: 610, seats: 10, plan: "Pro" },
  { name: "Sable", usage: 35, mrr: 420, seats: 7, plan: "Pro" },
];
const LOW = 40;
const atRisk = accounts.filter((a) => a.usage < LOW && a.mrr >= 1000).length;

/** A bubble chart of accounts: usage across, revenue up, seats as the bubble, with the low-usage band shaded */
export function AccountMap(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Title>Accounts by usage and revenue</Title>
          <Text sm secondary>Weekly active seats against MRR, sized by seats</Text>
        </Col>
        <Badge warning dot>{atRisk} large accounts under {LOW}%</Badge>
      </Row>
      <ScatterChart data={accounts} x={{ key: "usage", label: "Active seats" }} y={{ key: "mrr", label: "MRR" }}
                    size={{ key: "seats", label: "Seats" }} group="plan" label="name"
                    xFormat={{ style: "unit", unit: "percent" }}
                    format={{ style: "currency", currency: "USD", notation: "compact" }}
                    referenceRanges={[{ x: [0, LOW], label: "Low usage", color: "warning" }]}
                    aria-label="Accounts by weekly active seats and MRR, sized by seats" />
    </Card>
  );
}
