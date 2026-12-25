import { Button, Row } from "@vaneui/ui";
import { Plus } from "lucide-react";
import { EmptyState, ink, SURFACE, tint } from "./_shared";

/* A spot illustration drawn from the accent and the text colour, so it follows the theme and dark mode */
function ReportsArt() {
  return (
    <svg width="168" height="112" viewBox="0 0 168 112" aria-hidden="true">
      <rect x="30" y="10" width="108" height="76" rx="10" style={{ fill: SURFACE, stroke: ink(14) }} transform="rotate(-6 84 48)" />
      <rect x="22" y="20" width="124" height="84" rx="10" style={{ fill: SURFACE, stroke: ink(18) }} />
      <rect x="34" y="32" width="40" height="6" rx="3" style={{ fill: ink(20) }} />
      {[24, 38, 30, 52, 46, 62].map((h, i) => <rect key={i} x={36 + i * 16} y={92 - h} width="10" height={h} rx="3" style={{ fill: tint(i === 5 ? 100 : 30) }} />)}
    </svg>
  );
}

/** Nothing made yet: what a report is, and two ways to make the first one */
export function EmptyReports() {
  return (
    <EmptyState art={<ReportsArt />} title="No reports yet"
                text="A report keeps a view of your numbers, sends it on a schedule and shows up on the home page.">
      <Row sm flexWrap justifyCenter>
        <Button href="/reports/new" filled><Plus size={14} /> New report</Button>
        <Button href="/reports/templates">Start from a template</Button>
      </Row>
    </EmptyState>
  );
}
