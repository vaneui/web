The VaneUI color system is neutral by default: gray text on a white or near-black surface, one accent that marks state and place, and status colors only when something has a status. Each color role is a token, so the same component reads correctly in light and dark mode. This page covers the eight appearances, the three variants, the tokens behind them and five rules for using color.

## The eight appearances and what each is for

**Pick an appearance for its meaning, not its looks.** One appearance applies per component, set with a boolean prop.

| Appearance | Hue | Use it for |
|------------|-----|------------|
| `primary` | neutral gray, chroma 0 | The default of most components. Ink on the page color. |
| `secondary` | neutral gray, chroma 0 | Descriptions, help text, quiet surfaces, tags, secondary actions such as Cancel. |
| `tertiary` | neutral gray, chroma 0 | A quieter neutral for surfaces and controls. For muted text, use `secondary`. |
| `accent` | blue | Checked and selected controls, the `NavLink` indicator, `Progress`. |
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

The three neutrals have no hue, so a screen built from them has no color until you add one on purpose. `primary` is the neutral ink, not a brand color. Typography components default to `inheritAppearance`, so text takes the color of the surface around it.

## Outline, filled and ghost variants

**`outline` is the quiet default variant, `filled` marks the one primary action in a region, and `ghost` is for low-emphasis actions.**

- `outline` (default): the appearance's text and border on the page color. Most controls, and `<Button secondary>` for Cancel and other secondary actions.
- `filled`: a solid background in the appearance color. One per region, as the focal point.
- `ghost`: no background or border, and a tint on hover. Toolbars and repeated row actions.

A region is a group the reader treats as one task: a Card, a dialog, a form or a toolbar (see [Principles](/docs/foundations/principles)).

```tsx demo
<Row>
  <Button secondary>Cancel</Button>
  <Button>Save draft</Button>
  <Button filled>Publish</Button>
</Row>
```

`Checkbox`, `Radio`, `Switch` and `Tooltip` default to `filled`, and `Link` has no variant default.

## Status needs a word or an icon

**Never show status by color alone.**

A reader with color vision loss, a monochrome display or a screen reader gets nothing from a red dot. Pair every status color (`success`, `warning`, `danger`, `info`) with a word or an icon. A `dot` next to the word is fine. A dot on its own needs an `aria-label`, and even then it shows the status by color only, so put the word next to it on screen.

**Do:** a status color together with its word.

```tsx demo
<Row>
  <Badge success dot>Paid</Badge>
  <Badge warning dot>Pending</Badge>
  <Badge danger dot>Overdue</Badge>
</Row>
```

**Don't:** use a status color on content that has no status, such as a navigation item or a heading. `Mark` is the exception: its highlight uses the warning tint by convention.

## One accent per screen

**`accent` marks state and place: checked and selected controls, the `NavLink` indicator and `Progress`. It is not a second brand color for buttons.**

A checked `Checkbox`, `Radio` or `Switch`, the `indicatorStart` or `indicatorBottom` mark of an active `NavLink` and the `Progress` fill all take the accent, so the eye learns that the accent means "here" or "on". The main action of a region is a neutral `filled` Button, not an accent one. A second brand color competes with the accent.

Focus rings and links are blue by default too, but they read tokens of their own: `--color-focus-primary`, `--color-focus-secondary` and `--color-focus-tertiary` for the focus ring of the neutral appearances, and `--color-text-link` for `Link`.

To use your brand hue, set `--seed-accent` (see "Seed colors for a brand color"). It recolors the accent appearance and the `NavLink` indicator. The neutral focus ring and the link color do not follow it, so set those tokens to your hue as well, as `light-dark()` pairs (see [Dark mode](/docs/customization/dark-mode)), or the screen shows two blues.

## Color system tokens behind each role

Every appearance reads a family of tokens: text, background, hover, active, filled background, filled hover, filled active, border and focus. Form fields and toggles have their own. Values below are light and dark pairs.

