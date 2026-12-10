import type { ReactNode } from "react";
import { Button, Col, Container, Divider, IconButton, Kbd, Link, Menu, MenuItem, MenuLabel, NavLink, Row, Section, Text } from "@vaneui/ui";

const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";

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

const ChevronDown = () => <Svg size={14}><path d="m6 9 6 6 6-6" /></Svg>;
const MenuIcon = () => <Svg size={18}><path d="M4 6h16M4 12h16M4 18h16" /></Svg>;
const SearchIcon = () => <Svg size={14}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg>;

const product = [
  { href: "/product/dashboards", title: "Dashboards", text: "MRR, churn and retention, updated every hour", icon: <path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" /> },
  { href: "/product/alerts", title: "Churn alerts", text: "A message when an account starts to slip", icon: <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" /> },
  { href: "/product/forecasts", title: "Forecasts", text: "Next quarter's revenue from today's data", icon: <path d="m3 17 6-6 4 4 8-8M15 7h6v6" /> },
  { href: "/product/reports", title: "Board reports", text: "The monthly numbers, ready to send", icon: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5" /> },
];

const links = [
  { href: "/customers", label: "Customers" },
  { href: "/pricing", label: "Pricing" },
  { href: "/docs", label: "Docs" },
  { href: "/changelog", label: "Changelog" },
];

function ProductItem({ item }: { item: (typeof product)[number] }) {
  return (
    <MenuItem href={item.href}>
      <Row sm itemsStart>
        <Text tag="span" accent inheritSize><Svg size={18}>{item.icon}</Svg></Text>
        <Col noGap>
          <Text sm fontMedium>{item.title}</Text>
          <Text xs secondary>{item.text}</Text>
        </Col>
      </Row>
    </MenuItem>
  );
}

export function Navbar({ current = "/pricing" }: { current?: string }) {
  return (
    <Col noGap tag="header">
      {/* The announcement bar: one line, one link, gone on a phone */}
      <Row sm paddingY justifyCenter primary filled mobileHide>
        <Text sm>Forecasts are here: see next quarter&apos;s revenue from today&apos;s data.</Text>
        <Link href="/changelog/forecasts" sm inheritColor fontMedium>Read the post</Link>
      </Row>

      <Section xs borderB>
        <Container itemsStretch>
          <Row justifyBetween>
            <Row xl>
              <Row href="/" xs aria-label="Fieldnote home">
                <Logo />
                <Text lg fontSemibold>Fieldnote</Text>
              </Row>
              <Row tag="nav" aria-label="Main" noGap tabletHide>
                <Menu trigger={<NavLink secondary wFit>Product <ChevronDown /></NavLink>}>
                  {product.map((item) => <ProductItem key={item.href} item={item} />)}
                  <Divider />
                  <MenuItem href="/integrations">See all 40 integrations</MenuItem>
                </Menu>
                {links.map((l) => (
                  <NavLink key={l.href} href={l.href} active={l.href === current} secondary={l.href !== current} wFit>{l.label}</NavLink>
                ))}
              </Row>
            </Row>
            <Row sm>
              <Button href="/search" ghost secondary desktopHide>
                <SearchIcon /> Search <Kbd>⌘K</Kbd>
              </Button>
              <Button href="/signin" ghost secondary tabletHide>Sign in</Button>
              <Button href="/signup" filled>Start free trial</Button>
              <Menu trigger={<IconButton tabletShow ghost secondary aria-label="Open navigation"><MenuIcon /></IconButton>}>
                <MenuLabel>Product</MenuLabel>
                {product.map((item) => <MenuItem key={item.href} href={item.href}>{item.title}</MenuItem>)}
                <Divider />
                {links.map((l) => (
                  <MenuItem key={l.href} href={l.href} aria-current={l.href === current ? "page" : undefined}>{l.label}</MenuItem>
                ))}
                <Divider />
                <MenuItem href="/signin">Sign in</MenuItem>
              </Menu>
            </Row>
          </Row>
        </Container>
      </Section>
    </Col>
  );
}
