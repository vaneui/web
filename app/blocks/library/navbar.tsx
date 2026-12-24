import { Button, Col, Container, Divider, IconButton, Kbd, Link, Menu, MenuItem, MenuLabel, NavLink, Row, Section, Text } from "@vaneui/ui";
import { Bell, ChevronDown, FileText, LayoutDashboard, MenuIcon, Search, TrendingUp } from "lucide-react";
import { Logo } from "./_shared";

const product = [
  { href: "/product/dashboards", title: "Dashboards", text: "MRR, churn and retention, updated every hour", icon: LayoutDashboard },
  { href: "/product/alerts", title: "Churn alerts", text: "A message when an account starts to slip", icon: Bell },
  { href: "/product/forecasts", title: "Forecasts", text: "Next quarter's revenue from today's data", icon: TrendingUp },
  { href: "/product/reports", title: "Board reports", text: "The monthly numbers, ready to send", icon: FileText },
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
        <Text tag="span" accent inheritSize><item.icon size={18} /></Text>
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
                <Menu trigger={<NavLink secondary wFit>Product <ChevronDown size={14} /></NavLink>}>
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
                <Search size={14} /> Search <Kbd>⌘K</Kbd>
              </Button>
              <Button href="/signin" ghost secondary tabletHide>Sign in</Button>
              <Button href="/signup" filled>Start free trial</Button>
              <Menu trigger={<IconButton tabletShow ghost secondary aria-label="Open navigation"><MenuIcon size={18} /></IconButton>}>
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
