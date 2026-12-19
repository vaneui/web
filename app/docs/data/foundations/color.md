The VaneUI color system is neutral by default: gray text on a white or near-black surface, one accent for state, and status colors only when something has a status. Each color role is a token, so the same component reads correctly in light and dark mode. This page covers the eight appearances, the three variants, the tokens behind them and five rules for using color.

## The eight appearances and what each is for

**Pick an appearance for its meaning, not its looks.** One appearance applies per component, set with a boolean prop.

| Appearance | Hue | Use it for |
|------------|-----|------------|
| `primary` | neutral gray, chroma 0 | The default of most components. Ink on the page color. |
| `secondary` | neutral gray, chroma 0 | Supporting text, quiet surfaces, tags. |
| `tertiary` | neutral gray, chroma 0 | The lowest-emphasis neutral. |
| `accent` | blue | The current place, a selected or checked state, the brand action. |
| `success` | green | Completed, paid, healthy. |
| `danger` | red | Errors, destructive actions, overdue. |
| `warning` | amber | Needs attention, but not broken. |
| `info` | cyan | Neutral news, tips, in-progress. |

```tsx demo
<Row flexWrap>
  <Badge primary>primary</Badge>
  <Badge>secondary</Badge>
  <Badge tertiary>tertiary</Badge>
  <Badge accent>accent</Badge>
  <Badge success>success</Badge>
  <Badge danger>danger</Badge>
  <Badge warning>warning</Badge>
  <Badge info>info</Badge>
</Row>
```

The three neutrals have no hue, so a screen built from them has no color until you add one on purpose. Typography components default to `inheritAppearance`, so text takes the color of the surface around it.

## Outline, filled and ghost variants

**`outline` is the quiet default variant, `filled` marks the one primary action in a region, and `ghost` is for low-emphasis actions.**

- `outline` (default): the appearance's text and border on the page color. Most controls.
- `filled`: a solid background in the appearance color. One per region, as the focal point.
- `ghost`: no background or border, and a tint on hover. Toolbars, Cancel, Skip, repeated row actions.

```tsx demo
<Row>
  <Button ghost>Skip</Button>
  <Button>Save draft</Button>
  <Button filled>Publish</Button>
</Row>
```

`Checkbox`, `Radio`, `Switch` and `Tooltip` default to `filled`, and `Link` has no variant default.

## Status needs a word or an icon

**Never show status by color alone.**

A reader with color vision loss, a monochrome display or a screen reader gets nothing from a red dot. Pair every status color (`success`, `warning`, `danger`) with a word or an icon.

**Do:** a status color together with its word.

```tsx demo
<Row>
  <Badge success dot>Paid</Badge>
  <Badge warning dot>Pending</Badge>
  <Badge danger dot>Overdue</Badge>
</Row>
```

**Don't:** use a status color on content that has no status, such as a navigation item or a heading.

## One accent per screen

**Use `accent` for the current place and for checked or selected state, and keep it to one meaning.**

The `indicatorStart` or `indicatorBottom` mark of an active `NavLink`, a checked `Checkbox`, `Radio` or `Switch`, and the focus ring of the neutral appearances all use the accent blue, so the eye learns that blue means "here" or "on". A second brand color competes with it.

For a different blue, set a seed color (see "Seed colors for a brand color") instead of adding an appearance.

## Color system tokens behind each role

Every appearance reads a family of tokens: text, background, hover, active, filled background, filled hover, filled active, border and focus. Form fields and toggles have their own. Values below are light and dark pairs.

| Token | Light | Dark | Used by |
|-------|-------|------|---------|
| `--color-text-primary` | neutral-950 | neutral-50 | Body text, headings |
| `--color-text-secondary` | neutral 52% | neutral-400 | Supporting text |
| `--color-text-accent` | blue-700 | blue-400 | Accent text and outline controls |
| `--color-text-link` | blue-600 | blue-400 | `Link` |
| `--color-bg-primary` | white | neutral-950 | The page, primary surfaces |
| `--color-bg-raised` | unset (page color) | neutral-900 | Card, Modal, Popup in dark mode |
| `--color-bg-secondary` | neutral-50 | neutral-900 | Secondary surfaces |
| `--color-bg-hover-primary` | neutral-100 | neutral-800 | Hover on primary controls |
| `--color-bg-filled-primary` | neutral-900 | neutral-200 | Filled primary Button |
| `--color-bg-filled-accent` | blue-600 | blue-600 | Filled accent controls |
| `--color-border-primary` | neutral-200 | neutral 28% | Card and Divider edges |
| `--color-border-form` | neutral 89% | neutral 32% | Input, Textarea, Select edges |
| `--color-border-toggle` | neutral 62% | neutral 55% | Checkbox, Radio, Switch edges |
| `--color-bg-form` | white | neutral 17% | Field background |
| `--color-focus-primary` | blue-600 | blue-400 | Focus ring on neutral controls |