| Token | Light | Dark | Used by |
|-------|-------|------|---------|
| `--color-text-primary` | neutral-950 | neutral-50 | Body text, headings |
| `--color-text-secondary` | neutral 51% | neutral-400 | Descriptions and help text |
| `--color-text-accent` | blue, lightness 47.8% | blue-400 | Accent text and outline controls |
| `--color-text-link` | blue-600 | blue-400 | `Link` |
| `--color-bg-primary` | white | neutral-950 | The page, primary surfaces |
| `--color-bg-raised` | unset (page color) | neutral-900 | Card, Modal, Popup in dark mode |
| `--color-bg-secondary` | neutral-50 | neutral-900 | Secondary surfaces |
| `--color-bg-hover-primary` | neutral-100 | neutral-800 | Hover on primary controls |
| `--color-bg-filled-primary` | neutral-900 | neutral-200 | Filled primary Button |
| `--color-bg-filled-accent` | blue-600 | blue-600 | Filled accent controls |
| `--color-border-primary` | neutral-200 | neutral 28% | Card and Divider edges |
| `--color-border-form` | neutral 63% | neutral 58% | Input, Textarea, Select edges |
| `--color-border-toggle` | neutral 62% | neutral 55% | Checkbox, Radio, Switch edges |
| `--color-bg-form` | white | neutral-950 (page color) | Default fields and toggles |
| `--color-focus-primary` | blue-600 | blue-400 | Focus ring on neutral controls |

The neutral appearances draw their focus ring in blue-600 (blue-400 in dark), the same blue as the accent but from their own focus tokens. Text on a filled surface has its own tokens (`--color-text-filled-*`): near-white on the neutral fills, white on accent and danger, a light tint of the appearance on the rest. In dark mode a filled primary Button inverts to a light fill with dark text.

