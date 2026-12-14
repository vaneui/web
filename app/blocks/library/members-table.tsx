import {
  Avatar, Badge, Card, Col, Divider, IconButton, Input, Menu, MenuItem, Row, SegmentedControl, SegmentedControlItem, Select,
  Table, Tbody, Td, Text, Th, Thead, Tr,
} from "@vaneui/ui";
import { MoreIcon, SearchIcon, face } from "./_shared";

type Role = "owner" | "admin" | "member" | "viewer";
const members: { name: string; avatar: string; email: string; role: Role; active: string; twoStep: boolean; you?: boolean }[] = [
  { name: "Kenji Sato", avatar: "kenji-sato", email: "kenji@fieldnote.app", role: "owner", active: "12 min ago", twoStep: true },
  { name: "Ana Diaz", avatar: "ana-diaz", email: "ana@fieldnote.app", role: "admin", active: "Now", twoStep: true, you: true },
  { name: "Sofia Rossi", avatar: "sofia-rossi", email: "sofia@fieldnote.app", role: "member", active: "2 hours ago", twoStep: true },
  { name: "Tomas Novak", avatar: "tomas-novak", email: "tomas@fieldnote.app", role: "member", active: "Yesterday", twoStep: true },
  { name: "Mei Chen", avatar: "mei-chen", email: "mei@fieldnote.app", role: "member", active: "Yesterday", twoStep: false },
  { name: "Elena Petrova", avatar: "elena-petrova", email: "elena@fieldnote.app", role: "member", active: "Dec 6", twoStep: true },
  { name: "Omar Haddad", avatar: "omar-haddad", email: "omar@fieldnote.app", role: "viewer", active: "Dec 2", twoStep: true },
  { name: "Priya Shah", avatar: "priya-shah", email: "priya@fieldnote.app", role: "viewer", active: "Nov 28", twoStep: true },
];
/** Team members in a table card: role filter, search, a role picker per member, two-step status and a menu of actions */
export function MembersTable() {
  return (
    <Card noPadding noGap>
      <Row sm padding justifyBetween flexWrap>
        <SegmentedControl aria-label="Show" defaultValue="all">
          <SegmentedControlItem value="all">All 8</SegmentedControlItem>
          <SegmentedControlItem value="admins">Admins 2</SegmentedControlItem>
          <SegmentedControlItem value="viewers">Viewers 2</SegmentedControlItem>
        </SegmentedControl>
        <Input aria-label="Search members" placeholder="Search members" startSection={<SearchIcon />} mobileWFull className="w-60" />
      </Row>
      <Col noGap relative overflowXAuto borderT>
        <Table hoverable alignMiddle>
          <Thead>
            <Tr>
              <Th secondary fontMedium>Member</Th>
              <Th secondary fontMedium>Role</Th>
              <Th secondary fontMedium><Text tag="span" inheritSize inheritColor whitespaceNowrap>Two-step</Text></Th>
              <Th secondary fontMedium>Last active</Th>
              <Th className="w-12"><Text srOnly>Actions</Text></Th>
            </Tr>
          </Thead>
          <Tbody>
            {members.map((m) => (
              <Tr key={m.email}>
                <Td>
                  <Row sm>
                    <Avatar sm src={face(m.avatar)} name={m.name} />
                    <Col xs>
                      <Row xs>
                        <Text sm fontMedium whitespaceNowrap>{m.name}</Text>
                        {m.you ? <Badge xs>You</Badge> : null}
                      </Row>
                      <Text xs tertiary whitespaceNowrap>{m.email}</Text>
                    </Col>
                  </Row>
                </Td>
                <Td>
                  {m.role === "owner" ? (
                    <Badge accent>Owner</Badge>
                  ) : (
                    <Select xs autosize aria-label={`Role of ${m.name}`} defaultValue={m.role}>
                      <option value="admin">Admin</option>
                      <option value="member">Member</option>
                      <option value="viewer">Viewer</option>
                    </Select>
                  )}
                </Td>
                <Td>{m.twoStep ? <Badge success dot>On</Badge> : <Badge warning dot>Off</Badge>}</Td>
                <Td><Text sm secondary whitespaceNowrap>{m.active}</Text></Td>
                <Td>
                  <Menu trigger={<IconButton xs ghost secondary aria-label={`Actions for ${m.name}`}><MoreIcon /></IconButton>}>
                    <MenuItem>View activity</MenuItem>
                    {m.twoStep ? null : <MenuItem>Remind about two-step</MenuItem>}
                    <MenuItem>Transfer reports</MenuItem>
                    <Divider />
                    <MenuItem danger disabled={m.role === "owner"}>Remove from team</MenuItem>
                  </Menu>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Col>
    </Card>
  );
}