The neutral appearances use the accent blue for focus, so focus reads as state. Text on a filled surface has its own tokens (`--color-text-filled-*`): near-white on the neutral fills, white on accent and danger, a light tint of the appearance on the rest. In dark mode a filled primary Button inverts to a light fill with dark text.

## Link color

`Link` is blue by default: `--color-text-link` is blue-600 in light mode and blue-400 in dark mode, and the link is underlined. A link is the one place where color alone is not trusted to say "clickable", which is why the underline stays.

## What the defaults guarantee

- **Text in every appearance and variant reaches 4.5:1** against its surface, on the light page, the dark page and a dark Card. The library's end-to-end contrast sweep asserts this.
- **Checkbox, Radio and Switch edges reach 3:1** against the page and a raised Card (WCAG 1.4.11), because the edge is all that shows the control.
- **Focus indicators on every component reach 3:1** against the page. In dark mode the focus tokens are 400-level colors, 6.8:1 or higher on the neutral-950 page.
- **Text fields use a lighter hairline** (`--color-border-form`). Their label, placeholder and size identify them, and a focused field adds a line and a 3px halo.
- **`prefers-contrast: more`** darkens secondary and tertiary text (neutral 40% and 45% in light mode) and moves borders and the off-Switch track to 3:1 or more against the page.

Check your own pairings with the [contrast checker](/tools/contrast-checker). The [Checking Color Contrast in Light and Dark Mode](/docs/guides/color-contrast-light-dark) guide has the thresholds and the formula.

## Dark mode as light-dark() pairs

Each scheme token is a `light-dark()` pair, declared on every `data-theme` element. `data-theme="dark"` on `<html>` switches the whole page, and on a wrapper it switches a subtree. Dark mode is not an inversion: surfaces step lighter as they rise (page neutral-950, raised neutral-900), text accents move to 400-level colors, and the filled primary Button flips polarity. See [Dark mode](/docs/customization/dark-mode) for the mechanics and for changing a color in both schemes.

## Seed colors for a brand color

**To use your brand color, set a seed, not a hex value in `className`.**

One seed derives the whole palette of an appearance in both schemes: the filled background is the seed, and the text, tints, hover steps, border and focus ring keep its hue.

```css
:root { --seed-accent: #7c3aed; }
.billing { --seed-success: teal; }
```

Seeds exist for `--seed-accent`, `--seed-success`, `--seed-danger`, `--seed-warning` and `--seed-info`. The neutral appearances take no seed. A seed's text and the filled-surface text are chosen for contrast: filled text is white or black, whichever reads on the seed, so a pale seed gets black text. The fill itself is the seed, so check that a filled button or a checked toggle still stands out from the page. See [CSS variables](/docs/customization/css-variables) and [OKLCH color scales](/docs/guides/oklch-color-scales).

## Color on a filled surface

On a filled Card, Section or Alert, the fill decides the color of whatever has no surface of its own, so text stays readable.

- **Keeps its own colors:** outline and filled `Button`, `Badge`, `Chip`, `Code`, `Kbd`, `Avatar`, fields, and the box of a checked toggle.
- **Takes the fill's text color:** `Text`, `Title`, `Link` and `Label` with no appearance of their own, `Breadcrumb`, and a `ghost` `Button` or `IconButton` in a neutral appearance.

```tsx demo
<Card danger filled>
  <Title>Delete this project</Title>
  <Text>The text follows the fill.</Text>
  <Row>
    <Button ghost>Cancel</Button>
    <Button>Delete</Button>
  </Row>
</Card>
```

Inside the Card, the ghost Cancel button takes the fill's text color, so its own appearance does not show. For a colored action on a fill, use an outline or filled Button, which keeps its colors.

## Five rules for using color on a screen

1. **One accent per screen,** with one meaning.
2. **Never color alone for status.** Add a word or an icon.
3. **One `filled` `Button` per region.**
4. **Props, not hex.** Write `<Button danger filled>`, not `className="bg-red-500"`. A hard-coded color skips dark mode, hover, focus and contrast.
5. **Neutral first.** Add a hue only when it tells the reader something.

## Changing the color tokens

To change a token for the whole app, see [CSS variables](/docs/customization/css-variables). To change one in both schemes, declare a `light-dark()` pair as described in [Dark mode](/docs/customization/dark-mode). To set defaults per component, such as filled Buttons everywhere, use [ThemeProvider defaults](/docs/customization/theme-defaults).
