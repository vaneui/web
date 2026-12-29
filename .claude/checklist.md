# Change checklist

What a change to vaneui.com is checked against, by the test writer before the code exists and by the
reviewer before it merges (a push to `main` deploys the site). Each line is a place where a site bug
reached readers because no check looked there. A line that does not apply is skipped with the reason.

- **Phone and dark.** The changed pages at 1280, 768, 375 and 320px in light and dark: no sideways
  scroll, nothing past the screen's edge, text at 4.5:1 (`npm run audit`, the layout pass).
- **Keyboard.** Tab and Shift+Tab at 1280 and 375px: focus never under the sticky header, never on a
  see-through control, a visible ring in light and dark; a control that changes its label says so
  (`role="status"` or `aria-pressed`) and keeps focus; a new template adds a page to
  `INTERACTION_PAGES` (the interaction pass).
- **Navigation.** The current page is marked with `aria-current` in the header, the phone menu and
  the sidebar, and shows without scrolling; state a reader chose on a listing is in the URL and
  survives Back.
- **No JavaScript.** A page that needs script for its main content has a `<noscript>` fallback.
- **Console.** No warning or error, no preload the page never uses, no animation that runs forever
  under reduced motion.
- **Family.** A fix to one block, page or demo is looked for in the others: the same block part, the
  same pattern, the same docs demo shape.
- **Library use.** VaneUI props, not plain Tailwind classes, and no props that repeat a default
  (`npm run lint` runs the VaneUI ESLint rules).
- **Docs text.** `.claude/rules/content-style-rules.md` (no em or en dashes, sentence-case headings,
  no marketing words), and every claim about the library true for the installed `@vaneui/ui`,
  `@vaneui/md` and `@vaneui/charts`.
- **Generated files.** `llms.txt`, `llms-full.txt` and the examples are rebuilt from their sources,
  never edited by hand.
- **Outside hosts.** A new script, image or font host is in `lib/security/headers.mjs`.
- **Comments.** One line of 120 characters at most, saying why, and only where the code cannot
  (`npm run check:comments`). No history and no retelling of the code or the test name.
