import type { CSSProperties, ReactNode } from "react";
import {
  Avatar, AvatarGroup, Badge, Breadcrumb, BreadcrumbItem, Button, Card, Checkbox, Col, Divider, Grid4, IconButton, Input, Kbd,
  Menu, MenuItem, NavLink, Progress, Row, SegmentedControl, SegmentedControlItem, Stack, Table, Tbody, Td, Text, Th, Thead, Title, Tr,
} from "@vaneui/ui";

// One accent hue for the whole screen: the logo, the charts, the usage bars and the nav marks.
const ACCENT = "var(--seed-accent)";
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

const icons = {
  home: <path d="M3 11 12 4l9 7M5 10v10h14V10" />,
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  projects: <path d="M3 6h6l2 2h10v11H3z" />,
  tasks: <path d="m3 6 2 2 3-3M11 7h10M3 16l2 2 3-3M11 17h10" />,
  reports: <path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" />,
  users: <><circle cx="9" cy="8" r="4" /><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4a4 4 0 0 1 0 8M22 20c0-3-2-5-5-5.5" /></>,
  revenue: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M16 15h2" /></>,
  customers: <path d="M4 21V5l8-3v19M12 8h8v13M2 21h20M8 8v.01M8 12v.01M8 16v.01M16 12v.01M16 16v.01" />,
  invoices: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />,
  integrations: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><path d="M14 6.5h3.5V10M10 17.5H6.5V14" /></>,
  support: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><path d="m5.6 5.6 3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="7" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></>,
};

const ChevronsIcon = () => <Svg><path d="m8 9 4-4 4 4M8 15l4 4 4-4" /></Svg>;
const SearchIcon = () => <Svg size={14}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg>;
const MoreIcon = () => <Svg size={14}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></Svg>;
const UpIcon = () => <Svg size={12}><path d="m3 17 6-6 4 4 8-8M15 7h6v6" /></Svg>;
const DownIcon = () => <Svg size={12}><path d="m3 7 6 6 4-4 8 8M15 17h6v-6" /></Svg>;

function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect width="28" height="28" rx="7" style={{ fill: ACCENT }} />
      <path d="M8 18.5 L12 13.5 L15.5 16.5 L20 9.5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// A smooth line through the points (Catmull-Rom as cubic curves)
function smooth(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

function Spark({ data, id }: { data: number[]; id: string }) {
  const w = 84, h = 36, max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => [i * (w / (data.length - 1)), 4 + (h - 8) * (1 - (v - min) / (max - min || 1))] as [number, number]);
  const line = smooth(pts);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ flexShrink: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: ACCENT, stopOpacity: 0.18 }} />
          <stop offset="1" style={{ stopColor: ACCENT, stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" style={{ stroke: ACCENT }} strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const THIS_YEAR = [72, 78, 81, 79, 88, 94, 98, 105, 112, 118, 124.6, 128.4];
const LAST_YEAR = [58, 61, 63, 66, 64, 70, 74, 79, 83, 88, 104.1, 98];
const SURFACE = "var(--color-bg-raised, var(--color-bg-primary))";

// Lines and labels take the text color (currentColor), so the chart follows light and dark
function RevenueChart({ compact = false }: { compact?: boolean }) {
  // The phone layout draws a narrower chart, so the axis labels keep their size.
  const W = compact ? 340 : 600, H = compact ? 220 : 300, L = 44, R = compact ? 12 : 18, T = 10, B = 28, max = 250;
  const gradient = compact ? "revenue-area-compact" : "revenue-area";
  const x = (i: number) => L + i * ((W - L - R) / 11);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const now = THIS_YEAR.map((v, i) => [x(i), y(v)] as [number, number]);
  const prev = LAST_YEAR.map((v, i) => [x(i), y(v)] as [number, number]);
  const hi = 10; // November is selected
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Revenue per month, this year against last year">
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: ACCENT, stopOpacity: 0.16 }} />
          <stop offset="1" style={{ stopColor: ACCENT, stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      {[0, 50, 100, 150, 200, 250].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity="0.08" strokeDasharray={v ? "3 4" : undefined} />
          <text x={L - 10} y={y(v) + 4} textAnchor="end" fontSize="11" fill="currentColor" fillOpacity="0.55">{v ? `$${v}k` : "$0"}</text>
        </g>
      ))}
      {MONTHS.map((m, i) => (compact && i % 2 && i !== hi) ? null : (
        <text key={m} x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity={i === hi ? 1 : 0.55} fontWeight={i === hi ? 500 : 400}>{m}</text>
      ))}
      <path d={smooth(prev)} fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.75" strokeDasharray="4 4" />
      <path d={`${smooth(now)} L${x(11)},${y(0)} L${x(0)},${y(0)} Z`} fill={`url(#${gradient})`} />
      <path d={smooth(now)} fill="none" style={{ stroke: ACCENT }} strokeWidth="2.25" strokeLinecap="round" />
      <line x1={x(hi)} x2={x(hi)} y1={T} y2={y(0)} stroke="currentColor" strokeOpacity="0.2" />
      <circle cx={x(hi)} cy={y(LAST_YEAR[hi])} r="4" style={{ fill: SURFACE }} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.75" />
      <circle cx={x(hi)} cy={y(THIS_YEAR[hi])} r="5" style={{ fill: SURFACE, stroke: ACCENT }} strokeWidth="2.25" />
    </svg>
  );
}

