import type { ReactNode } from "react";
import {
  Avatar, Badge, Button, Card, Col, Grid4, IconButton, Menu, MenuItem, Progress, Row, SegmentedControl,
  SegmentedControlItem, Stack, Table, Tbody, Td, Text, Th, Thead, Title, Tooltip, Tr,
} from "@vaneui/ui";

// One accent hue for the whole screen: the logo, the cohort cells, the bars and the nav marks.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
const tint = (pct: number) => `color-mix(in oklab, ${ACCENT} ${pct}%, transparent)`;
// Illustrated avatars (CC0). Without the files, Avatar shows the initials.
const face = (file: string) => `/images/avatars/${file}.svg`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect width="28" height="28" rx="7" style={{ fill: ACCENT }} />
      <path d="M8 18.5 L12 13.5 L15.5 16.5 L20 9.5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const nav = [
  { href: "/revenue", label: "Revenue", icon: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M16 15h2" /></> },
  { href: "/retention", label: "Retention", icon: <path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /> },
  { href: "/customers", label: "Customers", icon: <path d="M4 21V5l8-3v19M12 8h8v13M2 21h20" /> },
  { href: "/forecasts", label: "Forecasts", icon: <path d="m3 17 6-6 4 4 8-8M15 7h6v6" /> },
  { href: "/reports", label: "Reports", icon: <path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" /> },
];

const kpis = [
  { label: "Net revenue retention", value: "112%", change: "+3 pts", good: true, note: "vs last quarter" },
  { label: "Logo churn", value: "1.9%", change: "-0.4 pts", good: true, note: "vs last month" },
  { label: "Revenue at risk", value: "$8,350", change: "12 accounts", good: false, note: "flagged this week" },
  { label: "Expansion revenue", value: "$14,200", change: "+18%", good: true, note: "vs last month" },
];

// Share of each monthly cohort still paying, by months since signup
const cohorts = [
  { month: "Jul", size: 142, kept: [100, 94, 91, 89, 88, 87] },
  { month: "Aug", size: 156, kept: [100, 95, 92, 90, 89] },
  { month: "Sep", size: 171, kept: [100, 96, 93, 92] },
  { month: "Oct", size: 168, kept: [100, 95, 94] },
  { month: "Nov", size: 189, kept: [100, 97] },
  { month: "Dec", size: 204, kept: [100] },
];

const reasons = [
  { label: "Price", value: 34 },
  { label: "Missing features", value: 22 },
  { label: "Built it in-house", value: 15 },
  { label: "Company closed", value: 12 },
  { label: "Support", value: 9 },
];

const atRisk = [
  { company: "Orbital Freight", contact: "Lucía Fernández", avatar: "lucia-fernandez", mrr: "$1,900", signal: "Card declined twice", risk: "High", owner: "sofia-rossi", ownerName: "Sofia Rossi" },
  { company: "Lumen Studio", contact: "Hannah Weiss", avatar: "hannah-weiss", mrr: "$1,250", signal: "Asked to cancel in January", risk: "High", owner: "sofia-rossi", ownerName: "Sofia Rossi" },
  { company: "Kettle & Co", contact: "Ravi Menon", avatar: "ravi-menon", mrr: "$480", signal: "Logins down 60% in 30 days", risk: "Medium", owner: "kenji-sato", ownerName: "Kenji Sato" },
  { company: "Pinecrest Health", contact: "Amara Nwosu", avatar: "amara-nwosu", mrr: "$6,200", signal: "Renewal in 21 days, no reply", risk: "Medium", owner: "kenji-sato", ownerName: "Kenji Sato" },
];

export function Dashboard({ current = "/retention" }: { current?: string }) {
  return (
    <Row noGap itemsStretch secondary className="min-h-dvh">
      {/* Icon rail, with the names in tooltips */}
      <Col tag="nav" aria-label="Main" noShrink itemsCenter justifyBetween sticky tabletHide className="w-16 h-dvh py-4">
        <Col lg itemsCenter>
          <Logo />
          <Col sm noGap itemsCenter>
            {nav.map((item) => (
              <Tooltip key={item.href} content={item.label} placeRight>
                <IconButton href={item.href} ghost={item.href !== current} secondary aria-label={item.label} aria-current={item.href === current ? "page" : undefined}>
                  <Svg size={18}>{item.icon}</Svg>
                </IconButton>
              </Tooltip>
            ))}
          </Col>
        </Col>
        <Col sm itemsCenter>
          <Tooltip content="Settings" placeRight>
            <IconButton href="/settings" ghost secondary aria-label="Settings"><Svg size={18}><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /></Svg></IconButton>
          </Tooltip>
          <Avatar sm src={face("ana-diaz")} name="Ana Diaz" />
        </Col>
      </Col>

      <Card tag="main" flex1 noPadding noGap minW0 className="m-2 tablet:ml-0">
        <Row justifyBetween borderB flexWrap className="min-h-14 px-4 py-2">
          <Row sm>
            <Menu trigger={<IconButton tabletShow ghost secondary aria-label="Open navigation"><Svg><path d="M4 6h16M4 12h16M4 18h16" /></Svg></IconButton>}>
              {nav.map((item) => (
                <MenuItem key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined}>{item.label}</MenuItem>
              ))}
            </Menu>
            <Title tag="h1">Retention</Title>
          </Row>
          <Row sm>
            <SegmentedControl aria-label="Period" defaultValue="6m" mobileHide>
              <SegmentedControlItem value="6m">6 months</SegmentedControlItem>
              <SegmentedControlItem value="12m">12 months</SegmentedControlItem>
            </SegmentedControl>
            <Button secondary><Svg size={15}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg> Export</Button>
          </Row>
        </Row>

        <Stack flexNoWrap>
          <Grid4 tabularNums className="max-tablet:grid-cols-2">
            {kpis.map((k) => (
              <Card key={k.label}>
                <Text sm secondary>{k.label}</Text>
                <Title tag="p" xl>{k.value}</Title>
                <Row xs flexWrap>
                  <Badge success={k.good} warning={!k.good}>{k.change}</Badge>
                  <Text xs tertiary>{k.note}</Text>
                </Row>
              </Card>
            ))}
          </Grid4>

          <Row itemsStretch desktopStack>
            <Card flex1 minW0 noPadding noGap>
              <Row justifyBetween itemsStart flexWrap className="px-5 pt-5 pb-3">
                <Col noGap>
                  <Title tag="h2">Cohort retention</Title>
                  <Text sm secondary>Share of each month&apos;s new customers still paying</Text>
                </Col>
                <Row xs>
                  <Text xs tertiary>Less</Text>
                  {[20, 40, 60, 80, 100].map((v) => <svg key={v} width="12" height="12" aria-hidden="true"><rect width="12" height="12" rx="3" style={{ fill: tint(v) }} /></svg>)}
                  <Text xs tertiary>More</Text>
                </Row>
              </Row>
              <Col noGap relative overflowXAuto className="px-3 pb-3">
                <Table xs alignMiddle tabularNums noBorder className="border-separate border-spacing-1">
                  <Thead>
                    <Tr>
                      <Th secondary fontMedium>Cohort</Th>
                      <Th secondary fontMedium textRight>Customers</Th>
                      {[0, 1, 2, 3, 4, 5].map((m) => <Th key={m} secondary fontMedium textCenter><Text tag="span" inheritSize whitespaceNowrap>Month {m}</Text></Th>)}
                    </Tr>
                  </Thead>
                  <Tbody>
                    {cohorts.map((c) => (
                      <Tr key={c.month}>
                        <Td><Text sm fontMedium whitespaceNowrap>{c.month} 2026</Text></Td>
                        <Td textRight><Text sm secondary>{c.size}</Text></Td>
                        {[0, 1, 2, 3, 4, 5].map((m) => {
                          const v = c.kept[m];
                          if (v === undefined) return <Td key={m} />;
                          // 85% and below is light, 100% is the full accent
                          const strength = Math.max(14, (v - 84) * 6);
                          return (
                            <Td key={m} textCenter className="rounded-md" style={{ background: tint(strength), color: strength > 55 ? "white" : undefined }}>
                              <Text tag="span" sm inheritColor fontMedium>{v}%</Text>
                            </Td>
                          );
                        })}
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </Col>
            </Card>

            <Card desktopWFull className="w-[320px]">
              <Col noGap>
                <Title tag="h2">Why customers leave</Title>
                <Text sm secondary>From 41 exit surveys since July</Text>
              </Col>
              <Col tabularNums>
                {reasons.map((r) => (
                  <Col key={r.label} xs>
                    <Row justifyBetween>
                      <Text sm>{r.label}</Text>
                      <Text sm fontMedium>{r.value}%</Text>
                    </Row>
                    <Progress xs accent value={r.value} max={40} aria-label={`${r.label}, ${r.value}%`} />
                  </Col>
                ))}
              </Col>
              <Button secondary>Read the survey answers</Button>
            </Card>
          </Row>

          <Card noPadding noGap>
            <Row justifyBetween flexWrap className="px-5 py-4">
              <Col noGap>
                <Title tag="h2">Accounts at risk</Title>
                <Text sm secondary>Flagged by payment, usage and renewal signals</Text>
              </Col>
              <Button secondary>View all 12</Button>
            </Row>
            <Col noGap divided borderT>
              {atRisk.map((a) => (
                <Row key={a.company} justifyBetween className="px-5 py-3" mobileStack itemsStretch>
                  <Row minW0>
                    <Avatar sm src={face(a.avatar)} name={a.contact} />
                    <Col noGap minW0>
                      <Text sm fontMedium truncate>{a.company}</Text>
                      <Text xs tertiary truncate>{a.signal}</Text>
                    </Col>
                  </Row>
                  <Row noShrink justifyBetween tabularNums>
                    <Text sm fontMedium className="w-16 text-right">{a.mrr}</Text>
                    {a.risk === "High" ? <Badge danger dot>High risk</Badge> : <Badge warning dot>Medium</Badge>}
                    <Avatar xs src={face(a.owner)} name={a.ownerName} mobileHide />
                    <Button secondary>Open playbook</Button>
                  </Row>
                </Row>
              ))}
            </Col>
          </Card>
        </Stack>
      </Card>
    </Row>
  );
}
