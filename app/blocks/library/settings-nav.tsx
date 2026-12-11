import { Badge, Col, NavLink, Row, Text } from "@vaneui/ui";
import { Svg } from "./_shared";

const sections = [
  { group: "Account", items: [
    { href: "/settings/profile", label: "Profile", icon: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></> },
    { href: "/settings/notifications", label: "Notifications", icon: <path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /> },
    { href: "/settings/security", label: "Security", icon: <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></> },
  ] },
  { group: "Workspace", items: [
    { href: "/settings/general", label: "General", icon: <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /></> },
    { href: "/settings/members", label: "Members", count: 8, icon: <><circle cx="9" cy="8" r="4" /><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4a4 4 0 0 1 0 8M22 20c0-3-2-5-5-5.5" /></> },
    { href: "/settings/billing", label: "Billing", icon: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18" /></> },
    { href: "/settings/integrations", label: "Integrations", icon: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><path d="M14 6.5h3.5V10M10 17.5H6.5V14" /></> },
    { href: "/settings/api", label: "API keys", icon: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l3 3" /></> },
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
                  <Svg>{item.icon}</Svg> {item.label}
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
