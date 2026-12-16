import {
  Avatar, Button, Col, Divider, IconButton, Input, Kbd, Menu, MenuItem, MenuLabel, NavLink, Row, Text,
} from "@vaneui/ui";
import { Logo, Svg, face } from "./_shared";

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
              <Svg size={14}><path d="m8 9 4-4 4 4M8 15l4 4 4-4" /></Svg>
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
          <Input aria-label="Search" placeholder="Search reports" tabletHide startSection={<Svg size={14}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg>} endSection={<Kbd xs>⌘K</Kbd>} className="w-64" />
          <IconButton tabletShow ghost secondary aria-label="Search"><Svg><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg></IconButton>
          <IconButton ghost secondary aria-label="Notifications, 3 unread"><Svg><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /></Svg></IconButton>
          <Menu trigger={<Button ghost secondary aria-label="Ana Diaz, account"><Avatar xs src={face("ana-diaz")} name="Ana Diaz" alt="" /><Text tag="span" inheritSize mobileHide>Ana</Text></Button>}>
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
