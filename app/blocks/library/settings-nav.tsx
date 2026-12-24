import { Badge, Col, NavLink, Row, Text } from "@vaneui/ui";
import { Bell, Blocks, CreditCard, Key, Lock, Settings, User, Users } from "lucide-react";

const sections = [
  { group: "Account", items: [
    { href: "/settings/profile", label: "Profile", icon: User },
    { href: "/settings/notifications", label: "Notifications", icon: Bell },
    { href: "/settings/security", label: "Security", icon: Lock },
  ] },
  { group: "Workspace", items: [
    { href: "/settings/general", label: "General", icon: Settings },
    { href: "/settings/members", label: "Members", count: 8, icon: Users },
    { href: "/settings/billing", label: "Billing", icon: CreditCard },
    { href: "/settings/integrations", label: "Integrations", icon: Blocks },
    { href: "/settings/api", label: "API keys", icon: Key },
  ] },
];
const all = sections.flatMap((s) => s.items);

/**
 * The settings sections in two forms: a sticky list grouped by account and workspace, and below
 * 1024px a row of tabs that scrolls sideways. Both sit in the parent's row, so it can stack them.
 */
export function SettingsNav({ current = "/settings/profile" }: { current?: string }) {
  return (
    <>
      <Col tag="nav" aria-label="Settings sections" lg noShrink sticky tabletHide className="w-56 top-6">
        {sections.map((s) => (
          <Col key={s.group} sm>
            <Row sm paddingX><Text xs tertiary fontMedium>{s.group}</Text></Row>
            <Col noGap glide>
              {s.items.map((item) => (
                <NavLink key={item.href} href={item.href} active={item.href === current} secondary={item.href !== current}>
                  <item.icon size={16} /> {item.label}
                  {"count" in item ? <Badge xs>{item.count}</Badge> : null}
                </NavLink>
              ))}
            </Col>
          </Col>
        ))}
      </Col>
      <Row tag="nav" aria-label="Settings sections" noGap tabletShow relative overflowXAuto borderB wFull>
        {all.map((item) => (
          <NavLink key={item.href} href={item.href} ghost sharp wFit indicatorBottom whitespaceNowrap active={item.href === current} secondary={item.href !== current}>
            {item.label}
          </NavLink>
        ))}
      </Row>
    </>
  );
}
