import { Avatar, Col, IconButton, Tooltip, type ColProps } from "@vaneui/ui";
import { Logo, Svg, face } from "./_shared";

export const railNav = [
  { href: "/revenue", label: "Revenue", icon: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M16 15h2" /></> },
  { href: "/retention", label: "Retention", icon: <path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /> },
  { href: "/customers", label: "Customers", icon: <path d="M4 21V5l8-3v19M12 8h8v13M2 21h20" /> },
  { href: "/forecasts", label: "Forecasts", icon: <path d="m3 17 6-6 4 4 8-8M15 7h6v6" /> },
  { href: "/reports", label: "Reports", icon: <path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" /> },
];

/** A narrow sidebar of icon links, with the names in tooltips, settings and the signed-in user */
export function IconRail({ current = "/retention", ...props }: { current?: string } & ColProps) {
  return (
    <Col tag="nav" aria-label="Main" noShrink itemsCenter justifyBetween sticky paddingY className="w-16 h-dvh" {...props}>
      <Col lg itemsCenter>
        <Logo />
        <Col sm noGap itemsCenter>
          {railNav.map((item) => (
            <Tooltip key={item.href} content={item.label} placeRight>
              <IconButton href={item.href} ghost={item.href !== current} secondary aria-label={item.label} aria-current={item.href === current ? "page" : undefined}>
                <Svg size={18}>{item.icon}</Svg>
              </IconButton>
            </Tooltip>
          ))}
        </Col>
      </Col>
      <Col sm itemsCenter>
        <Tooltip content="Settings" placeRight>
          <IconButton href="/settings" ghost secondary aria-label="Settings"><Svg size={18}><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /></Svg></IconButton>
        </Tooltip>
        <Avatar sm src={face("ana-diaz")} name="Ana Diaz" />
      </Col>
    </Col>
  );
}
