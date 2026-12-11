import { Button } from "@vaneui/ui";
import { ACCENT, EmptyState, tint } from "./_shared";

/* A spot illustration drawn from the accent, so it follows the theme and dark mode */
function DoneArt() {
  return (
    <svg width="168" height="112" viewBox="0 0 168 112" aria-hidden="true">
      <circle cx="84" cy="56" r="40" style={{ fill: tint(10) }} />
      <circle cx="84" cy="56" r="26" style={{ fill: tint(22) }} />
      <path d="M72 56 L80 64 L97 46" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: ACCENT }} />
      {[[30, 26], [138, 30], [24, 84], [146, 80], [56, 14], [116, 98]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 3 : 4} style={{ fill: tint(40) }} />)}
    </svg>
  );
}

/** Nothing left to do: when the next alert will come, and where to change the rules */
export function EmptyDone() {
  return (
    <EmptyState art={<DoneArt />} title="You're all caught up"
                text="No new alerts since 9:00 this morning. We will tell you in Slack if MRR moves more than 5%.">
      <Button href="/settings/alerts">Change alert rules</Button>
    </EmptyState>
  );
}
