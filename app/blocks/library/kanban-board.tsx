import { Avatar, Badge, Button, Card, Col, Container, IconButton, Row, Section, SectionTitle, Text } from "@vaneui/ui";
import { Plus } from "lucide-react";
import { face } from "./_shared";

type Deal = { account: string; mrr: string; due: string; owner: [string, string]; risk?: "High" | "Medium"; note?: string };
type Stage = { name: string; tone: "secondary" | "info" | "accent" | "success"; deals: Deal[] };

const stages: Stage[] = [
  {
    name: "To review", tone: "secondary", deals: [
      { account: "Northpeak", mrr: "$3,120", due: "Jan 12", owner: ["Omar Haddad", "omar-haddad"], risk: "High", note: "Seats down 30% since October" },
      { account: "Quarry Supply", mrr: "$890", due: "Jan 20", owner: ["Lee Park", "lee-park"] },
      { account: "Tidewell", mrr: "$1,460", due: "Feb 2", owner: ["Omar Haddad", "omar-haddad"], risk: "Medium", note: "No logins in 21 days" },
    ],
  },
  {
    name: "Talking", tone: "info", deals: [
      { account: "Kettle & Co", mrr: "$4,800", due: "Jan 8", owner: ["Sofia Rossi", "sofia-rossi"], note: "Asked for a two-year price" },
      { account: "Lumen Studio", mrr: "$2,240", due: "Jan 15", owner: ["Lee Park", "lee-park"], note: "Wants to move to Scale" },
    ],
  },
  {
    name: "Committed", tone: "accent", deals: [
      { account: "Halcyon Labs", mrr: "$12,480", due: "Mar 1", owner: ["Sofia Rossi", "sofia-rossi"], note: "Order form signed, PO next" },
      { account: "Orbital Freight", mrr: "$6,300", due: "Jan 30", owner: ["Sofia Rossi", "sofia-rossi"] },
    ],
  },
  {
    name: "Renewed", tone: "success", deals: [
      { account: "Brightwave", mrr: "$5,100", due: "Dec 4", owner: ["Lee Park", "lee-park"] },
      { account: "Pinecrest Health", mrr: "$7,950", due: "Dec 1", owner: ["Omar Haddad", "omar-haddad"] },
    ],
  },
];

function DealCard({ deal }: { deal: Deal }) {
  return (
    <Card tag="li" sm>
      <Row justifyBetween itemsStart>
        <Text sm fontMedium>{deal.account}</Text>
        {deal.risk ? <Badge danger={deal.risk === "High"} warning={deal.risk === "Medium"}>{deal.risk} risk</Badge> : null}
      </Row>
      {deal.note ? <Text xs secondary>{deal.note}</Text> : null}
      <Row justifyBetween tabularNums>
        <Text sm fontMedium whitespaceNowrap>{deal.mrr}<Text tag="span" inheritSize secondary fontNormal>/mo</Text></Text>
        <Row xs>
          <Text xs secondary whitespaceNowrap>Due {deal.due}</Text>
          <Avatar xs src={face(deal.owner[1])} name={deal.owner[0]} />
        </Row>
      </Row>
    </Card>
  );
}

/** A renewals board: four stages as columns of account cards with MRR, due date, owner and risk, scrolling sideways on small screens */
export function KanbanBoard() {
  return (
    <Section>
      <Container itemsStretch>
        <Col lg>
          <Row justifyBetween mobileStack itemsStart>
            <Col xs noGap>
              <SectionTitle>Renewals this quarter</SectionTitle>
              <Text secondary>9 accounts worth $44,340 a month renew before March.</Text>
            </Col>
            <Button filled noShrink><Plus size={14} /> Add renewal</Button>
          </Row>

          {/* Columns share the width down to 15rem each; below that the board scrolls sideways */}
          <Row tag="section" aria-label="Renewal stages" itemsStart overflowXAuto className="pb-2">
            {stages.map((s) => (
              <Col key={s.name} sm secondary rounded padding flex1 className="min-w-60">
                <Row justifyBetween>
                  <Row xs>
                    <Badge dot success={s.tone === "success"} info={s.tone === "info"} accent={s.tone === "accent"}>{s.name}</Badge>
                    <Text sm secondary tabularNums>{s.deals.length}</Text>
                  </Row>
                  <IconButton xs ghost secondary aria-label={`Add to ${s.name}`}><Plus size={14} /></IconButton>
                </Row>
                <Col tag="ul" sm>
                  {s.deals.map((d) => <DealCard key={d.account} deal={d} />)}
                </Col>
              </Col>
            ))}
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