const kpis = [
  { label: "Recurring revenue", value: "$128,430", change: "3.0%", up: true, note: "vs last month", spark: [88, 94, 98, 105, 112, 118, 124.6, 128.4] },
  { label: "Active customers", value: "1,284", change: "4.1%", up: true, note: "vs last month", spark: [1102, 1131, 1150, 1178, 1203, 1232, 1251, 1284] },
  { label: "Net retention", value: "112%", change: "3 pts", up: true, note: "vs last quarter", spark: [104, 105, 107, 106, 108, 110, 109, 112] },
  { label: "Churn rate", value: "1.9%", change: "0.4 pts", up: false, note: "vs last month", spark: [2.9, 2.7, 2.8, 2.5, 2.4, 2.3, 2.1, 1.9] },
];

const plans = [
  { name: "Enterprise", value: "$59,070", share: 46, tone: 100 },
  { name: "Business", value: "$39,810", share: 31, tone: 62 },
  { name: "Pro", value: "$21,830", share: 17, tone: 36 },
  { name: "Starter", value: "$7,720", share: 6, tone: 18 },
];

const customers = [
  { company: "Halcyon Labs", owner: "Maya Okafor", avatar: "maya-okafor", email: "maya@halcyonlabs.io", plan: "Enterprise", status: "Active", mrr: "$4,800", usage: 82, joined: "Dec 7, 2026" },
  { company: "Brightwave", owner: "Jonas Lindqvist", avatar: "jonas-lindqvist", email: "jonas@brightwave.se", plan: "Business", status: "Trial", mrr: "$1,150", usage: 38, joined: "Dec 6, 2026" },
  { company: "Kettle & Co", owner: "Ravi Menon", avatar: "ravi-menon", email: "ravi@kettle.co", plan: "Pro", status: "Active", mrr: "$480", usage: 64, joined: "Dec 5, 2026" },
  { company: "Orbital Freight", owner: "Lucía Fernández", avatar: "lucia-fernandez", email: "lucia@orbitalfreight.com", plan: "Business", status: "Past due", mrr: "$1,900", usage: 91, joined: "Dec 3, 2026" },
  { company: "Pinecrest Health", owner: "Kenji Sato", avatar: "kenji-sato", email: "kenji@pinecrest.health", plan: "Enterprise", status: "Active", mrr: "$6,200", usage: 47, joined: "Dec 2, 2026" },
  { company: "Lumen Studio", owner: "Hannah Weiss", avatar: "hannah-weiss", email: "hannah@lumen.studio", plan: "Starter", status: "Churned", mrr: "$0", usage: 12, joined: "Dec 1, 2026" },
];

/** Revenue by plan as one bar split into segments, with a small gap between them */
function PlanSplit() {
  const starts = plans.map((_, i) => plans.slice(0, i).reduce((sum, p) => sum + p.share, 0));
  return (
    <Row pill overflowHidden role="img" aria-label={plans.map((p) => `${p.name} ${p.share}%`).join(", ")}>
      <svg width="100%" height="10" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
        {plans.map((p, i) => (
          <rect key={p.name} x={starts[i]} width={i < plans.length - 1 ? p.share - 1 : p.share} height="10" style={{ fill: tint(p.tone) }} />
        ))}
      </svg>
    </Row>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "Active") return <Badge success dot>Active</Badge>;
  if (status === "Trial") return <Badge info dot>Trial</Badge>;
  if (status === "Past due") return <Badge danger dot>Past due</Badge>;
  return <Badge dot>Churned</Badge>;
}

const nav = [
  { href: "/", label: "Home", icon: icons.home },
  { href: "/dashboard", label: "Dashboard", icon: icons.dashboard },
  { href: "/projects", label: "Projects", icon: icons.projects },
  { href: "/tasks", label: "Tasks", icon: icons.tasks, count: 8 },
  { href: "/reports", label: "Reports", icon: icons.reports },
  { href: "/users", label: "Users", icon: icons.users },
];
const workspace = [
  { href: "/revenue", label: "Revenue", icon: icons.revenue },
  { href: "/customers", label: "Customers", icon: icons.customers },
  { href: "/invoices", label: "Invoices", icon: icons.invoices },
  { href: "/integrations", label: "Integrations", icon: icons.integrations },
];

