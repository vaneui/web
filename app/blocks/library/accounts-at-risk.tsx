import { Avatar, Badge, Button, Card, Col, Row, Text, Title } from "@vaneui/ui";
import { face } from "./_shared";

const atRisk = [
  { company: "Orbital Freight", contact: "Lucía Fernández", mrr: "$1,900", signal: "Card declined twice", risk: "High", owner: "Sofia Rossi" },
  { company: "Lumen Studio", contact: "Hannah Weiss", mrr: "$1,250", signal: "Asked to cancel in January", risk: "High", owner: "Sofia Rossi" },
  { company: "Kettle & Co", contact: "Ravi Menon", mrr: "$480", signal: "Logins down 60% in 30 days", risk: "Medium", owner: "Kenji Sato" },
  { company: "Pinecrest Health", contact: "Amara Nwosu", mrr: "$6,200", signal: "Renewal in 21 days, no reply", risk: "Medium", owner: "Kenji Sato" },
];

/** Accounts flagged by payment, usage and renewal signals: the account, its MRR, the risk, its owner and a playbook */
export function AccountsAtRiskCard() {
  return (
    <Card noPadding noGap>
      <Row sm padding justifyBetween flexWrap>
        <Col noGap>
          <Title tag="h2">Accounts at risk</Title>
          <Text sm secondary>Flagged by payment, usage and renewal signals</Text>
        </Col>
        <Button secondary>View all 12</Button>
      </Row>
      <Col noGap divided borderT>
        {atRisk.map((a) => (
          <Row key={a.company} sm padding justifyBetween flexWrap>
            <Row minW0 flex1 className="min-w-48">
              <Avatar sm src={face(a.contact)} name={a.contact} />
              <Col noGap minW0>
                <Text sm fontMedium truncate>{a.company}</Text>
                <Text xs tertiary truncate>{a.signal}</Text>
              </Col>
            </Row>
            <Row flexWrap tabularNums>
              <Text sm fontMedium textRight className="w-16">{a.mrr}</Text>
              {a.risk === "High" ? <Badge danger dot>High risk</Badge> : <Badge warning dot>Medium</Badge>}
              <Avatar xs src={face(a.owner)} name={a.owner} mobileHide />
              <Button secondary>Open playbook</Button>
            </Row>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
