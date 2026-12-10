import type { ReactNode } from "react";
import {
  Avatar, Badge, Button, Card, Col, Container, IconButton, Input, Kbd, Menu, MenuItem, MenuLabel, NavLink, Row,
  SegmentedControl, SegmentedControlItem, Stack, Text, Title, Grid3, Divider,
} from "@vaneui/ui";

// One accent hue for the whole screen: the logo, the charts and the current tab.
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

const tabs = [
  { href: "/", label: "Overview" },
  { href: "/revenue", label: "Revenue" },
  { href: "/customers", label: "Customers" },
  { href: "/reports", label: "Reports" },
  { href: "/forecasts", label: "Forecasts" },
  { href: "/settings", label: "Settings" },
];

// Small report previews: the shapes take the accent and the text color, so they follow light and dark
function Preview({ kind }: { kind: "line" | "cohort" | "bars" | "stacked" | "funnel" | "regions" }) {
  const W = 280, H = 96;
  if (kind === "line") {
    const pts = [70, 64, 66, 52, 55, 44, 40, 30, 34, 22, 18, 12];
    const d = pts.map((y, i) => `${i ? "L" : "M"}${12 + i * 23.3},${y}`).join(" ");
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
        <path d={`${d} L268,84 L12,84 Z`} style={{ fill: tint(14) }} />
        <path d={d} fill="none" style={{ stroke: ACCENT }} strokeWidth="2" strokeLinejoin="round" />
        <line x1="12" x2="268" y1="84" y2="84" stroke="currentColor" strokeOpacity="0.12" />
      </svg>
    );
  }
  if (kind === "cohort") {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
        {Array.from({ length: 5 }, (_, r) => Array.from({ length: 10 - r * 2 }, (_, c) => (
          <rect key={`${r}-${c}`} x={12 + c * 25.6} y={6 + r * 17} width="23" height="14" rx="3" style={{ fill: tint(100 - c * 8 - r * 6) }} />
        )))}
      </svg>
    );
  }
  if (kind === "bars") {
    const rows = [92, 64, 48, 30, 18];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
        {rows.map((v, i) => (
          <g key={i}>
            <rect x="12" y={8 + i * 17} width="256" height="11" rx="3" fill="currentColor" fillOpacity="0.06" />
            <rect x="12" y={8 + i * 17} width={v * 2.56} height="11" rx="3" style={{ fill: tint(100 - i * 15) }} />
          </g>
        ))}
      </svg>
    );
  }
  if (kind === "stacked") {
    const cols = [[20, 12, 8], [24, 14, 9], [26, 15, 12], [30, 18, 12], [33, 20, 14], [36, 22, 16], [40, 24, 18], [44, 26, 20]];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
        {cols.map((c, i) => {
          let y = 86;
          return c.map((v, j) => {
            y -= v;
            return <rect key={`${i}-${j}`} x={14 + i * 32.5} y={y} width="22" height={v - 1.5} rx="2" style={{ fill: tint(100 - j * 35) }} />;
          });
        })}
      </svg>
    );
  }
  if (kind === "funnel") {
    const steps = [100, 62, 41, 27];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
        {steps.map((v, i) => (
          <rect key={i} x={12 + i * 65} y={86 - v * 0.78} width="55" height={v * 0.78} rx="4" style={{ fill: tint(100 - i * 20) }} />
        ))}
      </svg>
    );
  }
  const regions = [44, 28, 18, 10];
  let x = 12;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
      {regions.map((v, i) => {
        const w = v * 2.56;
        const el = <rect key={i} x={x} y="30" width={w - 3} height="36" rx="4" style={{ fill: tint(100 - i * 24) }} />;
        x += w;
        return el;
      })}
    </svg>
  );
}

const reports = [
  { href: "/reports/mrr", title: "Monthly recurring revenue", note: "$128,430, up 3.0% this month", kind: "line", owner: "Ana Diaz", avatar: "ana-diaz", updated: "12 min ago", pinned: true },
  { href: "/reports/cohorts", title: "Net retention by cohort", note: "12 monthly cohorts since Jan", kind: "cohort", owner: "Kenji Sato", avatar: "kenji-sato", updated: "1 hour ago", pinned: true },
  { href: "/reports/churn", title: "Churn reasons", note: "Price and missing features lead", kind: "bars", owner: "Sofia Rossi", avatar: "sofia-rossi", updated: "Yesterday" },
  { href: "/reports/expansion", title: "Expansion revenue by plan", note: "Business grew fastest", kind: "stacked", owner: "Ana Diaz", avatar: "ana-diaz", updated: "Dec 8" },
  { href: "/reports/trials", title: "Trial to paid conversion", note: "27% of trials convert", kind: "funnel", owner: "Kenji Sato", avatar: "kenji-sato", updated: "Dec 6" },
  { href: "/reports/regions", title: "Revenue by region", note: "Europe passed North America", kind: "regions", owner: "Sofia Rossi", avatar: "sofia-rossi", updated: "Dec 2" },
] as const;

