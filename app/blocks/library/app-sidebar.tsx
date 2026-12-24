import {
  Avatar, Badge, Button, Card, Col, Divider, IconButton, Input, Kbd, NavLink, Progress, Row, Text, type ColProps,
} from "@vaneui/ui";
import {
  Blocks, Building, ChartColumn, ChevronsUpDown, CreditCard, Folder, House, LayoutDashboard, LifeBuoy, ListChecks, LogOut,
  ReceiptText, Search, Settings, Users,
} from "lucide-react";
import { Logo } from "./_shared";

export const nav = [
  { href: "/", label: "Home", icon: House },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: Folder },
  { href: "/tasks", label: "Tasks", icon: ListChecks, count: 8 },
  { href: "/reports", label: "Reports", icon: ChartColumn },
  { href: "/users", label: "Users", icon: Users },
];
export const workspace = [
  { href: "/revenue", label: "Revenue", icon: CreditCard },
  { href: "/customers", label: "Customers", icon: Building },
  { href: "/invoices", label: "Invoices", icon: ReceiptText },
  { href: "/integrations", label: "Integrations", icon: Blocks },
];

/** The app's sidebar: the workspace, search, the main and workspace links, plan usage and the signed-in user */
export function AppSidebar({ current = "/dashboard", ...props }: { current?: string } & ColProps) {
  return (
    <Col tag="aside" noShrink justifyBetween sticky sm padding hDvh className="w-64" {...props}>
      <Col lg>
        <Row sm paddingX>
          <Logo />
          <Col noGap flex1 minW0>
            <Text sm fontSemibold>Fieldnote</Text>
            <Text xs tertiary>Growth team</Text>
          </Col>
          <Text tag="span" tertiary inheritSize><ChevronsUpDown size={16} /></Text>
        </Row>
        <Input aria-label="Search" placeholder="Search" startSection={<Search size={14} />} endSection={<Kbd xs>⌘K</Kbd>} />
        <Col noGap glide tag="nav" aria-label="Main">
          {nav.map((item) => (
            <NavLink key={item.href} href={item.href} indicatorStart active={item.href === current} secondary={item.href !== current}>
              <item.icon size={16} /> {item.label}
              {item.count ? <Badge xs>{item.count}</Badge> : null}
            </NavLink>
          ))}
        </Col>
        <Col sm>
          <Row sm paddingX><Text xs tertiary fontMedium>Workspace</Text></Row>
          <Col noGap glide tag="nav" aria-label="Workspace">
            {workspace.map((item) => (
              <NavLink key={item.href} href={item.href} secondary><item.icon size={16} /> {item.label}</NavLink>
            ))}
          </Col>
        </Col>
      </Col>
      <Col>
        <Col noGap>
          <NavLink href="/support" secondary><LifeBuoy size={16} /> Support</NavLink>
          <NavLink href="/settings" secondary><Settings size={16} /> Settings</NavLink>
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
          <Avatar sm src="/images/avatars/ana-diaz.svg" name="Ana Diaz" />
          <Col noGap flex1 minW0>
            <Text sm fontMedium truncate>Ana Diaz</Text>
            <Text xs tertiary truncate>ana@fieldnote.app</Text>
          </Col>
          <IconButton ghost secondary aria-label="Sign out"><LogOut size={16} /></IconButton>
        </Row>
      </Col>
    </Col>
  );
}
