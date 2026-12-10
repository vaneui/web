import type { ReactNode } from "react";
import {
  Avatar, Badge, Button, Card, Col, Container, Divider, Grid3, IconButton, Input, Menu, MenuItem, Progress, Row,
  SegmentedControl, SegmentedControlItem, Select, Table, Tbody, Td, Text, Th, Thead, Title, Tr,
} from "@vaneui/ui";

// Illustrated avatars (CC0). Without the files, Avatar shows the initials.
const face = (file: string) => `/images/avatars/${file}.svg`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const SearchIcon = () => <Svg size={14}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg>;
const MoreIcon = () => <Svg size={14}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></Svg>;
const MailIcon = () => <Svg><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></Svg>;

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
const invites = [
  { email: "lee@fieldnote.app", role: "Member", sent: "Invited by Ana Diaz 2 days ago" },
  { email: "noah@kettle.co", role: "Viewer", sent: "Invited by Kenji Sato 5 days ago, expires in 2 days" },
];

export function TeamMembers() {
  return (
    <Col noGap secondary className="min-h-dvh">
      <Container tag="main" primary transparent itemsStretch>
        <Col lg className="p-6 max-mobile:p-4">
          <Row justifyBetween itemsEnd flexWrap>
            <Col xs noGap>
              <Title tag="h1" xl>Team members</Title>
              <Text secondary>Members edit every report in Growth team. Viewers see what is shared with them.</Text>
            </Col>
            <Button secondary><Svg size={15}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg> Export list</Button>
          </Row>

          <Grid3 tabularNums className="max-tablet:grid-cols-3 max-mobile:grid-cols-1">
            <Card>
              <Row justifyBetween><Text sm secondary>Seats used</Text><Text xs tertiary>Growth plan</Text></Row>
              <Title tag="p" xl>8 of 10</Title>
              <Progress xs accent value={80} aria-label="Seats used" />
            </Card>
            <Card>
              <Text sm secondary>Pending invites</Text>
              <Title tag="p" xl>2</Title>
              <Text xs tertiary>Invites expire after 7 days</Text>
            </Card>
            <Card>
              <Text sm secondary>Two-step sign-in</Text>
              <Title tag="p" xl>7 of 8</Title>
              <Row xs><Badge warning dot>1 member without it</Badge></Row>
            </Card>
          </Grid3>

          <Card tag="form">
            <Col xs noGap>
              <Title tag="h2">Invite people</Title>
              <Text sm secondary>Separate several addresses with commas. Two seats are left on your plan.</Text>
            </Col>
            <Row mobileStack itemsStretch>
              <Input type="email" multiple aria-label="Email addresses" placeholder="name@company.com" startSection={<MailIcon />} className="flex-1" />
              <Select aria-label="Role" defaultValue="member" autosize>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
                <option value="viewer">Viewer</option>
              </Select>
              <Button filled type="submit">Send invites</Button>
            </Row>
          </Card>

          <Card noPadding noGap>
            <Row justifyBetween flexWrap className="px-5 py-4">
              <SegmentedControl aria-label="Show" defaultValue="all">
                <SegmentedControlItem value="all">All 8</SegmentedControlItem>
                <SegmentedControlItem value="admins">Admins 2</SegmentedControlItem>
                <SegmentedControlItem value="viewers">Viewers 2</SegmentedControlItem>
              </SegmentedControl>
              <Input aria-label="Search members" placeholder="Search members" startSection={<SearchIcon />} className="w-60 max-mobile:w-full" />
            </Row>
            <Col noGap relative overflowXAuto borderT>
              <Table hoverable alignMiddle>
                <Thead>
                  <Tr>
                    <Th secondary fontMedium className="pl-5">Member</Th>
                    <Th secondary fontMedium>Role</Th>
                    <Th secondary fontMedium>Two-step</Th>
                    <Th secondary fontMedium>Last active</Th>
                    <Th className="w-12"><Text srOnly>Actions</Text></Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {members.map((m) => (
                    <Tr key={m.email}>
                      <Td className="pl-5">
                        <Row sm>
                          <Avatar sm src={face(m.avatar)} name={m.name} />
                          <Col noGap>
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

          <Card>
            <Row justifyBetween>
              <Title tag="h2">Pending invites</Title>
              <Badge>{invites.length}</Badge>
            </Row>
            <Col noGap divided>
              {invites.map((inv) => (
                <Row key={inv.email} justifyBetween paddingY mobileStack className="max-mobile:items-start">
                  <Row minW0>
                    <Col secondary noGap noShrink itemsCenter justifyCenter pill className="size-9"><MailIcon /></Col>
                    <Col noGap minW0>
                      <Row xs>
                        <Text sm fontMedium truncate>{inv.email}</Text>
                        <Badge xs>{inv.role}</Badge>
                      </Row>
                      <Text xs tertiary>{inv.sent}</Text>
                    </Col>
                  </Row>
                  <Row sm noShrink>
                    <Button secondary>Resend</Button>
                    <Button ghost danger>Revoke</Button>
                  </Row>
                </Row>
              ))}
            </Col>
          </Card>
        </Col>
      </Container>
    </Col>
  );
}
