import {
  Avatar, Badge, Breadcrumb, BreadcrumbItem, Button, Card, Col, Container, Divider, IconButton, Menu, MenuItem, NavLink, Row,
  Text, Title,
} from "@vaneui/ui";
import { Calendar, Ellipsis, Globe, Mail, MapPin, Plus } from "lucide-react";
import { face } from "./_shared";

// The customer's own logo; it takes the text color, so it follows light and dark
function HalcyonMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 12a9 9 0 0 1 18 0z" fill="currentColor" />
      <path d="M3 15.5h18M6 19h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const tabs = [
  { href: "/customers/halcyon-labs", label: "Overview" },
  { href: "/customers/halcyon-labs/revenue", label: "Revenue" },
  { href: "/customers/halcyon-labs/activity", label: "Activity", count: 12 },
  { href: "/customers/halcyon-labs/invoices", label: "Invoices" },
  { href: "/customers/halcyon-labs/contacts", label: "Contacts", count: 4 },
  { href: "/customers/halcyon-labs/notes", label: "Notes" },
];

const meta = [
  { icon: Globe, text: "halcyonlabs.io" },
  { icon: MapPin, text: "Berlin, Germany" },
  { icon: Calendar, text: "Customer since Mar 2024" },
];

/** A record's header: breadcrumb, logo, name with status badges, details, actions and a row of tabs with counts */
export function RecordHeader({ current = "/customers/halcyon-labs" }: { current?: string }) {
  return (
    <Col tag="header" noGap primary borderB>
      <Container itemsStretch>
        <Col className="px-6 pt-6 max-mobile:px-4 max-mobile:pt-4">
          <Breadcrumb>
            <BreadcrumbItem href="/customers">Customers</BreadcrumbItem>
            <BreadcrumbItem href="/customers?plan=enterprise">Enterprise</BreadcrumbItem>
            <BreadcrumbItem>Halcyon Labs</BreadcrumbItem>
          </Breadcrumb>

          <Row justifyBetween itemsStart tabletStack>
            <Row lg itemsStart minW0>
              <Card sm noShrink itemsCenter justifyCenter className="size-16"><HalcyonMark /></Card>
              <Col xs minW0>
                <Row sm flexWrap>
                  <Title tag="h1" xl>Halcyon Labs</Title>
                  <Badge success dot>Active</Badge>
                  <Badge accent>Enterprise</Badge>
                </Row>
                <Row flexWrap className="gap-y-1">
                  {meta.map((m) => (
                    <Row key={m.text} xs>
                      <Text tag="span" tertiary inheritSize><m.icon size={14} /></Text>
                      <Text sm secondary>{m.text}</Text>
                    </Row>
                  ))}
                  <Row xs>
                    <Avatar xs src={face("sofia-rossi")} name="Sofia Rossi" alt="" />
                    <Text sm secondary>Owned by Sofia Rossi</Text>
                  </Row>
                </Row>
              </Col>
            </Row>
            <Row sm noShrink flexWrap>
              <Button secondary><Mail size={15} /> Email Maya</Button>
              <Button filled><Plus size={15} /> Create invoice</Button>
              <Menu trigger={<IconButton secondary aria-label="More actions"><Ellipsis size={16} /></IconButton>}>
                <MenuItem>Add a note</MenuItem>
                <MenuItem>Export to CSV</MenuItem>
                <MenuItem>Copy customer ID</MenuItem>
                <Divider />
                <MenuItem danger>Archive customer</MenuItem>
              </Menu>
            </Row>
          </Row>

          <Row tag="nav" aria-label="Customer" noGap relative overflowXAuto className="-mx-2.5">
            {tabs.map((t) => (
              <NavLink key={t.href} href={t.href} ghost sharp wFit indicatorBottom whitespaceNowrap active={t.href === current} secondary={t.href !== current}>
                {t.label}
                {t.count ? <Badge xs>{t.count}</Badge> : null}
              </NavLink>
            ))}
          </Row>
        </Col>
      </Container>
    </Col>
  );
}
