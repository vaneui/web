# CLAUDE.md — vaneui-web

## What This Is

Next.js documentation website for the VaneUI React component library. Hosted at vaneui.com. This project serves two purposes:
1. **Documentation site** — showcases VaneUI components with interactive examples and guides
2. **VaneUI consumer** — the site itself is built with VaneUI components and should follow VaneUI best practices

## Commands

```bash
npm run dev          # Dev server (localhost:3000), runs typecheck + lint first
npm run build        # Production build (runs typecheck + lint first)
npm run typecheck    # TypeScript type checking
npm run lint         # ESLint
npm test             # Unit tests (lib/**/__tests__ via tsx, scripts/__tests__ via node); pretest generates the examples
npm run screenshot   # Take full-page + section screenshots to screenshots/
npm run screenshot:clean  # Delete screenshots
```

Requires Node.js 24.x. Screenshots require Playwright browsers (`npx playwright install chromium`).

`.github/workflows/test.yml` runs `npm test`, `npm run build` and `npm run audit` for every pull request and every push to `main`.

```bash
npm run audit        # Every built page in Chromium (needs `npm run build` and `npx playwright install chromium`)
node scripts/audit-site.mjs --start --only /docs/basic-components/button,/blocks/pricing-plan
```

`npm run check:new-app` makes a new Next.js app as our guide says, puts every block and every docs page's `tsx demo` samples in it and opens them in `next dev` and after a build (`scripts/new-app-check.mjs`; `-- --only <slugs> --dir <folder>` for a few pages in an app it keeps). `.github/workflows/new-app.yml` runs it every day.

`scripts/audit-site.mjs` starts `next start` on the build and opens every page of the sitemap, with each block page swapped for its preview, in light and dark at 1280, 768, 375 and 320px, and the whole page of two blocks (`BLOCK_PAGES`: one that needs every step above its code, one that needs the fewest), where it also checks those steps against the code. It fails on a page that scrolls sideways, an element past the screen's edge, an overlay off the screen, two texts on one line that do not share a baseline (a count next to its label, a time at the other end of its row), a timeline's dot that is not level with the text beside it, a page error, a console warning or error, an animation that runs forever under reduced motion, a failed request to the site, and axe's serious and critical violations (color contrast included, at 1280px). In a table, and in a list of tokens, it reads each row and fails on a part that is not level with the row's name: a cell, a color or shadow sample, a copy button. On a docs page it fails on a table that breaks a name in code over two lines, keeps a longer piece of code from wrapping at its spaces, or lets its names push the words beside them out of sight at 375px and wider. On a docs page it also opens the HTML cut off after the heading, as a browser first paints it, and fails when the "On this page" navigation is not there yet or the text moves when the rest arrives. On a page with a blueprint drawing it also measures the drawing again (below, at 1024px too, the landing's and the size ladder at 720px, and the landing's at 580px). On the landing it also reads Fig. 01 and the share image (below). It prints one page of each kind (`PRINTED` in the script) from both themes and fails on text that cannot be read on paper: a dark color of the site's own goes in `@media screen`, as the library's do. Then its letters pass opens the pages with a drawing again (below). Then its interaction pass (`scripts/interaction-audit.mjs`) presses keys on one page of each template (`INTERACTION_PAGES`, or the `--only` pages): Tab and Shift+Tab at 1280 and 375px (focus never under the sticky header, never on a see-through control, a visible ring in light and dark), the table of contents, a link to a heading (in full view below the sticky bars), copy buttons and the theme button (announced, focus kept), the code editor's way out, the current page in the phone menu and the docs sidebar, the gallery filter after Back, a block page's long code opening, closing and printed whole (at 1280, 375 and 320px), and a block page without JavaScript. On the same pages it fails on a copy button that says nothing, or "Copied", when the browser refuses the copy, on a link that keeps a click with Ctrl, Cmd, Shift or Alt from the browser (a new tab), on a search dialog that does not say its index could not be loaded, on an editor that brings its sample back over a draft the reader emptied, on an editor that names or takes Ctrl instead of Cmd on a Mac, and on a form in a block's preview that loads another page there when it is sent. `--checks layout`, `--checks letters` or `--checks interaction` runs one pass. Browsers draw letters in two ways, each at its exact width or rounded to a whole px, by the machine they run on. The audit and the tests always ask for one of them, so a finding here is a finding on GitHub too: start Chromium with `browserWith('exact')` or `browserWith('rounded')` (`scripts/interaction-audit.mjs`) and no `args` of your own, or `browser-tests-ci.test.mjs` fails. Only Chromium on Linux rounds letters when asked; elsewhere run `--checks layout,interaction`. The hourly package update runs it too and does not push a release that fails it. A finding that is fine on purpose goes in `ALLOWED` in the script, with its reason.