function Reports() {
  return (
    <>
      <Row justifyBetween itemsEnd flexWrap>
        <Col xs noGap>
          <Title tag="h1" xl>Reports</Title>
          <Text secondary>Saved views of your revenue, shared with the growth team.</Text>
        </Col>
        <Row sm>
          <Button secondary><Svg size={15}><path d="M12 20V9M7 14l5-5 5 5M5 4h14" /></Svg> Import</Button>
          <Button filled><Svg size={15}><path d="M12 5v14M5 12h14" /></Svg> New report</Button>
        </Row>
      </Row>
      <Row justifyBetween flexWrap>
        <SegmentedControl aria-label="Show" defaultValue="all">
          <SegmentedControlItem value="all">All 12</SegmentedControlItem>
          <SegmentedControlItem value="mine">Mine 5</SegmentedControlItem>
          <SegmentedControlItem value="shared">Shared 7</SegmentedControlItem>
        </SegmentedControl>
        <Button secondary><Svg size={15}><path d="M3 6h18M7 12h10M10 18h4" /></Svg> Last updated</Button>
      </Row>
      <Grid3>
        {reports.map((r) => (
          <Card key={r.href} href={r.href} noPadding noGap overflowHidden>
            <Col secondary noGap borderB className="px-4 pt-5 pb-3">
              <Preview kind={r.kind} />
            </Col>
            <Col sm className="p-4">
              <Row justifyBetween itemsStart>
                <Col xs noGap minW0>
                  <Title sm>{r.title}</Title>
                  <Text sm secondary>{r.note}</Text>
                </Col>
                {"pinned" in r ? <Badge xs accent>Pinned</Badge> : null}
              </Row>
              <Row sm>
                <Avatar xs src={face(r.avatar)} name={r.owner} />
                <Text xs secondary>{r.owner}, updated {r.updated}</Text>
              </Row>
            </Col>
          </Card>
        ))}
      </Grid3>
    </>
  );
}

export function AppShell({ current = "/reports", children }: { current?: string; children?: ReactNode }) {
  return (
    <Col noGap secondary className="min-h-dvh">
      <Col tag="header" noGap primary borderB sticky className="z-10">
        <Row justifyBetween className="h-14 px-4">
          <Row sm minW0>
            <Logo />
            <Text fontSemibold mobileHide>Fieldnote</Text>
            <Text tertiary mobileHide aria-hidden="true">/</Text>
            <Menu trigger={<Button ghost secondary>Growth team <Svg size={14}><path d="m8 9 4-4 4 4M8 15l4 4 4-4" /></Svg></Button>}>
              <MenuLabel>Workspaces</MenuLabel>
              <MenuItem aria-current="true">Growth team</MenuItem>
              <MenuItem>Finance</MenuItem>
              <MenuItem>Customer success</MenuItem>
              <Divider />
              <MenuItem>New workspace</MenuItem>
            </Menu>
          </Row>
          <Row sm>
            <Input aria-label="Search" placeholder="Search reports" tabletHide startSection={<Svg size={14}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg>} endSection={<Kbd xs>⌘K</Kbd>} className="w-64" />
            <IconButton tabletShow ghost secondary aria-label="Search"><Svg><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg></IconButton>
            <IconButton ghost secondary aria-label="Notifications, 3 unread"><Svg><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /></Svg></IconButton>
            <Menu trigger={<Button ghost secondary aria-label="Account"><Avatar xs src={face("ana-diaz")} name="Ana Diaz" /><Text tag="span" inheritSize mobileHide>Ana</Text></Button>}>
              <MenuLabel>ana@fieldnote.app</MenuLabel>
              <MenuItem href="/account">Account</MenuItem>
              <MenuItem href="/settings/billing">Billing</MenuItem>
              <Divider />
              <MenuItem href="/signout">Sign out</MenuItem>
            </Menu>
          </Row>
        </Row>
        <Row tag="nav" aria-label="Main" noGap relative overflowXAuto className="px-2">
          {tabs.map((t) => (
            <NavLink key={t.href} href={t.href} ghost sharp wFit indicatorBottom whitespaceNowrap active={t.href === current} secondary={t.href !== current}>
              {t.label}
            </NavLink>
          ))}
        </Row>
      </Col>
      <Container tag="main" primary transparent flex1 itemsStretch>
        <Stack lg flexNoWrap>
          {children ?? <Reports />}
        </Stack>
      </Container>
    </Col>
  );
}
