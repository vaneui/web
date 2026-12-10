import type { ReactNode } from "react";
import {
  Avatar, Badge, Button, Card, Col, Divider, IconButton, Input, Kbd, Menu, MenuItem, MenuLabel, NavLink, Progress, Row,
  SegmentedControl, SegmentedControlItem, Stack, Text, Title, Tooltip,
} from "@vaneui/ui";

// One accent hue: the current workspace, the favorites and the unread marks.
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

const spaces = [
  { href: "/w/growth", name: "Growth team" },
  { href: "/w/finance", name: "Finance" },
  { href: "/w/success", name: "Customer success" },
];

const main = [
  { href: "/inbox", label: "Inbox", count: 5, icon: <path d="M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z" /> },
  { href: "/reports", label: "My reports", icon: <path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" /> },
  { href: "/customers", label: "Customers", icon: <path d="M4 21V5l8-3v19M12 8h8v13M2 21h20" /> },
  { href: "/forecasts", label: "Forecasts", icon: <path d="m3 17 6-6 4 4 8-8M15 7h6v6" /> },
  { href: "/goals", label: "Goals", icon: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /></> },
];
const favorites = [
  { href: "/reports/mrr", label: "MRR this year", tone: 100 },
  { href: "/reports/q4-churn", label: "Q4 churn review", tone: 60 },
  { href: "/reports/board-december", label: "Board pack, December", tone: 30 },
];

const MoreIcon = () => <Svg size={14}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></Svg>;

const inbox = [
  { who: "Maya Okafor", avatar: "maya-okafor", text: "commented on Q4 churn review", quote: "Can we split this by plan before Friday's board call?", time: "12 min", unread: true },
  { who: "Payment failed", icon: <path d="M12 8v5M12 16v.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />, tone: "danger", text: "Orbital Freight, $1,900 of MRR at risk", time: "1 h", unread: true },
  { who: "Kenji Sato", avatar: "kenji-sato", text: "shared Board pack, December with you", time: "3 h" },
  { who: "Upgrade", icon: <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />, tone: "success", text: "Brightwave moved to Business, +$700 MRR", time: "Yesterday" },
  { who: "Weekly summary", icon: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />, tone: "accent", text: "is ready: MRR up 3.0%, churn down 0.4 pts", time: "Mon" },
] as const;

export function SidebarWorkspace({ current = "/inbox" }: { current?: string }) {
  return (
    <Row noGap itemsStretch secondary className="min-h-dvh">
      {/* First level: the workspaces */}
      <Col tag="nav" aria-label="Workspaces" noShrink itemsCenter justifyBetween sticky tabletHide className="w-16 h-dvh py-3">
        <Col sm itemsCenter>
          {spaces.map((s, i) => (
            <Tooltip key={s.href} content={s.name} placeRight>
              <IconButton href={s.href} ghost secondary aria-label={s.name} aria-current={i === 0 ? "true" : undefined}>
                <Avatar sm rounded noBorder accent={i === 0} filled={i === 0} name={s.name} alt="" />
              </IconButton>
            </Tooltip>
          ))}
          <Tooltip content="New workspace" placeRight>
            <IconButton ghost secondary aria-label="New workspace"><Svg><path d="M12 5v14M5 12h14" /></Svg></IconButton>
          </Tooltip>
        </Col>
        <Col sm itemsCenter>
          <IconButton ghost secondary aria-label="Help"><Svg><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17v.01" /></Svg></IconButton>
          <Avatar sm src={face("ana-diaz")} name="Ana Diaz" />
        </Col>
      </Col>

      {/* Second level: the current workspace */}
      <Col tag="aside" primary noShrink justifyBetween sticky tabletHide className="w-64 h-dvh px-3 py-4">
        <Col lg>
          <Row justifyBetween className="ps-2.5">
            <Col noGap minW0>
              <Text sm fontSemibold>Growth team</Text>
              <Text xs tertiary>8 members, Growth plan</Text>
            </Col>
            <Menu trigger={<IconButton xs ghost secondary aria-label="Workspace options"><MoreIcon /></IconButton>}>
              <MenuLabel>Growth team</MenuLabel>
              <MenuItem href="/w/growth/settings">Workspace settings</MenuItem>
              <MenuItem href="/w/growth/members">Invite members</MenuItem>
              <MenuItem href="/w/growth/billing">Billing</MenuItem>
            </Menu>
          </Row>
          <Input aria-label="Search" placeholder="Search" startSection={<Svg size={14}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg>} endSection={<Kbd xs>⌘K</Kbd>} />
          <Col noGap glide tag="nav" aria-label="Main">
            {main.map((item) => (
              <NavLink key={item.href} href={item.href} active={item.href === current} secondary={item.href !== current}>
                <Svg>{item.icon}</Svg> {item.label}
                {item.count ? <Badge xs accent>{item.count}</Badge> : null}
              </NavLink>
            ))}
          </Col>
          <Col sm>
            <Row justifyBetween className="ps-2.5">
              <Text xs tertiary fontMedium>Favorites</Text>
              <IconButton xs ghost secondary aria-label="Add a favorite"><Svg size={14}><path d="M12 5v14M5 12h14" /></Svg></IconButton>
            </Row>
            <Col noGap glide tag="nav" aria-label="Favorites">
              {favorites.map((f) => (
                <NavLink key={f.href} href={f.href} secondary>
                  <svg width="16" height="16" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="3" style={{ fill: tint(f.tone) }} /></svg>
                  <Text tag="span" inheritSize truncate>{f.label}</Text>
                </NavLink>
              ))}
            </Col>
          </Col>
        </Col>
        <Col>
          <Card sm>
            <Row justifyBetween>
              <Text sm fontMedium>Trial ends in 9 days</Text>
              <Text xs tertiary tabularNums>5 of 14</Text>
            </Row>
            <Progress xs accent value={36} aria-label="Trial days used" />
            <Text xs secondary>Pick a plan to keep your reports and alerts.</Text>
            <Button filled>Choose a plan</Button>
          </Card>
          <Divider />
          <Row sm className="ps-2.5">
            <Col noGap flex1 minW0>
              <Text sm fontMedium truncate>Ana Diaz</Text>
              <Text xs tertiary truncate>ana@fieldnote.app</Text>
            </Col>
            <IconButton ghost secondary aria-label="Sign out"><Svg><path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9" /></Svg></IconButton>
          </Row>
        </Col>
      </Col>

      {/* The page */}
      <Col tag="main" flex1 minW0 noGap primary borderL>
        <Row justifyBetween borderB className="h-14 px-4">
          <Row sm>
            <Menu trigger={<IconButton tabletShow ghost secondary aria-label="Open navigation"><Svg><path d="M4 6h16M4 12h16M4 18h16" /></Svg></IconButton>}>
              <MenuLabel>Growth team</MenuLabel>
              {[...main, ...favorites].map((item) => (
                <MenuItem key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined}>{item.label}</MenuItem>
              ))}
            </Menu>
            <Title tag="h1">Inbox</Title>
            <Badge accent>5 new</Badge>
          </Row>
          <Button ghost secondary>Mark all read</Button>
        </Row>
        <Stack flexNoWrap>
          <SegmentedControl aria-label="Show" defaultValue="all">
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            <SegmentedControlItem value="mentions">Mentions</SegmentedControlItem>
            <SegmentedControlItem value="alerts">Alerts</SegmentedControlItem>
          </SegmentedControl>
          <Card noPadding>
            <Col noGap divided>
              {inbox.map((n) => (
                <Row key={n.text} itemsStart className="px-4 py-3">
                  {"avatar" in n ? (
                    <Avatar sm src={face(n.avatar)} name={n.who} />
                  ) : (
                    <Col danger={n.tone === "danger"} success={n.tone === "success"} accent={n.tone === "accent"} noGap noShrink itemsCenter justifyCenter pill className="size-8">
                      <Svg>{n.icon}</Svg>
                    </Col>
                  )}
                  <Col xs noGap flex1 minW0>
                    <Text sm><Text tag="span" inheritSize fontMedium>{n.who}</Text> {n.text}</Text>
                    {"quote" in n ? <Text sm secondary>&ldquo;{n.quote}&rdquo;</Text> : null}
                  </Col>
                  <Row xs noShrink>
                    <Text xs tertiary whitespaceNowrap>{n.time}</Text>
                    {"unread" in n ? <svg width="8" height="8" role="img" aria-label="Unread"><circle cx="4" cy="4" r="4" style={{ fill: ACCENT }} /></svg> : null}
                  </Row>
                </Row>
              ))}
            </Col>
          </Card>
        </Stack>
      </Col>
    </Row>
  );
}