function Sidebar({ current }: { current: string }) {
  return (
    <Col tag="aside" noShrink justifyBetween sticky desktopHide sm padding className="w-64 h-dvh">
      <Col lg>
        <Row sm paddingX>
          <Logo />
          <Col noGap flex1 minW0>
            <Text sm fontSemibold>Fieldnote</Text>
            <Text xs tertiary>Growth team</Text>
          </Col>
          <Text tag="span" tertiary inheritSize><ChevronsIcon /></Text>
        </Row>
        <Input aria-label="Search" placeholder="Search" startSection={<SearchIcon />} endSection={<Kbd xs>⌘K</Kbd>} />
        <Col noGap glide tag="nav" aria-label="Main">
          {nav.map((item) => (
            <NavLink key={item.href} href={item.href} indicatorStart active={item.href === current} secondary={item.href !== current}>
              <Svg>{item.icon}</Svg> {item.label}
              {item.count ? <Badge xs>{item.count}</Badge> : null}
            </NavLink>
          ))}
        </Col>
        <Col sm>
          <Row sm paddingX><Text xs tertiary fontMedium>Workspace</Text></Row>
          <Col noGap glide tag="nav" aria-label="Workspace">
            {workspace.map((item) => (
              <NavLink key={item.href} href={item.href} secondary><Svg>{item.icon}</Svg> {item.label}</NavLink>
            ))}
          </Col>
        </Col>
      </Col>
      <Col>
        <Col noGap>
          <NavLink href="/support" secondary><Svg>{icons.support}</Svg> Support</NavLink>
          <NavLink href="/settings" secondary><Svg>{icons.settings}</Svg> Settings</NavLink>
        </Col>
        <Card sm>
          <Col xs noGap>
            <Text sm fontMedium>Events this month</Text>
            <Text xs secondary tabularNums>72,140 of 100,000 on Pro</Text>
          </Col>
          <Progress xs accent value={72} aria-label="Events used" />
          <Button secondary>Upgrade plan</Button>
        </Card>
        <Divider />
        <Row sm paddingX>
          <Avatar sm src={face("ana-diaz")} name="Ana Diaz" />
          <Col noGap flex1 minW0>
            <Text sm fontMedium truncate>Ana Diaz</Text>
            <Text xs tertiary truncate>ana@fieldnote.app</Text>
          </Col>
          <IconButton ghost secondary aria-label="Sign out"><Svg><path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9" /></Svg></IconButton>
        </Row>
      </Col>
    </Col>
  );
}

