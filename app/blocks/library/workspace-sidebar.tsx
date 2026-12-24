import {
  Avatar, Badge, Button, Card, Col, Divider, IconButton, Input, Kbd, Menu, MenuItem, MenuLabel, NavLink, Progress, Row, Text, Tooltip,
} from "@vaneui/ui";
import {
  Building, ChartColumn, CircleQuestionMark, Ellipsis, Inbox, LogOut, MenuIcon, Plus, Search, Target, TrendingUp,
} from "lucide-react";
import { tint } from "./_shared";

const spaces = [
  { href: "/w/growth", name: "Growth team" },
  { href: "/w/finance", name: "Finance" },
  { href: "/w/success", name: "Customer success" },
];

const workspaceLinks = [
  { href: "/inbox", label: "Inbox", count: 5, icon: Inbox },
  { href: "/reports", label: "My reports", icon: ChartColumn },
  { href: "/customers", label: "Customers", icon: Building },
  { href: "/forecasts", label: "Forecasts", icon: TrendingUp },
  { href: "/goals", label: "Goals", icon: Target },
];
const favorites = [
  { href: "/reports/mrr", label: "MRR this year", tone: 100 },
  { href: "/reports/q4-churn", label: "Q4 churn review", tone: 60 },
  { href: "/reports/board-december", label: "Board pack, December", tone: 30 },
];

/** The sidebar's links and favorites in a menu, for screens below 1024px where both levels hide */
export function WorkspaceMenu({ current = "/inbox" }: { current?: string }) {
  return (
    <Menu trigger={<IconButton tabletShow ghost secondary aria-label="Open navigation"><MenuIcon size={16} /></IconButton>}>
      <MenuLabel>Growth team</MenuLabel>
      {[...workspaceLinks, ...favorites].map((item) => (
        <MenuItem key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined}>{item.label}</MenuItem>
      ))}
    </Menu>
  );
}

/**
 * A two-level sidebar: a rail of workspaces with their names in tooltips, then the current
 * workspace's links, favorites, a trial card and the user. Both levels stay in view while the page scrolls.
 * Below 1024px both hide and a slim strip shows the menu button; a page that has a header can
 * pass menuButton={false} and put WorkspaceMenu in the header instead.
 */
export function WorkspaceSidebar({ current = "/inbox", menuButton = true }: { current?: string; menuButton?: boolean }) {
  return (
    <Row noGap itemsStretch noShrink>
      {/* Below 1024px: the menu button, at the top of a strip that stays in view */}
      {menuButton && (
        <Col tabletShow noShrink itemsCenter sticky sm paddingY hDvh className="w-14">
          <WorkspaceMenu current={current} />
        </Col>
      )}

      {/* First level: the workspaces */}
      <Col tag="nav" aria-label="Workspaces" noShrink itemsCenter justifyBetween sticky tabletHide sm paddingY hDvh className="w-16">
        <Col sm itemsCenter>
          {spaces.map((s, i) => (
            <Tooltip key={s.href} content={s.name} placeRight>
              <IconButton href={s.href} ghost secondary aria-label={s.name} aria-current={i === 0 ? "true" : undefined}>
                <Avatar sm rounded accent={i === 0} filled={i === 0} name={s.name} alt="" />
              </IconButton>
            </Tooltip>
          ))}
          <Tooltip content="New workspace" placeRight>
            <IconButton ghost secondary aria-label="New workspace"><Plus size={16} /></IconButton>
          </Tooltip>
        </Col>
        <Col sm itemsCenter>
          <IconButton ghost secondary aria-label="Help"><CircleQuestionMark size={16} /></IconButton>
          <Avatar sm src="/images/avatars/ana-diaz.svg" name="Ana Diaz" />
        </Col>
      </Col>

      {/* Second level: the current workspace */}
      <Col tag="aside" primary noShrink justifyBetween sticky tabletHide sm padding hDvh className="w-64">
        <Col lg>
          <Row sm paddingX justifyBetween>
            <Col noGap minW0>
              <Text sm fontSemibold>Growth team</Text>
              <Text xs tertiary>8 members, Growth plan</Text>
            </Col>
            <Menu trigger={<IconButton xs ghost secondary aria-label="Workspace options"><Ellipsis size={14} /></IconButton>}>
              <MenuLabel>Growth team</MenuLabel>
              <MenuItem href="/w/growth/settings">Workspace settings</MenuItem>
              <MenuItem href="/w/growth/members">Invite members</MenuItem>
              <MenuItem href="/w/growth/billing">Billing</MenuItem>
            </Menu>
          </Row>
          <Input aria-label="Search" placeholder="Search" startSection={<Search size={14} />} endSection={<Kbd xs>⌘K</Kbd>} />
          <Col noGap glide tag="nav" aria-label="Main">
            {workspaceLinks.map((item) => (
              <NavLink key={item.href} href={item.href} active={item.href === current} secondary={item.href !== current}>
                <item.icon size={16} /> {item.label}
                {item.count ? <Badge xs accent>{item.count}</Badge> : null}
              </NavLink>
            ))}
          </Col>
          <Col sm>
            <Row sm paddingX justifyBetween>
              <Text xs tertiary fontMedium>Favorites</Text>
              <IconButton xs ghost secondary aria-label="Add a favorite"><Plus size={14} /></IconButton>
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
          <Row sm paddingX>
            <Col noGap flex1 minW0>
              <Text sm fontMedium truncate>Ana Diaz</Text>
              <Text xs tertiary truncate>ana@fieldnote.app</Text>
            </Col>
            <IconButton ghost secondary aria-label="Sign out"><LogOut size={16} /></IconButton>
          </Row>
        </Col>
      </Col>
    </Row>
  );
}
