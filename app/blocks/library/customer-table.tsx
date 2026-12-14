import {
  Avatar, Badge, Button, Card, Checkbox, Col, IconButton, Input, Progress, Row, Table, Tbody, Td, Text, Th, Thead, Title, Tr,
} from "@vaneui/ui";
import { MoreIcon, SearchIcon, face } from "./_shared";

const customers = [
  { company: "Halcyon Labs", owner: "Maya Okafor", avatar: "maya-okafor", email: "maya@halcyonlabs.io", plan: "Enterprise", status: "Active", mrr: "$4,800", usage: 82, joined: "Dec 7, 2026" },
  { company: "Brightwave", owner: "Jonas Lindqvist", avatar: "jonas-lindqvist", email: "jonas@brightwave.se", plan: "Business", status: "Trial", mrr: "$1,150", usage: 38, joined: "Dec 6, 2026" },
  { company: "Kettle & Co", owner: "Ravi Menon", avatar: "ravi-menon", email: "ravi@kettle.co", plan: "Pro", status: "Active", mrr: "$480", usage: 64, joined: "Dec 5, 2026" },
  { company: "Orbital Freight", owner: "Lucía Fernández", avatar: "lucia-fernandez", email: "lucia@orbitalfreight.com", plan: "Business", status: "Past due", mrr: "$1,900", usage: 91, joined: "Dec 3, 2026" },
  { company: "Pinecrest Health", owner: "Kenji Sato", avatar: "kenji-sato", email: "kenji@pinecrest.health", plan: "Enterprise", status: "Active", mrr: "$6,200", usage: 47, joined: "Dec 2, 2026" },
  { company: "Lumen Studio", owner: "Hannah Weiss", avatar: "hannah-weiss", email: "hannah@lumen.studio", plan: "Starter", status: "Churned", mrr: "$0", usage: 12, joined: "Dec 1, 2026" },
];

function StatusBadge({ status }: { status: string }) {
  if (status === "Active") return <Badge success dot>Active</Badge>;
  if (status === "Trial") return <Badge info dot>Trial</Badge>;
  if (status === "Past due") return <Badge danger dot>Past due</Badge>;
  return <Badge dot>Churned</Badge>;
}

/** New and upgraded accounts in a table card: search, row selection, plan, status, MRR and seat usage */
export function CustomerTable() {
  return (
    <Card noPadding noGap>
      <Row sm padding justifyBetween flexWrap>
        <Col noGap>
          <Title>New and upgraded customers</Title>
          <Text sm secondary>Accounts that joined or changed plan in the last 7 days</Text>
        </Col>
        <Row sm flexWrap>
          <Input aria-label="Search customers" placeholder="Search customers" startSection={<SearchIcon />} className="w-56" mobileHide />
          <Button secondary>View all</Button>
        </Row>
      </Row>
      <Col noGap relative overflowXAuto>
        <Table hoverable alignMiddle tabularNums>
          <Thead>
            <Tr secondary>
              <Th className="w-10"><Checkbox aria-label="Select all" /></Th>
              <Th secondary fontMedium>Customer</Th>
              <Th secondary fontMedium>Plan</Th>
              <Th secondary fontMedium>Status</Th>
              <Th secondary fontMedium textRight>MRR</Th>
              <Th secondary fontMedium>Seat usage</Th>
              <Th secondary fontMedium>Joined</Th>
              <Th className="w-12"><Text srOnly>Actions</Text></Th>
            </Tr>
          </Thead>
          <Tbody>
            {customers.map((c) => (
              <Tr key={c.company}>
                <Td><Checkbox aria-label={`Select ${c.company}`} /></Td>
                <Td>
                  <Row sm>
                    <Avatar sm src={face(c.avatar)} name={c.owner} />
                    <Col noGap>
                      <Text sm fontMedium whitespaceNowrap>{c.company}</Text>
                      <Text xs tertiary whitespaceNowrap>{c.owner}, {c.email}</Text>
                    </Col>
                  </Row>
                </Td>
                <Td><Text sm>{c.plan}</Text></Td>
                <Td><StatusBadge status={c.status} /></Td>
                <Td textRight>{c.mrr}</Td>
                <Td>
                  <Row sm>
                    <Progress xs accent value={c.usage} aria-label={`${c.company} seat usage`} className="w-24" />
                    <Text xs secondary>{c.usage}%</Text>
                  </Row>
                </Td>
                <Td><Text sm secondary whitespaceNowrap>{c.joined}</Text></Td>
                <Td><IconButton xs ghost secondary aria-label={`Actions for ${c.company}`}><MoreIcon /></IconButton></Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Col>
    </Card>
  );
}
