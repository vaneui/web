import {
  Avatar, Badge, Button, Card, Col, Divider, IconButton, Input, Kbd, Menu, MenuItem, MenuLabel, NavLink, Progress, Row, Text, Tooltip,
} from "@vaneui/ui";
import { MoreIcon, Svg, face, tint } from "./_shared";

const spaces = [
  { href: "/w/growth", name: "Growth team" },
  { href: "/w/finance", name: "Finance" },
  { href: "/w/success", name: "Customer success" },
];

const workspaceLinks = [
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

/** The sidebar's links and favorites in a menu, for screens below 1024px where both levels hide */
export function WorkspaceMenu({ current = "/inbox" }: { current?: string }) {
  return (
    <Menu trigger={<IconButton tabletShow ghost secondary aria-label="Open navigation"><Svg><path d="M4 6h16M4 12h16M4 18h16" /></Svg></IconButton>}>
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
            <IconButton ghost secondary aria-label="New workspace"><Svg><path d="M12 5v14M5 12h14" /></Svg></IconButton>
          </Tooltip>
        </Col>
        <Col sm itemsCenter>
          <IconButton ghost secondary aria-label="Help"><Svg><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17v.01" /></Svg></IconButton>
          <Avatar sm src={face("ana-diaz")} name="Ana Diaz" />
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
            <Menu trigger={<IconButton xs ghost secondary aria-label="Workspace options"><MoreIcon /></IconButton>}>
              <MenuLabel>Growth team</MenuLabel>
              <MenuItem href="/w/growth/settings">Workspace settings</MenuItem>
              <MenuItem href="/w/growth/members">Invite members</MenuItem>
              <MenuItem href="/w/growth/billing">Billing</MenuItem>
            </Menu>
          </Row>
          <Input aria-label="Search" placeholder="Search" startSection={<Svg size={14}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg>} endSection={<Kbd xs>⌘K</Kbd>} />
          <Col noGap glide tag="nav" aria-label="Main">
            {workspaceLinks.map((item) => (
              <NavLink key={item.href} href={item.href} active={item.href === current} secondary={item.href !== current}>
                <Svg>{item.icon}</Svg> {item.label}
                {item.count ? <Badge xs accent>{item.count}</Badge> : null}
              </NavLink>
            ))}
          </Col>
          <Col sm>
            <Row sm paddingX justifyBetween>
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
          <Row sm paddingX>
            <Col noGap flex1 minW0>
              <Text sm fontMedium truncate>Ana Diaz</Text>
              <Text xs tertiary truncate>ana@fieldnote.app</Text>
            </Col>
            <IconButton ghost secondary aria-label="Sign out"><Svg><path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9" /></Svg></IconButton>
          </Row>
        </Col>
      </Col>
    </Row>
  );
}
