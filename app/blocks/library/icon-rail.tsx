import { Avatar, Col, IconButton, Tooltip, type ColProps } from "@vaneui/ui";
import { Building, ChartColumn, CreditCard, RotateCcw, Settings, TrendingUp } from "lucide-react";
import { Logo } from "./_shared";

export const railNav = [
  { href: "/revenue", label: "Revenue", icon: CreditCard },
  { href: "/retention", label: "Retention", icon: RotateCcw },
  { href: "/customers", label: "Customers", icon: Building },
  { href: "/forecasts", label: "Forecasts", icon: TrendingUp },
  { href: "/reports", label: "Reports", icon: ChartColumn },
];

/** A narrow sidebar of icon links, with the names in tooltips, settings and the signed-in user */
export function IconRail({ current = "/retention", ...props }: { current?: string } & ColProps) {
  return (
    <Col tag="nav" aria-label="Main" noShrink itemsCenter justifyBetween sticky paddingY hDvh className="w-16" {...props}>
      <Col lg itemsCenter>
        <Logo />
        <Col sm noGap itemsCenter>
          {railNav.map((item) => (
            <Tooltip key={item.href} content={item.label} placeRight>
              <IconButton href={item.href} ghost={item.href !== current} secondary aria-label={item.label} aria-current={item.href === current ? "page" : undefined}>
                <item.icon size={18} />
              </IconButton>
            </Tooltip>
          ))}
        </Col>
      </Col>
      <Col sm itemsCenter>
        <Tooltip content="Settings" placeRight>
          <IconButton href="/settings" ghost secondary aria-label="Settings"><Settings size={18} /></IconButton>
        </Tooltip>
        <Avatar sm src="/images/avatars/ana-diaz.svg" name="Ana Diaz" />
      </Col>
    </Col>
  );
}
