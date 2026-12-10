import { useState, type ReactNode } from "react";
import {
  Avatar, Badge, Button, Card, Checkbox, Col, IconButton, Input, Menu, MenuItem, NavLink, Progress, Row, Stack, Table, Tbody,
  Td, Text, Th, Thead, Title, Tr,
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
const SortIcon = () => <Svg size={12}><path d="m7 15 5 5 5-5M7 9l5-5 5 5" /></Svg>;

type Status = "Active" | "Trial" | "Past due" | "Canceled";
const rows: { id: string; company: string; domain: string; contact: string; avatar?: string; plan: string; status: Status; mrr: string; seats: [number, number]; health: number; renews: string; owner: string }[] = [
  { id: "halcyon", company: "Halcyon Labs", domain: "halcyonlabs.io", contact: "Maya Okafor", avatar: "maya-okafor", plan: "Enterprise", status: "Active", mrr: "$4,800", seats: [82, 100], health: 92, renews: "Mar 14, 2027", owner: "Sofia Rossi" },
  { id: "pinecrest", company: "Pinecrest Health", domain: "pinecrest.health", contact: "Amara Nwosu", avatar: "amara-nwosu", plan: "Enterprise", status: "Active", mrr: "$6,200", seats: [47, 120], health: 64, renews: "Dec 31, 2026", owner: "Kenji Sato" },
  { id: "brightwave", company: "Brightwave", domain: "brightwave.se", contact: "Jonas Lindqvist", avatar: "jonas-lindqvist", plan: "Business", status: "Trial", mrr: "$1,150", seats: [9, 15], health: 71, renews: "Trial ends Dec 19", owner: "Kenji Sato" },
  { id: "orbital", company: "Orbital Freight", domain: "orbitalfreight.com", contact: "Lucía Fernández", avatar: "lucia-fernandez", plan: "Business", status: "Past due", mrr: "$1,900", seats: [23, 25], health: 38, renews: "Jan 3, 2027", owner: "Sofia Rossi" },
  { id: "kettle", company: "Kettle & Co", domain: "kettle.co", contact: "Ravi Menon", avatar: "ravi-menon", plan: "Pro", status: "Active", mrr: "$480", seats: [6, 10], health: 55, renews: "Feb 2, 2027", owner: "Kenji Sato" },
  { id: "northpeak", company: "Northpeak Analytics", domain: "northpeak.io", contact: "Tomas Novak", avatar: "tomas-novak", plan: "Business", status: "Active", mrr: "$2,300", seats: [31, 40], health: 88, renews: "Apr 9, 2027", owner: "Ana Diaz" },
  { id: "tidewell", company: "Tidewell", domain: "tidewell.app", contact: "Mei Chen", avatar: "mei-chen", plan: "Pro", status: "Active", mrr: "$640", seats: [8, 10], health: 81, renews: "Jan 21, 2027", owner: "Ana Diaz" },
  { id: "lumen", company: "Lumen Studio", domain: "lumen.studio", contact: "Hannah Weiss", avatar: "hannah-weiss", plan: "Starter", status: "Canceled", mrr: "$0", seats: [2, 3], health: 12, renews: "Ends Jan 1, 2027", owner: "Sofia Rossi" },
];

function StatusBadge({ status }: { status: Status }) {
  if (status === "Active") return <Badge success dot>Active</Badge>;
  if (status === "Trial") return <Badge info dot>Trial</Badge>;
  if (status === "Past due") return <Badge danger dot>Past due</Badge>;
  return <Badge dot>Canceled</Badge>;
}

function Health({ score }: { score: number }) {
  return (
    <Row sm>
      <Progress sm value={score} success={score >= 70} warning={score >= 45 && score < 70} danger={score < 45} aria-label={`Health ${score} of 100`} className="w-16" />
      <Text sm primary tabularNums>{score}</Text>
    </Row>
  );
}

const views = [
  { label: "All", count: "1,284" },
  { label: "Active", count: "1,102" },
  { label: "Trial", count: "96" },
  { label: "Past due", count: "14" },
  { label: "Canceled", count: "72" },
];

export function Subscriptions() {
  const [selected, setSelected] = useState<string[]>(["orbital", "kettle"]);
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const allOn = selected.length === rows.length;

  return (
    <Col noGap secondary className="min-h-dvh">
      <Stack lg flexNoWrap primary transparent>
        <Row justifyBetween itemsEnd flexWrap>
          <Col xs noGap>
            <Title tag="h1" xl>Subscriptions</Title>
            <Text secondary>Every paying account, its plan and how healthy it is.</Text>
          </Col>
          <Row sm>
            <Button secondary><Svg size={15}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg> Export</Button>
            <Button filled><Svg size={15}><path d="M12 5v14M5 12h14" /></Svg> Add customer</Button>
          </Row>
        </Row>

        <Card noPadding noGap>
          <Row tag="nav" aria-label="Views" noGap relative overflowXAuto borderB className="px-3">
            {views.map((v, i) => (
              <NavLink key={v.label} href={`/subscriptions?view=${v.label.toLowerCase()}`} ghost sharp wFit indicatorBottom whitespaceNowrap active={i === 0} secondary={i !== 0}>
                {v.label} <Badge xs tabularNums>{v.count}</Badge>
              </NavLink>
            ))}
          </Row>

          <Row justifyBetween flexWrap className="px-4 py-3">
            {selected.length ? (
              <Row sm>
                <Text sm fontMedium>{selected.length} selected</Text>
                <Button ghost secondary onClick={() => setSelected([])}>Clear</Button>
                <Button secondary>Assign owner</Button>
                <Button secondary mobileHide>Send reminder</Button>
              </Row>
            ) : (
              <Input aria-label="Search subscriptions" placeholder="Search company, contact or domain" startSection={<SearchIcon />} className="w-80 max-mobile:w-full" />
            )}
            <Row sm>
              <Button secondary><Svg size={15}><path d="M4 6h16M7 12h10M10 18h4" /></Svg> Plan</Button>
              <Button secondary mobileHide><Svg size={15}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></Svg> Owner</Button>
              <IconButton secondary aria-label="Choose columns"><Svg size={15}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16M15 4v16" /></Svg></IconButton>
            </Row>
          </Row>

          {/* The table, from 768px */}
          <Col noGap relative overflowXAuto borderT mobileHide>
            <Table hoverable alignMiddle tabularNums>
              <Thead>
                <Tr secondary>
                  <Th className="w-10 pl-4">
                    <Checkbox aria-label="Select all" checked={allOn} onChange={() => setSelected(allOn ? [] : rows.map((r) => r.id))} />
                  </Th>
                  <Th secondary fontMedium>Customer</Th>
                  <Th secondary fontMedium>Plan</Th>
                  <Th secondary fontMedium>Status</Th>
                  <Th secondary fontMedium textRight aria-sort="descending"><Row xs justifyEnd>MRR <SortIcon /></Row></Th>
                  <Th secondary fontMedium>Seats</Th>
                  <Th secondary fontMedium>Health</Th>
                  <Th secondary fontMedium>Renews</Th>
                  <Th secondary fontMedium>Owner</Th>
                  <Th className="w-12"><Text srOnly>Actions</Text></Th>
                </Tr>
              </Thead>
              <Tbody>
                {rows.map((r) => (
                  <Tr key={r.id} aria-selected={selected.includes(r.id)} accent={selected.includes(r.id)}>
                    <Td className="pl-4"><Checkbox aria-label={`Select ${r.company}`} checked={selected.includes(r.id)} onChange={() => toggle(r.id)} /></Td>
                    <Td>
                      <Row sm>
                        <Avatar sm src={r.avatar && face(r.avatar)} name={r.contact} />
                        <Col noGap>
                          <Text sm fontMedium primary whitespaceNowrap>{r.company}</Text>
                          <Text xs tertiary whitespaceNowrap>{r.contact}, {r.domain}</Text>
                        </Col>
                      </Row>
                    </Td>
                    <Td><Text sm primary>{r.plan}</Text></Td>
                    <Td><StatusBadge status={r.status} /></Td>
                    <Td textRight><Text sm primary fontMedium>{r.mrr}</Text></Td>
                    <Td><Text sm secondary whitespaceNowrap>{r.seats[0]} of {r.seats[1]}</Text></Td>
                    <Td><Health score={r.health} /></Td>
                    <Td><Text sm secondary whitespaceNowrap>{r.renews}</Text></Td>
                    <Td><Text sm primary whitespaceNowrap>{r.owner}</Text></Td>
                    <Td>
                      <Menu trigger={<IconButton xs ghost secondary aria-label={`Actions for ${r.company}`}><MoreIcon /></IconButton>}>
                        <MenuItem href={`/customers/${r.id}`}>Open customer</MenuItem>
                        <MenuItem>Change plan</MenuItem>
                        <MenuItem>Email {r.contact.split(" ")[0]}</MenuItem>
                      </Menu>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Col>

          {/* One card per account on a phone */}
          <Col noGap divided borderT mobileShow>
            {rows.map((r) => (
              <Row key={r.id} itemsStart className="p-4">
                <Checkbox aria-label={`Select ${r.company}`} checked={selected.includes(r.id)} onChange={() => toggle(r.id)} />
                <Col sm flex1 minW0>
                  <Row justifyBetween itemsStart>
                    <Row sm minW0>
                      <Avatar sm src={r.avatar && face(r.avatar)} name={r.contact} />
                      <Col noGap minW0>
                        <Text sm fontMedium truncate>{r.company}</Text>
                        <Text xs tertiary truncate>{r.plan}, renews {r.renews.replace(/^(Trial ends|Ends) /, "")}</Text>
                      </Col>
                    </Row>
                    <Text sm fontMedium tabularNums>{r.mrr}</Text>
                  </Row>
                  <Row justifyBetween>
                    <StatusBadge status={r.status} />
                    <Health score={r.health} />
                  </Row>
                </Col>
              </Row>
            ))}
          </Col>

          <Row justifyBetween borderT className="px-4 py-3">
            <Text sm secondary tabularNums>1 to 8 of 1,284</Text>
            <Row xs>
              <Button secondary disabled>Previous</Button>
              <Button secondary>Next</Button>
            </Row>
          </Row>
        </Card>
      </Stack>
    </Col>
  );
}
