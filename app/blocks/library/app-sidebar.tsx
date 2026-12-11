import {
  Avatar, Badge, Button, Card, Col, Divider, IconButton, Input, Kbd, NavLink, Progress, Row, Text, type ColProps,
} from "@vaneui/ui";
import { Logo, SearchIcon, Svg, face } from "./_shared";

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

export const nav = [
  { href: "/", label: "Home", icon: icons.home },
  { href: "/dashboard", label: "Dashboard", icon: icons.dashboard },
  { href: "/projects", label: "Projects", icon: icons.projects },
  { href: "/tasks", label: "Tasks", icon: icons.tasks, count: 8 },
  { href: "/reports", label: "Reports", icon: icons.reports },
  { href: "/users", label: "Users", icon: icons.users },
];
export const workspace = [
  { href: "/revenue", label: "Revenue", icon: icons.revenue },
  { href: "/customers", label: "Customers", icon: icons.customers },
  { href: "/invoices", label: "Invoices", icon: icons.invoices },
  { href: "/integrations", label: "Integrations", icon: icons.integrations },
];

/** The app's sidebar: the workspace, search, the main and workspace links, plan usage and the signed-in user */
export function AppSidebar({ current = "/dashboard", ...props }: { current?: string } & ColProps) {
  return (
    <Col tag="aside" noShrink justifyBetween sticky sm padding className="w-64 h-dvh" {...props}>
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