From `@vaneui/ui` 1.16.0, most pressable parts take only the hue and direction of their hover and pressed colors from the hover and active tokens and step from their own resting color, so the pressed step goes on from the hover step. A few components still paint the tokens as written, so keep them at 4.5:1 against the text on them: [CSS variables](/docs/customization/css-variables#where-the-hover-and-pressed-tokens-are-painted) lists where.

The outline `primary` `Input`, `Textarea` and `Select` paint `--color-bg-form`, and so do the `Checkbox` and `Radio` box and the outline or ghost `Switch` track. An app that sets `--color-bg-primary` to recolor those fields sets `--color-bg-form` too.

## Role tokens for your own elements

From `@vaneui/ui` 1.15.0, a page's own elements can read the colors the components paint by what they are, not by appearance. Each resolves in the scheme around it (a dark subtree, a `"system"` region) and under `prefers-contrast: more`.

| Token | What it is |
|-------|-----------|
| `--color-surface` | The page, a primary `Section` |
| `--color-surface-raised`, `--color-surface-overlay` | A primary `Card`; a `Popup`, Menu dropdown or `Modal` (one step lighter than the page in dark mode) |
| `--color-ink`, `--color-ink-secondary`, `--color-ink-tertiary` | Primary, secondary and tertiary text |
| `--color-ink-placeholder` | The placeholder of an outline or read-only `primary` field (the default `Input`), and of a ghost one off a fill. Other fields mix their own text color a step toward their surface |
| `--color-line`, `--color-line-strong` | A `Divider`; the 3:1 edge of an unchecked `Checkbox`, `Radio` or `Switch` |
| `--color-selected`, `--color-on-selected` | A checked accent `Checkbox` and its mark |
| `--color-chart-1` to `--color-chart-8` | A copy of the series colors of `@vaneui/charts`, light and dark |

In a Tailwind v4 build they are utilities too: `bg-surface-raised`, `text-ink-secondary`, `border-line`, `bg-chart-3`.

```tsx
<aside className="bg-surface-raised text-ink-secondary border border-line">...</aside>
```

No component reads these tokens, so setting one restyles nothing of VaneUI's: change the `--color-*` token it names instead. A chart reads its own tokens, so setting a `--color-chart-*` token recolors no chart. `--color-selected`, `--color-on-selected` and `--color-chart-1` follow a `--seed-accent` set on `:root` or on a `data-theme` element. A seed on a plain wrapper or a component recolors the components inside it, not these tokens.

Your own value wins at the root. The library declares these names in the `theme` cascade layer with no specificity, so your declaration on `:root` applies when it is outside any layer, in the `theme` layer, in a layer after it, or in a Tailwind `@theme`. Two limits: a declaration in a layer that comes before `theme` loses, and inside a `data-theme` subtree the library's value applies in that subtree's scheme, so declare yours on `:root[data-theme], [data-theme]:not(:root)` too.

## Link color

`Link` is blue by default: `--color-text-link` is blue-600 in light mode and blue-400 in dark mode, and the link is underlined. A link is the one place where color alone is not trusted to say "clickable", which is why the underline stays. Keep it in running text; `noUnderline` suits navigation and footers, where the position already says "link".

## Contrast the color defaults guarantee

- **Value text in every appearance and variant reaches 4.5:1** (a field's value, labels, body text) against its surface at rest, on the light page, the dark page and a dark Card. Placeholders are the exception, listed below and on the [Input](/docs/form-components/input) page. The library's end-to-end contrast sweep asserts this.
- **A placeholder is lighter than the value on purpose.** From `@vaneui/ui` 1.15.1 it is the field's own text color mixed a step toward the surface the field shows at rest (an outline, read-only or ghost `primary` field off a fill keeps the secondary text color). On an outline field and on the primary and secondary fills it reaches 4.5:1 at rest. On a status or tertiary fill it is about 3.5 to 4:1 (the dark danger fill is the exception at 4.70:1), and on a seeded fill it follows the seed (`#7c3aed`: 4.28:1). A filled tertiary field stays under 4.5:1 at rest (3.52:1). A `ghost` field on any filled component (a filled Card, Alert, Section, Row, Col or any other) takes the placeholder of a filled field of the fill's appearance. Under the pointer or pressed, a placeholder keeps 3.4:1 or more. A read-only field's placeholder keeps 4.54:1 or more on the read-only gray. A field always needs a visible label (`Field` or `Label`).
- **Checkbox, Radio and Switch edges reach 3:1** against the page and a raised Card (WCAG 1.4.11), because the edge is all that shows the control.
- **Focus rings reach 3:1** against the page. In dark mode the focus tokens are 400-level colors: the blue ring is 7.50:1 on the neutral-950 page and 6.79:1 on a raised Card.
- **Value text on a fill (a ghost component's too) reaches 4.5:1, and focus rings reach 3:1.** They take the fill's text color (and, for ghost components, its hover and pressed steps) instead of their own.
- **Value text under the pointer and when pressed keeps 4.5:1** on the step painted under it, in every appearance and variant. Every pressable item paints its own pressed step, beyond its hover step: `Button`, `IconButton`, `NavLink`, `MenuItem`, a linked `Card`, `Chip`, `Badge` or `BreadcrumbItem`, an unselected segment, the `Accordion` row, an option of the open `Select` list, `ModalCloseButton`, and ghost and filled fields. Where a step would take the text under 4.5:1, the text moves away from the background just enough.
- **An outline `Input`, `Textarea` or `Select` draws its edge at 3:1** against the page, a Card and its own background, from `@vaneui/ui` 1.15.0. A filled field and an invalid field show their edge at 3:1 too, and a `ghost` field paints no edge, so use it for inline editing and keep outline or filled fields in forms.
- **A read-only field is not faded.** It paints a muted gray with its value and edge at full strength, so a colored value stays readable.
- **Seeded colors keep 4.5:1 for value text** at rest, under the pointer and pressed, for any seed.
- **`prefers-contrast: more`** darkens secondary and tertiary text (neutral 40% and 45% in light mode) and moves borders and the off-Switch track to 3:1 or more against the page.

An outline text field draws its edge in `--color-border-form` (the status appearances use their focus color; on a fill, a read-only field, a filled field and an outline field in the dark scheme draw the fill's text color instead), so a field is visible without its label. Still give every field a visible label with `Field` or `Label`: the label identifies the field, and a placeholder does not.

The ratios on these pages are WCAG 2 ratios, the measure WCAG 2.2 uses; the WCAG 3 draft has not settled on a contrast method. Check your own pairings with the [contrast checker](/tools/contrast-checker). The [Checking Color Contrast in Light and Dark Mode](/docs/guides/color-contrast-light-dark) guide has the thresholds and the formula.

## Dark mode as light-dark() pairs

Each scheme token is a `light-dark()` pair, declared on every `data-theme` element. `data-theme="dark"` on `<html>` switches the whole page, and on a wrapper it switches a subtree. Dark mode is not an inversion: surfaces step lighter as they rise (page neutral-950, raised neutral-900), text accents move to 400-level colors, and the filled primary Button flips polarity.

VaneUI switches on `data-theme`. To follow the system setting, set `data-theme="system"` on `<html>`. From `@vaneui/ui` 1.15.0 the page is dark while the operating system prefers dark and light otherwise, and it switches when the system does, with no script and no flash on load:

```html
<html data-theme="system">
```

When people can also pick a theme on your site, store their choice and set `data-theme` to `"dark"` or `"light"` from an inline `<head>` script that runs before first paint, so their choice wins over the system setting. See [Dark mode](/docs/customization/dark-mode) for server rendering, subtrees and changing a color in both schemes.

## Seed colors for a brand color

**To use your brand color, set a seed, not a hex value in `className`.**

One seed derives the whole palette of an appearance in both schemes: the filled background is the seed, and the text, tints, hover steps, border and focus ring of that appearance keep its hue.

```css
:root { --seed-accent: #7c3aed; }
.billing { --seed-success: teal; }
```

Seeds exist for `--seed-accent`, `--seed-success`, `--seed-danger`, `--seed-warning` and `--seed-info`. `--seed-accent` also colors the `NavLink` indicator. The neutral appearances take no seed, and neither do the neutral focus ring and the link color (see "One accent per screen"). A seed's text and the filled-surface text are chosen for contrast: filled text is white or black, whichever reads on the seed, so a pale seed gets black text. The fill itself is the seed, so pick one that is clearly dark or clearly light: on a mid-tone seed such as `#2277d3`, neither white nor black text gets far past 4.5:1. Check too that a filled button or a checked toggle still stands out from the page. See [CSS variables](/docs/customization/css-variables) and [OKLCH color scales](/docs/guides/oklch-color-scales).

## Color on a filled surface

On a filled surface (a filled Card, Section, Alert, Row, Col or any other filled component), the fill decides the color of whatever paints no surface of its own, so text stays readable.

- **Keeps its own colors** (it paints a surface of its own): outline and filled `Button`, `IconButton`, `Badge` and its dot, `Chip`, `Code`, `Kbd`, `Mark`, `Avatar`, `SegmentedControl`, `Accordion` and fields. Also a filled `NavLink` or `MenuItem` while current, selected or open, filled typography, the box or track of a checked toggle and the open list of a `Select`.
- **Takes the fill's text color, whatever its appearance:** `Text`, `Title`, `Link`, `Label`, a `Field`'s messages, `Breadcrumb`, `MenuLabel` and a `Table` that is not filled. Before 1.14.0 only the neutral appearances did.
- **Takes the fill's text, hover and pressed colors:** every `ghost` component but a toggle (from `@vaneui/ui` 1.15.1 a ghost field's placeholder follows the fill too and matches the placeholder of a filled field with the fill's appearance), and an outline `NavLink` or `MenuItem`.
- **Rings and marks:** focus rings, `strongBorder`, toggle edges and the `Progress` value follow the fill's text color too.

```tsx demo
<Card danger filled>
  <Title>Delete this project</Title>
  <Text>The text follows the fill.</Text>
  <Row>
    <Button ghost>Export data</Button>
    <Button ghost danger>Archive</Button>
    <Button>Delete project</Button>
  </Row>
</Card>
```

Inside the Card, the two ghost buttons look the same at rest, hovered, pressed and focused, because both take the fill's colors. The outline Delete button keeps its own. For a destructive or colored action on a fill, use an outline or filled Button.

A surface that paints its own background inside the fill (an outline Card or Alert) starts over, and what sits in it keeps its own colors. That holds two levels deep. A third fill does not hand its text color on, so do not nest fills more than two deep inside outline surfaces.

## Five rules for using color on a screen

1. **Accent marks state and place,** not a second brand color for buttons.
2. **Never color alone for status.** Add a word or an icon.
3. **One `filled` `Button` per region.**
4. **Props, not hex.** Write `<Button danger filled>`, not `className="bg-red-500"`. A hard-coded color skips dark mode, hover, focus and contrast.
5. **Neutral first.** Add a hue only when it tells the reader something.

## Changing the color tokens

To change a token for the whole app, see [CSS variables](/docs/customization/css-variables). To change one in both schemes, declare a `light-dark()` pair as described in [Dark mode](/docs/customization/dark-mode). To set defaults per component, such as filled Buttons everywhere, use [ThemeProvider defaults](/docs/customization/theme-defaults). For design tools and token pipelines, `@vaneui/ui/tokens.json` holds the colors of both schemes in the Design Tokens (DTCG) format (see [CSS variables](/docs/customization/css-variables#design-tokens-file)).
