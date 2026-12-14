import { Avatar, Badge, Button, Card, Col, Input, Row, Select, Table, Tbody, Td, Text, Th, Thead, Title, Tr, type CardProps } from "@vaneui/ui";
import { SearchIcon, Svg, face } from "./_shared";

type Kind = "created" | "changed" | "deleted" | "access";
type Entry = { id: string; time: string; date: string; who: [string, string | null]; kind: Kind; action: string; target: string; where: string };

const entries: Entry[] = [
  { id: "e1", date: "Dec 14", time: "09:12", who: ["Ana Diaz", "ana-diaz"], kind: "changed", action: "Changed the role of", target: "Mei Chen to Admin", where: "Lisbon, PT" },
  { id: "e2", date: "Dec 14", time: "08:47", who: ["Kenji Sato", "kenji-sato"], kind: "created", action: "Created API key", target: "Warehouse sync", where: "Lisbon, PT" },
  { id: "e3", date: "Dec 14", time: "08:02", who: ["Fieldnote", null], kind: "access", action: "Blocked a sign-in for", target: "omar@fieldnote.app", where: "Unknown, BR" },
  { id: "e4", date: "Dec 13", time: "17:30", who: ["Sofia Rossi", "sofia-rossi"], kind: "changed", action: "Shared the report", target: "Q4 churn review", where: "Porto, PT" },
  { id: "e5", date: "Dec 13", time: "15:14", who: ["Tomas Novak", "tomas-novak"], kind: "deleted", action: "Deleted the segment", target: "Trials 2024", where: "Porto, PT" },
  { id: "e6", date: "Dec 13", time: "11:58", who: ["Ana Diaz", "ana-diaz"], kind: "changed", action: "Turned on single sign-on for", target: "the workspace", where: "Lisbon, PT" },
  { id: "e7", date: "Dec 12", time: "10:21", who: ["Elena Petrova", "elena-petrova"], kind: "access", action: "Exported", target: "Subscriptions, 1,912 rows", where: "Porto, PT" },
  { id: "e8", date: "Dec 12", time: "09:03", who: ["Kenji Sato", "kenji-sato"], kind: "created", action: "Invited", target: "lee@fieldnote.app as Member", where: "Lisbon, PT" },
];

const look: Record<Kind, { label: string; tone: { success?: boolean; info?: boolean; danger?: boolean; warning?: boolean } }> = {
  created: { label: "Created", tone: { success: true } },
  changed: { label: "Changed", tone: { info: true } },
  deleted: { label: "Deleted", tone: { danger: true } },
  access: { label: "Access", tone: { warning: true } },
};

const DownloadIcon = () => <Svg size={14}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg>;

/** A workspace audit log: filters and export over a table of who did what, to what, when and from where, with pages */
export function AuditLog(props: CardProps) {
  return (
    <Card noPadding noGap tabularNums {...props}>
      <Col sm padding>
        <Col xs noGap>
          <Title tag="h2">Audit log</Title>
          <Text sm secondary>Every change to members, keys, reports and settings, kept for 400 days.</Text>
        </Col>
        <Row sm justifyBetween flexWrap>
          <Row sm flexWrap mobileWFull>
            <Input aria-label="Search the log" placeholder="Search people or items" startSection={<SearchIcon />} className="w-64" mobileWFull />
            <Select aria-label="Kind of change" defaultValue="all" autosize>
              <option value="all">All changes</option>
              <option value="created">Created</option>
              <option value="changed">Changed</option>
              <option value="deleted">Deleted</option>
              <option value="access">Access</option>
            </Select>
          </Row>
          <Button secondary><DownloadIcon /> Export CSV</Button>
        </Row>
      </Col>

      <Col noGap relative overflowXAuto borderT>
        <Table hoverable alignMiddle>
          <Thead>
            <Tr>
              <Th secondary fontMedium>When</Th>
              <Th secondary fontMedium>Who</Th>
              <Th secondary fontMedium>Kind</Th>
              <Th secondary fontMedium>What</Th>
              <Th secondary fontMedium>Where</Th>
            </Tr>
          </Thead>
          <Tbody>
            {entries.map((e) => (
              <Tr key={e.id}>
                <Td>
                  <Text sm whitespaceNowrap>{e.date}</Text>
                  <Text xs secondary>{e.time}</Text>
                </Td>
                <Td>
                  <Row sm>
                    <Avatar xs src={e.who[1] ? face(e.who[1]) : undefined} name={e.who[0]} alt="" />
                    <Text sm whitespaceNowrap>{e.who[0]}</Text>
                  </Row>
                </Td>
                <Td><Badge {...look[e.kind].tone}>{look[e.kind].label}</Badge></Td>
                <Td>
                  <Text sm className="min-w-56">{e.action} <Text tag="span" inheritSize fontMedium>{e.target}</Text></Text>
                </Td>
                <Td><Text sm secondary whitespaceNowrap>{e.where}</Text></Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Col>

      <Row padding justifyBetween borderT>
        <Text sm secondary>1 to 8 of 1,204 changes</Text>
        <Row sm>
          <Button secondary disabled>Previous</Button>
          <Button secondary>Next</Button>
        </Row>
      </Row>
    </Card>
  );
}