## Done means checked on a phone and in dark

The unit tests and the build never open a page, and most bugs this site shipped were visible only in a browser: a row that ran past a phone's screen, text that disappeared in dark mode, a card that broke at 320px. Before reporting a page, block or docs change complete:

- Run `npm run build` and `node scripts/audit-site.mjs --start --only <the pages you changed>`; it must report nothing.
- Look at the changed page at 375px and in dark (`npm run screenshot -- --width 375`), not only at desktop width.
- A bug fixed on one page is looked for on the others: the same block part, the same pattern in other blocks, the same docs demo shape. Fix them in the same change.

## Done also means checked with the keyboard

The layout pass opens a page; the interaction pass (`scripts/interaction-audit.mjs`, part of `npm run audit`) uses it. A change to a page template, the header, the sidebar, a copy or toggle button, a code block or an editor runs `node scripts/audit-site.mjs --start --checks interaction --only <a page of each template it touches>`, and a new template adds one page to `INTERACTION_PAGES`. It holds the site to this:

- Tab and Shift+Tab, at 1280 and 375px: focus never stops under a sticky bar, never on a control at opacity below 0.5, never stays on one control, and each kind of control shows a focus ring in light and in dark.
- A control that changes its own label (copy, theme) also says it in a `role="status"` line or with `aria-pressed`, and keeps keyboard focus (no `disabled` while busy: use `aria-disabled`).
- A link that scrolls by script moves focus to its target.
- In Chromium the "On this page" navigation is the last Tab stop of a docs page's main content, though it comes first in the markup (`reading-flow`). Firefox and Safari do not know the property and reach it before the text.
- A component that keeps Tab (a code editor) names its way out, visibly and in its description.
- Navigation marks the current page with `aria-current` in every form (wide nav, phone menu, sidebar) and shows it without scrolling the page.
- State a reader chose on a listing (a filter) is in the URL and survives Back.
- A page that needs JavaScript for its main content has a `<noscript>` fallback.
- No console warning or error (a preload counts when the page never uses the file), and no animation that runs forever under reduced motion: an endless `animate-*` in a demo is `motion-safe:animate-*`.

A check asserts what a reader needs (focus visible, below the header, announced), never the current markup. Wait for React to hydrate a control before pressing a key on it (`untilHydrated`), or the test reads the server markup on a busy machine.

## Three roles: tests, code, review

A change to the site's code (`app/`, `lib/`, `scripts/`) is written by three agents
(`.claude/agents/`), each in a fresh context with only the tools its job needs, because one agent that
writes the code, its tests and its checklist shares its own blind spots with all three:

1. **`test-writer`** writes the tests and audit checks first, from the ask and
   `.claude/checklist.md`, and shows that each fails on the current site. It edits tests and the audit
   scripts only (`__tests__/`, `*.test.*`, `scripts/audit-site.mjs`, `scripts/interaction-audit.mjs`).
2. **`implementer`** makes them pass. It cannot edit a test or the audit (nor its `ALLOWED` list); a
   check it thinks is wrong goes back to the test writer.
3. **`reviewer`** reads the diff against `.claude/checklist.md` in a fresh context, runs the tests,
   the build and the audit on the changed pages, and returns a verdict. It is read-only. A merge to
   `main` waits for its `pass`, and its verdict goes in the pull request.

`.claude/hooks/role-guard.mjs` holds each role to its files. As a `PreToolUse` hook in each agent's
frontmatter it refuses the plain ways to write outside the role's files (the edit tools, redirects,
`cp`, `mv`, `rm`, `sed -i`, `tar`, `rsync`, editors; a folder as a whole only when every file in it
is the role's; a glob by the files it matches now; a path or a command named only when the command
runs, and the files `xargs` adds), git commands that change history, `gh` and `curl` calls that
change GitHub (also through `npx`, `npm exec`, `find -exec` and the other wrappers), package installs
(`npm ci` and a bare `npm install` too), more writing commands (`sort -o`, `sponge`, compressors,
archivers, `awk -i inplace`) and `--fix` runs. The test configuration belongs to the test writer, and no role edits the gate itself
(everything under `.claude` but the rules, `.mcp.json`, `.github/`, the release check, `.npmrc`,
any `.gitattributes`), nor `node_modules`. Start a role at the repository root: its
hook runs `node .claude/hooks/role-guard.mjs` from there and refuses every call when it cannot run.