export function RevenueDashboard({ current = "/dashboard" }: { current?: string }) {
  return (
    <Row noGap itemsStretch secondary className="min-h-dvh" style={{ "--seed-accent": "#2f5bea" } as CSSProperties}>
      <Sidebar current={current} />
      <Card tag="main" flex1 noPadding noGap minW0 className="m-2 ml-0 max-desktop:ml-2">
        <Row paddingX justifyBetween borderB className="h-14">
          <Row sm minW0>
            <Menu trigger={<IconButton desktopShow ghost secondary aria-label="Open navigation"><Svg><path d="M4 6h16M4 12h16M4 18h16" /></Svg></IconButton>}>
              {[...nav, ...workspace].map((item) => (
                <MenuItem key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined}>{item.label}</MenuItem>
              ))}
            </Menu>
            <IconButton desktopHide ghost secondary aria-label="Collapse sidebar"><Svg><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></Svg></IconButton>
            <Divider vertical mobileHide className="h-4" />
            <Breadcrumb mobileHide>
              <BreadcrumbItem href="/">Fieldnote</BreadcrumbItem>
              <BreadcrumbItem href="/dashboard">Dashboard</BreadcrumbItem>
              <BreadcrumbItem>Revenue</BreadcrumbItem>
            </Breadcrumb>
          </Row>
          <Row sm>
            <AvatarGroup xs mobileHide aria-label="People with access">
              <Avatar src={face("maya-okafor")} name="Maya Okafor" />
              <Avatar src={face("ravi-menon")} name="Ravi Menon" />
              <Avatar src={face("kenji-sato")} name="Kenji Sato" />
            </AvatarGroup>
            <Button ghost secondary>Share</Button>
            <IconButton ghost secondary aria-label="Notifications"><Svg><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /></Svg></IconButton>
          </Row>
        </Row>

        <Stack lg gapMd flexNoWrap>
          <Row justifyBetween itemsEnd flexWrap>
            <Col xs noGap>
              <Title tag="h1" xl>Revenue</Title>
              <Text secondary>Good morning, Ana. Here is how Fieldnote did over the last 12 months.</Text>
            </Col>
            <Row sm>
              <Button secondary><Svg size={15}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg> Export</Button>
              <Button filled><Svg size={15}><path d="M12 5v14M5 12h14" /></Svg> New report</Button>
            </Row>
          </Row>

          <Row justifyBetween flexWrap>
            <SegmentedControl aria-label="Period" defaultValue="12m">
              <SegmentedControlItem value="12m">12 months</SegmentedControlItem>
              <SegmentedControlItem value="30d">30 days</SegmentedControlItem>
              <SegmentedControlItem value="7d">7 days</SegmentedControlItem>
              <SegmentedControlItem value="24h">24 hours</SegmentedControlItem>
            </SegmentedControl>
            <Row sm flexWrap>
              <Button secondary><Svg size={15}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Svg> Dec 8, 2025 - Dec 8, 2026</Button>
              <Button secondary><Svg size={15}><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" /><circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="18" r="2" /></Svg> Filters</Button>
            </Row>
          </Row>

          <Grid4 tabularNums className="max-tablet:grid-cols-2">
            {kpis.map((k, i) => (
              <Card key={k.label}>
                <Row justifyBetween>
                  <Text sm secondary>{k.label}</Text>
                  <IconButton xs ghost secondary mobileHide aria-label={`More about ${k.label}`}><MoreIcon /></IconButton>
                </Row>
                <Row justifyBetween itemsEnd>
                  <Title tag="p" xl whitespaceNowrap>{k.value}</Title>
                  <Col noGap mobileHide><Spark data={k.spark} id={`spark-${i}`} /></Col>
                </Row>
                <Row xs flexWrap>
                  <Badge success>{k.up ? <UpIcon /> : <DownIcon />} {k.change}</Badge>
                  <Text xs tertiary>{k.note}</Text>
                </Row>
              </Card>
            ))}
          </Grid4>

          <Row itemsStretch tabletStack tabularNums>
            <Card flex1 minW0>
              <Row justifyBetween itemsStart flexWrap>
                <Col xs noGap>
                  <Text sm secondary>Revenue, last 12 months</Text>
                  <Row sm>
                    <Title tag="p" xl>$1,178,000</Title>
                    <Badge success><UpIcon /> 29.7%</Badge>
                  </Row>
                </Col>
                <Row>
                  <Row xs><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="4" style={{ fill: ACCENT }} /></svg><Text xs secondary>This year</Text></Row>
                  <Row xs><Text tag="span" tertiary inheritSize><svg width="14" height="10" aria-hidden="true"><line x1="0" x2="14" y1="5" y2="5" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" /></svg></Text><Text xs secondary>Last year</Text></Row>
                </Row>
              </Row>
              <Col noGap mobileShow>
                <RevenueChart compact />
              </Col>
              <Col relative noGap mobileHide>
                <RevenueChart />
                <Card xs shadow absolute mobileHide className="top-2 w-44" style={{ left: "calc(88.9% - 11rem - 12px)" }}>
                  <Text xs fontMedium>November 2026</Text>
                  <Row xs justifyBetween><Row xs><svg width="8" height="8" aria-hidden="true"><circle cx="4" cy="4" r="4" style={{ fill: ACCENT }} /></svg><Text xs secondary>This year</Text></Row><Text xs fontMedium>$124,600</Text></Row>
                  <Row xs justifyBetween><Row xs><Text tag="span" tertiary inheritSize><svg width="8" height="8" aria-hidden="true"><circle cx="4" cy="4" r="4" fill="currentColor" /></svg></Text><Text xs secondary>Last year</Text></Row><Text xs fontMedium>$104,100</Text></Row>
                </Card>
              </Col>
            </Card>

            <Card tabletWFull className="w-[340px]">
              <Col xs noGap>
                <Text sm secondary>Recurring revenue by plan</Text>
                <Title tag="p" xl>$128,430</Title>
              </Col>
              <PlanSplit />
              <Col divided>
                {plans.map((p) => (
                  <Row key={p.name} sm justifyBetween paddingY>
                    <Row sm>
                      <svg width="10" height="10" aria-hidden="true"><rect width="10" height="10" rx="3" style={{ fill: tint(p.tone) }} /></svg>
                      <Text sm>{p.name}</Text>
                    </Row>
                    <Row sm>
                      <Text sm fontMedium>{p.value}</Text>
                      <Text sm tertiary textRight className="w-10">{p.share}%</Text>
                    </Row>
                  </Row>
                ))}
              </Col>
              <Button secondary>View plan report</Button>
            </Card>
          </Row>

          <Card noPadding noGap>
            <Row sm padding justifyBetween flexWrap>
              <Col noGap>
                <Title>New and upgraded customers</Title>
                <Text sm secondary>Accounts that joined or changed plan in the last 7 days</Text>
              </Col>
              <Row sm>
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
        </Stack>
      </Card>
    </Row>
  );
}
