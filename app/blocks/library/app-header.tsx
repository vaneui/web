import {
  Avatar, Button, Col, Divider, IconButton, Input, Kbd, Menu, MenuItem, MenuLabel, NavLink, Row, Text,
} from "@vaneui/ui";
import { Bell, ChevronsUpDown, Search } from "lucide-react";
import { Logo } from "./_shared";

export const appTabs = [
  { href: "/", label: "Overview" },
  { href: "/revenue", label: "Revenue" },
  { href: "/customers", label: "Customers" },
  { href: "/reports", label: "Reports" },
  { href: "/forecasts", label: "Forecasts" },
  { href: "/settings", label: "Settings" },
];

/** A sticky app header: logo, a workspace menu, search, notifications and the account menu over a row of tabs */
export function AppHeader({ current = "/reports" }: { current?: string }) {
  return (
    <Col tag="header" noGap primary borderB sticky className="z-10">
      <Row paddingX justifyBetween className="h-14">
        <Row sm minW0>
          <Logo />
          <Text fontSemibold mobileHide>Fieldnote</Text>
          <Text tertiary mobileHide aria-hidden="true">/</Text>
          {/* min-w-0 lets the button shrink on a narrow phone, and its label ends in an ellipsis */}
          <Menu trigger={
            <Button ghost secondary className="min-w-0">
              <span className="vane-text-run truncate">Growth team</span>
              <ChevronsUpDown size={14} />
            </Button>
          }>
            <MenuLabel>Workspaces</MenuLabel>
            <MenuItem aria-current="true">Growth team</MenuItem>
            <MenuItem>Finance</MenuItem>
            <MenuItem>Customer success</MenuItem>
            <Divider />
            <MenuItem>New workspace</MenuItem>
          </Menu>
        </Row>
        <Row sm>
          <Input aria-label="Search" placeholder="Search reports" tabletHide startSection={<Search size={14} />} endSection={<Kbd xs>⌘K</Kbd>} className="w-64" />
          <IconButton tabletShow ghost secondary aria-label="Search"><Search size={16} /></IconButton>
          <IconButton ghost secondary aria-label="Notifications, 3 unread"><Bell size={16} /></IconButton>
          <Menu trigger={<Button ghost secondary aria-label="Ana Diaz, account"><Avatar xs src="/images/avatars/ana-diaz.svg" name="Ana Diaz" alt="" /><Text tag="span" inheritSize mobileHide>Ana</Text></Button>}>
            <MenuLabel>ana@fieldnote.app</MenuLabel>
            <MenuItem href="/account">Account</MenuItem>
            <MenuItem href="/settings/billing">Billing</MenuItem>
            <Divider />
            <MenuItem href="/signout">Sign out</MenuItem>
          </Menu>
        </Row>
      </Row>
      <Row tag="nav" aria-label="Main" xs paddingX noGap relative overflowXAuto>
        {appTabs.map((t) => (
          <NavLink key={t.href} href={t.href} ghost sharp wFit indicatorBottom whitespaceNowrap active={t.href === current} secondary={t.href !== current}>
            {t.label}
          </NavLink>
        ))}
      </Row>
    </Col>
  );
}