A script can still write anywhere, so the main session checks each role's work with one copy of the
guard, taken from `HEAD` before the first role, which no role can change, and commits that role's
work on its own right after:

```bash
git fsck --no-dangling --no-progress  # must print nothing: a rewritten object changes what git show returns
guard="$(mktemp -d)/role-guard.mjs"
git --no-replace-objects show HEAD:.claude/hooks/role-guard.mjs > "$guard"
[ "$(git hash-object "$guard")" = "$(git rev-parse HEAD:.claude/hooks/role-guard.mjs)" ] && sha256sum "$guard"
node "$guard" snapshot                # before each role, with nothing uncommitted; prints a digest
node "$guard" verify code <digest>    # after it (tests, code or review)
```

The copy sits in the temporary directory, where roles may write, so `sha256sum "$guard"` must print
the first sum again before every `snapshot` and `verify`. `snapshot` refuses a tree with uncommitted
changes or an object store that fails `git fsck`, and empties the caches the checks read
(`*.tsbuildinfo`, `.eslintcache`, `.cache`, `.next/cache`, the caches in `node_modules`, and
Jest's and tsx's caches in the temporary directory), so the next role and the reviewer run the checks without
anything a role left there. It also refuses a shallow checkout, because `npm run build` fetches the
rest of the history: run `git fetch --unshallow` before the first role.

