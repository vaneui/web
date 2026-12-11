import { Avatar, Badge, Button, Card, Col, Row, Text, Title } from "@vaneui/ui";
import { face } from "./_shared";

const atRisk = [
  { company: "Orbital Freight", contact: "Lucía Fernández", avatar: "lucia-fernandez", mrr: "$1,900", signal: "Card declined twice", risk: "High", owner: "sofia-rossi", ownerName: "Sofia Rossi" },
  { company: "Lumen Studio", contact: "Hannah Weiss", avatar: "hannah-weiss", mrr: "$1,250", signal: "Asked to cancel in January", risk: "High", owner: "sofia-rossi", ownerName: "Sofia Rossi" },
  { company: "Kettle & Co", contact: "Ravi Menon", avatar: "ravi-menon", mrr: "$480", signal: "Logins down 60% in 30 days", risk: "Medium", owner: "kenji-sato", ownerName: "Kenji Sato" },
  { company: "Pinecrest Health", contact: "Amara Nwosu", avatar: "amara-nwosu", mrr: "$6,200", signal: "Renewal in 21 days, no reply", risk: "Medium", owner: "kenji-sato", ownerName: "Kenji Sato" },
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
          <Row key={a.company} sm padding justifyBetween mobileStack itemsStretch>
            <Row minW0>
              <Avatar sm src={face(a.avatar)} name={a.contact} />
              <Col noGap minW0>
                <Text sm fontMedium truncate>{a.company}</Text>
                <Text xs tertiary truncate>{a.signal}</Text>
              </Col>
            </Row>
            <Row noShrink justifyBetween tabularNums>
              <Text sm fontMedium textRight className="w-16">{a.mrr}</Text>
              {a.risk === "High" ? <Badge danger dot>High risk</Badge> : <Badge warning dot>Medium</Badge>}
              <Avatar xs src={face(a.owner)} name={a.ownerName} mobileHide />
              <Button secondary>Open playbook</Button>
            </Row>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
