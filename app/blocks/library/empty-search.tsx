import { Button, Chip, Row } from "@vaneui/ui";
import { ACCENT, CloseIcon, EmptyState, ink, SURFACE, tint } from "./_shared";

/* A spot illustration drawn from the accent and the text colour, so it follows the theme and dark mode */
function SearchArt() {
  return (
    <svg width="168" height="112" viewBox="0 0 168 112" aria-hidden="true">
      <rect x="18" y="14" width="120" height="84" rx="10" style={{ fill: SURFACE, stroke: ink(18) }} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx="34" cy={32 + i * 18} r="5" style={{ fill: ink(12) }} />
          <rect x="46" y={29 + i * 18} width={[60, 44, 52, 36][i]} height="6" rx="3" style={{ fill: ink(12) }} />
        </g>
      ))}
      <circle cx="118" cy="66" r="22" strokeWidth="6" fill="none" style={{ stroke: ACCENT, fill: SURFACE }} />
      <path d="M134 82 L150 98" strokeWidth="8" strokeLinecap="round" style={{ stroke: ACCENT }} />
      <path d="M110 58 L126 74 M126 58 L110 74" strokeWidth="3" strokeLinecap="round" style={{ stroke: tint(60) }} />
    </svg>
  );
}

/** No results: the filters that caused it, each one removable */
export function EmptySearch() {
  return (
    <EmptyState art={<SearchArt />} title="No customers match"
                text="Nobody on the Enterprise plan is based in Japan yet. Remove a filter to see more.">
      <Row xs flexWrap justifyCenter>
        <Chip tag="button" type="button" cursorPointer focusVisible aria-label="Remove the filter Plan: Enterprise">Plan: Enterprise <CloseIcon /></Chip>
        <Chip tag="button" type="button" cursorPointer focusVisible aria-label="Remove the filter Country: Japan">Country: Japan <CloseIcon /></Chip>
      </Row>
      <Button type="button" ghost>Clear all filters</Button>
    </EmptyState>
  );
}