`verify` first compares, without running any program, what git runs or reads (the git program the
snapshot found on `PATH`, and everything under `.git` but objects, refs and logs: config, hooks,
info, a merge or rebase left in progress), the files outside the repository that git, npm, the shell
and Claude Code read (git's and npm's global settings and the files they include, shell startup
files, Claude settings, agents, skills, commands, hooks and `CLAUDE.md` files in the home folder and above
the repository, the programs on `PATH`), the work tree and the root `node_modules`. Only when none of
those changed does it run git, by that program's absolute path with fsmonitor and hooks off, for the
index, every ref (replace refs too), `git fsck` and the git status of the checkouts next to this one.
It hashes every file of the work tree, tracked, untracked and ignored alike, a `node_modules` below
the root too, so neither git's stat cache, an index flag nor a `.gitignore` hides a change from it,
and it lists a new file that git ignores. It compares the root `node_modules` package by package
from the size, change time and mode of each file, and the `scripts` of `package.json`. It leaves out
`.git`, log files and the caches. In what the checks write (`GENERATED` in the guard, the coverage and
test reports) it hashes only the files a check loads from anywhere: a test or a mock there fails, and
the rest are listed. It lists apart, for the main session to read: a file the build rewrites
(`BUILD_OUTPUTS`, kept only when the change is meant), the files that steer the checks and the roles
(`CLAUDE.md`, `package.json`, `package-lock.json`, `.claude/rules/`) and a change in the git status
of the checkouts next to this one. It does not see other files outside the repository, a process a
role left running or a push. The roles run with the session's credentials,
so this is a guard against a role straying from its job, not a sandbox. The main session hands the
work from one role to the next and does not write the code or the tests itself.
`node --test .claude/hooks/role-guard.test.mjs` tests the guard. Docs pages go through the docs pipeline below and then the reviewer. The hourly
package update (`update-vaneui.yml`) is gated by its own audit run.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript 5.9
- Tailwind CSS v4 with `@vaneui/ui/vars` CSS variables
- `@vaneui/ui` — component library (source in [vaneui/vaneui](https://github.com/vaneui/vaneui), see its CLAUDE.md for full API reference)
- `@vaneui/md` — markdown renderer using Markdoc, renders into VaneUI components
- The site runs the newest `@vaneui/ui` and `@vaneui/md` of the major `package.json` is on. `.github/workflows/update-vaneui.yml` installs the newest release of that major (`@vaneui/ui@^1`, the major read from `package.json`) every hour, tests and builds, then pushes the bump to `main`; after a release you can bump them by hand instead of waiting. The job never installs a new major: it prints a warning in its log, and the upgrade is made by hand in `package.json`.
- `prism-react-renderer` — syntax highlighting in CodeBlock
- `lucide-react` — icons on the site, in the docs demos and in the blocks
- Vercel Analytics, Ahrefs Analytics

## Project Structure

```
app/
  layout.tsx              # Root layout (fonts, ThemeWrapper, analytics)
  page.tsx                # Landing page (assembles landing sections)
  themeWrapper.tsx        # VaneUI ThemeProvider wrapper (client component)
  globals.css             # Tailwind imports, @source for VaneUI, font vars
  constants.ts            # Product branding (title, slogan, GitHub URL)
  not-found.tsx           # 404 page

  components/             # Shared components
    Logo.tsx, ThemeToggle.tsx
    CodeBlock.tsx          # Syntax highlighting with prism-react-renderer
    themes/               # Prism color themes (dark ink / light paper, blue component names only)

  docs/                   # Documentation section
    layout.tsx            # Docs layout (site header, framed sidebar + content, site footer)
    page.tsx              # Docs index (renders DocsIndex.tsx)
    docsMetadata.ts       # Central docs structure config (categories + pages)
    docsSections.ts       # Derived from docsMetadata.ts
    types.ts              # DocsSection, DocsPage, DocsPageProps, DocPageFrontmatter interfaces
    DocsPageContent.tsx   # Renders page header, markdown body + auto-generated props table
    DocsMarkdown.tsx      # Renders markdown via @vaneui/md with custom components
    DocsNav.tsx           # Sidebar navigation
    OnThisPage.tsx        # Right-side table of contents
    DocsTile.tsx          # Hairline page tile (docs index and the "More in" links under each page)
    [category]/[slug]/page.tsx  # Dynamic route for each docs page
    [category]/[slug]/[minor]/page.tsx  # The changelog's older minor versions (/docs/reference/changelog/1-7)

    data/                 # Documentation content
      basic-components/   # Component pages (button.md, badge.md, etc.)
      form-components/    # Form component pages (input.md, field.md, etc.)
      layout-components/  # Layout component pages (card.md, row.md, etc.)
      overlay-components/ # Overlay component pages (modal.md, popup.md, etc.)
      typography-components/  # Typography component pages (text.md, title.md, etc.)
      getting-started/    # Markdown guides (installation.md, core-concepts.md, etc.)
      customization/      # Markdown guides (theming-overview.md, css-variables.md, etc.)
      reference/          # common-props.md

  landing/                # Landing page (blueprint frame design, blue accent)
    Landing.tsx           # Client root: assembles the sections, imports landing.css
    LandingHeader.tsx, LandingFooter.tsx  # Site header and footer, shared by landing, docs and playground (one 80rem frame)
    Hero.tsx, WorksWith.tsx, ComponentsBento.tsx, Principles.tsx, Details.tsx
    fig01.ts              # The lines and labels of Fig. 01, for Hero.tsx and the share image
    Theming.tsx, Agents.tsx, GetStarted.tsx
    frame.tsx             # Shared frame primitives: FrameRow, Band, SectionHead, Eyebrow, InstallBox
    content.ts            # Landing copy and data (features, frameworks, AI clients, nav)
    demos.tsx             # Live component demos for the component grid
    Reveal.tsx            # Scroll-in reveal wrapper, usePrefersReducedMotion
    landing.css           # Frame decoration and motion (lp- prefix), `lp-site` on the other pages; colors come from VaneUI, never re-declare a `--color-*` token
    data/                 # Theming demo data (themes.ts, balanced.ts, playful.ts, strict.ts)

  blueprint/              # Blueprint drawings: a real component enlarged, with its sizes marked
    pages.tsx             # Which docs pages open with a drawing, and the sizes marked on it, by slug
    _drawings/            # The component of each drawing, one client module per slug
    registry.tsx          # Loads the module of a page's own drawing (next/dynamic)
    StillDrawing.tsx, SizeLadder.tsx, ZoomDrawing.tsx  # Component pages, Spacing and Layout, landing
    marks.ts              # Reads every size from the rendered component

  utils/
    stringUtils.ts        # toHtmlId(), createHeadingSlugger(), extractMarkdownHeadings()
```

## Key Patterns

### Documentation Pages

Two types of docs pages, configured in `docsMetadata.ts`:

1. **Component example pages** — have a `componentKey` and a `.md` file with `tsx demo` fences
   - `scripts/build-examples.mjs` turns each `demo` fence into a wrapper under `app/docs/.generated/examples/`, plus one module per page (`_pages/<slug>.tsx`) that `registry.ts` loads with `next/dynamic`, so a page downloads its own demos only
   - `DocsMarkdown.tsx` renders each `demo` fence as a `LivePreview` above its `CodeBlock`
   - A `tsx preview` fence renders the same `LivePreview` box with no `CodeBlock` under it: a live picture for a guide page (the Foundations swatches and do/don't pairs). It is built and type-checked like a `demo` fence and shares its id numbering
   - Props tables are auto-generated from the installed `@vaneui/ui`: the categories and defaults of the component's theme node in `defaultTheme` (the root part of a compound theme, for example `button.main`) and `PropDescriptions`
   - A page that documents several components or parts lists one table per part in its frontmatter: `propsTables: Menu=menu.popup, MenuItem=menu.item` (`Name=theme.node`, comma-separated, in page order). The list replaces the `componentKey` table, and a node that does not exist fails the build. `lib/docs/propsTables.ts` decides a page's tables for the page route, the `.md` route, `llms-full.txt` and search

2. **Markdown guide pages** — have `mdPath` pointing to a `.md` file
   - Rendered by `DocsMarkdown.tsx` using `@vaneui/md`'s `<Md>` component
   - Custom renderers: `MdFence` -> `CodeBlock` (+ `LivePreview` for `demo` and `preview` fences), `MdHeading` -> `SectionTitle`/`Title` with anchor links

**Shared Markdown (includes).** A page can pull in another Markdown file with an include tag on its own line:

```md
{% include "../_partials/install-note.md" %}
```

- The path is relative to the file holding the tag, and a leading `/` resolves from `app/docs/data`. Includes must stay inside `app/docs/data`, and an included file can include others. It loses its frontmatter.
- Files and directories whose name starts with `_` (for example `app/docs/data/_partials/`) are partials, never pages: `build-examples.mjs` skips them and the raw `.md` route does not serve them. A partial's `tsx demo` fences become live demos on each page that includes it, and its wrappers point (`@vane-source`) at the partial's own lines. That holds for an include indented under a list item, but not inside a blockquote: fence extraction skips blockquotes, so `build-examples.mjs` rejects a `tsx`/`jsx` `demo`, `preview`, `hide` or `setup` fence inside one (written in the page, in a partial, or brought in by `> {% include ... %}`), naming the page line. Include a partial with demos outside the blockquote. `build-examples.mjs` warns about a partial that no page includes, since its demos are never type-checked.
- A `tsx setup` fence belongs in the page, never in an included file: the setup applies to the whole expanded page, so `build-examples.mjs` rejects one in an included file, naming the file and line. Two demo fences with the same wrapper key (`<page>-<id>`, for example a partial with an explicit `id` included twice, or sharing an `id` with its page) also fail, naming both locations.
- `lib/docs/includes.mjs` is the one include helper (plain ESM with JSDoc types, so the Next.js code, `tsx` scripts and the plain-node examples build all import it). Every reader of a page's raw Markdown (page route and its table of contents, raw `.md` route, search, `llms.txt`, `build-examples.mjs` through `scripts/lib/doc-pages.mjs`) expands includes through it. A new reader must go through the helper too, or it sees the bare tag. `lib/docs/__tests__/fenceParity.test.ts` checks that the page route and the examples build extract the same fences, and that every `tsx demo` and `tsx preview` fence Markdoc renders finds its entry. `DocsMarkdown.tsx` pairs them by `fenceKey` (`lib/docs/fenceBody.mjs`), which ignores the indentation of a list item or an indented include.
- A missing, cyclic or out-of-root include throws an `IncludeError` whose message starts with the file and line from the repo root (`app/docs/data/basic-components/badge.md:28: Include "x.md" not found`), which fails `check:examples`, `npm run llms` and the build.
- A page's modified date (sitemap, article metadata) is the latest git date among the page and the files it includes (`lastModifiedDate` in `lib/docs/gitDate.ts`).

### Blueprint drawings

A component page opens with a drawing of its component: the real component enlarged, with up to six of its sizes marked. Spacing and Layout opens with the five Button sizes on a ruler, and the landing has a card the camera zooms into.

- `app/blueprint/pages.tsx` is data: one entry per page slug with its `marks` (the word on the label, what is measured, on which part, on which side). Never type a size: `marks.ts` measures it in the browser, so the numbers follow the installed `@vaneui/ui`.
- `app/blueprint/_drawings/<slug>.tsx` holds the component of that drawing at its default size, and `registry.tsx` loads it on its own page only. Do not import a component of a drawing anywhere else: every docs page would download it.
- A new component page needs all five: the entry in `pages.tsx`, the module in `_drawings/`, its line in `registry.tsx`, and its slug in `DRAWN` (`lib/blueprint/__tests__/pages.test.ts`) and in `BLUEPRINTS` (`scripts/audit-site.mjs`). A page that has nothing to measure goes in `LEFT_OUT` in that test instead; the test fails until a page is on one of the two lists.
- The letters of a component have their exact widths, also in a browser that rounds those of the page (`text-rendering: geometricPrecision` on `.bp-subject` in `blueprint.css`), so a component as wide as its text ends on the same line everywhere. A script that measures a text of the component on a canvas asks for the same letters, and builds the font from its longhands (`measureIn` in `marks.ts`), because `getComputedStyle(el).font` is empty in forced colors; the labels keep the letters of the page.
- Give the words of a component room: they stay out of its padding at every width and with larger browser text. The second `width` in `pages.tsx` is not only a phone's: a drawing at 1024px, beside the sidebar, takes it too, with the larger paddings of a wide screen.
- Mark only what the component sets. The width of a grid or the height of a textarea is a choice of the example, not a size of the component.
- A label uses one of the words in `WORD_MEASURES` in the audit script; a new word is added there with the measure it stands for. A size the page's own text names (`PAGE_SAYS`) must match the drawing.
- A drawing stands still, but for a Spinner, which turns unless the reader asked for less motion. `useRedraw` holds it upright while the drawing is measured, since a turned ring has a wider box, and the audit (`auditTurning`) compares the drawing with the still one.
- Label a corner with the radius the browser paints (`paintedRadius` in `lib/blueprint/geometry.ts`): a squircle's is `--squircle-scale` times the plain one, and no radius is more than half the shorter side. The word is "Squircle" or "Corner", by the shape the browser draws. The size sits on a line outside the component, as long as the radius, the square corner is faint dashes, and the painted curve is the one heavy line, in `--bp-word`. Nothing of the mark lies on the component. A pill gets no corner mark, since its ends are half its height. A squircle left without one goes in `NO_CORNER_MARK` in the audit script, with the reason.
- The drawings are gray: `--bp-line` for the lines and `--bp-word` for the words and a marked corner are the page's ink mixed into the paper (`blueprint.css`), and a number is in the ink itself. The site's blue (`--lp-mark`) stays out of them, but for focus rings.
- The component stands on the squares of the paper: its corner is a crossing of two lines, and one square is a multiple of 4 of the component's own pixels (`squareFor` in `lib/blueprint/geometry.ts`). Give a new drawing a `width` in `pages.tsx`, or a text in the component, that is a whole number of squares at 1280 and 375px, so that its right edge is on a line too. A height that no square divides goes in `OFF_LINES` in the audit script, with the reason.
- The audit measures each drawing again on its own and fails on a wrong number, a label that is cut off, covered or too faint, a color other than gray, a corner mark that leaves the painted curve or lies on the component, a component off the lines of its squares, and a drawing that changes its height. It also opens each drawing without JavaScript, in print, in forced colors (every mark stays in its place) and with 24px browser text (the landing with 20px and 32px too), and a sample of them when a script is lost and in a browser that knows neither the `scripting` media feature nor `corner-shape`. A page that downloads the drawing of another page fails too. The letters pass opens every page with a drawing once more, in light, at the same widths and with the larger browser text, in a browser that rounds the letters. Its findings say "with letters rounded to whole pixels". Run `--checks letters` as well after a change to a drawing. Waits are counted in time the page has nothing to do, or on its own animations, not by the clock, so a slow machine fails no right page: a new wait uses `within` or `rest` (`scripts/interaction-audit.mjs`).
- Fig. 01 under the landing's headline has lines and labels in the same grays, but is no `[data-blueprint]` drawing and has no squares: its card is live and at its own size, and its labels name props of the code under it, not sizes. `app/landing/fig01.ts` makes its lines and labels from the boxes of the parts (`data-anno`), for the page (`Hero.tsx`) and for the share image (`app/components/ogHome.tsx`) alike, so change both looks there. It lies on the dots of the component tiles, by the same CSS rule (`.lp-dots, .bp-live::before` in `landing.css`): the card is in the middle of them and a whole number of their 16px steps wide and high, so its edges lie midway between two dots. Keep it 576 by 192px, and `CARD_CODE` (`content.ts`) in step with the card. The colors of the share image are typed in `og.tsx`: when a gray in `blueprint.css` or the dots in `landing.css` change, change them too.
- The audit reads Fig. 01 from the pixels of a picture (`figureIssues`): dots like those of the tiles that fade as they do, the card evenly between them and inside the frame, gray lines that end on their parts, a label for each `data-anno-label` that names props its code sample has, and nothing that moves when the switch goes off, the script arrives or colors are forced. Lines, labels and the switch are for screens from 1024px on.

### Changelog pages

The changelog (`packageMdPath: '@vaneui/ui/CHANGELOG.md'`) is split by minor version in `lib/docs/changelog.ts`: `/docs/reference/changelog` shows the intro and the newest minor, then links to the older ones, and each older minor has its own page at `/docs/reference/changelog/<major>-<minor>` (`lib/docs/changelogPages.ts`, sitemap, search). When a new minor ships, the previous one moves to its own page by itself. Release heading ids stay `id-1-6-0`, and a link to an older release on the changelog page is sent to its minor's page in the browser (`MovedReleaseRedirect`). The `.md` route serves the whole file, and llms-full.txt leaves the changelog out (llms.txt lists it under Optional).

### What a block needs

`lib/blocks/needs.ts` reads from the code of a block what the copy needs: the `"use client"` line, which `flattenBlock` then puts first in the file, the packages to install, the stylesheets of the charts and of Markdown, and the Tailwind classes that the installed prebuilt stylesheet lacks. The block page shows them as steps above the code (`BlockSteps.tsx`). Never add the line or a note about it by hand.

### Long code on block pages

A block page passes `collapseLong` to `CodeBlock`: code of more than 40 lines starts with its first 20 and a "Show all N lines" button (`COLLAPSE_OVER_LINES`, `COLLAPSED_LINES` in `CodeBlock.tsx`). Every line stays in the page's HTML, in Copy and in the browser's find in page, and all of them show without JavaScript and on paper, where the fade and the button are left out.

### Icons

Every interface icon is imported by name from `lucide-react`, under its current name; a block never draws one as an `<svg>`. Company marks and the marks of the blocks' made-up customers stay drawn, and an icon that shares its name with a component of `@vaneui/ui` or `@vaneui/charts` goes by its suffixed name (`MenuIcon`, `LinkIcon`). Only `app/playground/scope.ts` loads the whole set.

### Pictures in the blocks

A library file addresses a picture as `/images/...`, so the previews load it from the page's own host, and `lib/blocks/flatten.ts` writes the full `https://vaneui.com/images/...` in the copy, so it shows in any project. A person written into the markup has the picture's address there: `<Avatar src="/images/avatars/ana-diaz.svg" name="Ana Diaz" />`. People in sample data are found by name, with `face(person.name)` from `_shared.tsx`: the data never holds a file name, and `noPhoto` marks someone who shows initials. A block that finds people this way may use `face("Ana Diaz")` for a person in its markup too, because its copy holds the helper anyway.

### Adding a New Component Example Page

1. Create `app/docs/data/{category}/{component}.md`
2. Add frontmatter (`componentKey`, `importPath`, `since`) and `tsx demo` fences with examples
3. Register in `docsMetadata.ts` with `slug`, `name`, `description`, and `componentKey`

### Adding a New Markdown Guide

1. Create `app/docs/data/{category}/{slug}.md`
2. Register in `docsMetadata.ts` with `slug`, `name`, `description`, and `mdPath`

### VaneUI Usage in This Site

This site uses VaneUI components for its own UI. Follow these conventions:

- Use boolean props API: `<Button primary lg filled>` not className-based styling
- Rely on component defaults — don't specify props that are already true by default
- Use `ThemeProvider` for section-level theme overrides (see `themeWrapper.tsx`, `DocsPageContent.tsx`)
- Use `mergeStrategy="replace"` when examples need a clean theme (see hero card demo)
- Layout: `Section` > `Container` > `Stack`/`Row`/`Col` > content components
- Typography hierarchy: `PageTitle` (h1) > `SectionTitle` (h2) > `Title` (h3) > `Text` (p)
- Responsive: use `mobileStack`/`tabletStack`/`laptopStack` on Row to collapse it to a column at those breakpoints (Stack is already a column), `mobileHide`/`tabletHide` for visibility
- Prefer VaneUI props over Tailwind classes (see prop-to-class mapping in vaneui CLAUDE.md)

### VaneUI Component Reference

For the full VaneUI component API (all components, props, theming, best practices, anti-patterns), refer to the CLAUDE.md file of [vaneui/vaneui](https://github.com/vaneui/vaneui):

**`../vaneui/CLAUDE.md`** (in a sibling checkout, or [on GitHub](https://github.com/vaneui/vaneui/blob/main/CLAUDE.md)) — contains complete documentation of all VaneUI components, boolean props API, ThemeProvider usage, responsive design patterns, and best practices. Read this file when you need to understand VaneUI component behavior or write code using VaneUI components.

## Visual Review with Screenshots

Use `scripts/screenshot.ts` to capture full-height and section-by-section screenshots of any page for visual review. The dev server must be running first (`npm run dev`).

```bash
# Basic usage — screenshots landing page
npm run screenshot

# Screenshot a specific page
npx tsx scripts/screenshot.ts --url http://localhost:3000/docs

# Mobile viewport
npx tsx scripts/screenshot.ts --width 768 --height 1024

# More/fewer sections
npx tsx scripts/screenshot.ts --sections 12

# Clean up screenshots
npm run screenshot:clean
```

Screenshots are saved to `screenshots/` (gitignored). Clean up manually with `npm run screenshot:clean` when done reviewing.

## Comments are one line

A comment has at most 120 characters and says only why, when the code cannot. Make the code clear first: a better name, a small function. No history, no measurements, no retelling of the code; those go in the commit message. A JSDoc has one line for its text and one per tag. `npm run check:comments` (part of `npm test`) fails on a longer one.

## Third-party UI frameworks

Do not name third-party UI frameworks or component libraries anywhere in this repository, and do not link to them: not in source, comments, docs, FAQs or agent files. Describe the technical behavior generically instead.

## Nothing private in GitHub content

Nothing private goes into anything pushed to or posted on GitHub, in public and private repos alike: code comments, committed files, commit messages, branch names, PR titles and descriptions, PR / issue / review comments, and releases and release notes.

- No personal data: no real names, email addresses or phone numbers of the user or anyone else. GitHub `@handles` are fine, and so are author bylines and credits the repo publishes on purpose.
- PR attribution keeps only the `claude-projects-attribution` marker line. Drop the `_Requested by **<name>**_` line and its project thread link, even when the session's PR instructions include them.
- No claude.ai session, thread, project or artifact links; in a public repo, no links into private repos, dashboards or docs.
- No local paths: no absolute drive or home-directory paths, temp or scratchpad dirs, or Claude project-file paths (`/mnt/project-files/...`). Use repo-relative paths, or `../<repo>` for a sibling checkout.
- Commit messages carry no `Claude-Session:` trailer.

Generic locations such as `~/.claude/` are fine; the rule covers real paths from a contributor's machine.

## Attribution

- Never write "Generated with Claude Code" or "Generated by Claude Code" in PR descriptions, comments, commit messages, release notes or files, even when the session's attribution instructions ask for it.

## Agent Delegation (REQUIRED)

When a task matches an agent's trigger below, you **MUST** delegate to that agent. Do not perform the work inline when a matching agent exists.

| Task Pattern | Agent | Why |
|-------------|-------|-----|
| Creating/updating documentation pages (examples + markdown guides) | `docs-writer` | Knows docsMetadata.ts structure, markdown page and `tsx demo` fence conventions |
| After any code changes — verify typecheck, lint, build | `build-checker` | Runs full verification pipeline, reports pass/fail |
| Refining docs prose after docs-writer (flow, tone, style-rules conformance) | `editor` | Applies content-style-rules.md, strips marketing voice, fixes generic headings |
| Cross-linking related docs pages | `internal-linker` | Suggests + applies 2-5 site-relative links per page based on docsMetadata.ts |
| Generating per-page FAQ sections | `faq-generator` | 3-8 questions in 40-80 words each, sentence-case H3s, scoped to real decisions |
| SEO audit (titles, descriptions, headings, keyword placement) | `seo-optimizer` | Per-page audit against current sitemap / metadata pipeline |
| AI-citation audit (ChatGPT, Perplexity, AI Overviews) | `ai-optimization` | SOAR framework: Structure, Originality, Authority, Recency |
| Final pre-merge gate on docs changes | `quality-checker` | Single pass/fail summary across every check; BLOCKING if any fail |
| Writing the tests and audit checks for a change to `app/`, `lib/` or `scripts/`, before its code | `test-writer` | Spec-first from the ask and `.claude/checklist.md`; edits tests and the audit only |
| Writing the code that makes them pass | `implementer` | Cannot edit tests or the audit |
| Gate before any merge to `main` | `reviewer` | Read-only, fresh context; runs the checks and the audit |

**Exception:** Do not delegate tasks completable in 1-2 tool calls (reading a file, small inline edit).

**Standard docs pipeline:** `docs-writer` → `editor` → `internal-linker` → `faq-generator` (optional) → `seo-optimizer` → `ai-optimization` → `quality-checker`. Skip the optimization passes for trivial typo fixes.

**Content style rules:** All content agents above defer to `.claude/rules/content-style-rules.md` for capitalization, banned headings, dash policy, unit spacing, and marketing-voice ban.
