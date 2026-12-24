Each color role in VaneUI is a token, so the same component reads correctly in light and dark mode. This page is the code reference for those tokens: what each one paints, how to read them from your own elements, and how to change them. For how to use color on a screen, see [Color](/docs/foundations/color).

## Appearance props in component code

One appearance applies per component, set with a boolean prop, and one variant sets how it is painted.

```tsx
<Button danger filled>Delete project</Button>
<Badge success dot>Paid</Badge>
<Button secondary>Cancel</Button>
```

Use the props, not hex values: a color written as `className="bg-red-500"` skips dark mode, hover, focus and contrast. `primary`, `secondary` and `tertiary` are neutral grays. `accent` is blue, `success` green, `danger` red, `warning` amber and `info` cyan.

`Checkbox`, `Radio`, `Switch` and `Tooltip` default to `filled`, `Link` has no variant default, and typography components default to `inheritAppearance`, so text takes the color of the surface around it.

## Tokens behind each color role

Every appearance reads a family of tokens: text, background, hover, active, filled background, filled hover, filled active, border and focus. Form fields and toggles have their own.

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

The neutral appearances draw their focus ring in blue from their own focus tokens (`--color-focus-primary`, `--color-focus-secondary` and `--color-focus-tertiary`), not from the accent. Text on a filled surface has its own tokens (`--color-text-filled-*`): near-white on the neutral fills, white on accent and danger, a light tint of the appearance on the rest. In dark mode a filled primary Button inverts to a light fill with dark text.

Most pressable parts take only the hue and direction of their hover and pressed colors from the hover and active tokens, and step from their own resting color, so the pressed step goes on from the hover step. A few components still paint the tokens as written, so keep them at 4.5:1 against the text on them: [CSS variables](/docs/customization/css-variables#where-the-hover-and-pressed-tokens-are-painted) lists where.

The outline `primary` `Input`, `Textarea` and `Select` paint `--color-bg-form`, and so do the `Checkbox` and `Radio` box and the outline or ghost `Switch` track. An app that sets `--color-bg-primary` to recolor those fields sets `--color-bg-form` too.

## Role tokens for your own elements

A page's own elements can read the colors the components paint by what they are, not by appearance. Each resolves in the scheme around it (a dark subtree, a `"system"` region) and under `prefers-contrast: more`.

| Token | What it is |
|-------|-----------|
| `--color-surface` | The page, a primary `Section` |
| `--color-surface-raised`, `--color-surface-overlay` | A primary `Card`; a `Popup`, Menu dropdown or `Modal` (one step lighter than the page in dark mode) |
| `--color-ink`, `--color-ink-secondary`, `--color-ink-tertiary` | Primary, secondary and tertiary text |
| `--color-ink-placeholder` | The placeholder of an outline or read-only `primary` field (the default `Input`), and of a ghost one off a fill. Other fields mix their own text color a step toward their surface |
| `--color-line`, `--color-line-strong` | A `Divider`; the edge of an unchecked `Checkbox`, `Radio` or `Switch` |
| `--color-selected`, `--color-on-selected` | A checked accent `Checkbox` and its mark |
| `--color-chart-1` to `--color-chart-8` | A copy of the series colors of `@vaneui/charts`, light and dark |

In a Tailwind v4 build they are utilities too: `bg-surface-raised`, `text-ink-secondary`, `border-line`, `bg-chart-3`.

```tsx
<aside className="bg-surface-raised text-ink-secondary border border-line">...</aside>
```

No component reads these tokens, so setting one restyles nothing of VaneUI's: change the `--color-*` token it names instead. A chart reads its own tokens, so setting a `--color-chart-*` token recolors no chart. `--color-selected`, `--color-on-selected` and `--color-chart-1` follow a `--seed-accent` set on `:root` or on a `data-theme` element. A seed on a plain wrapper or a component recolors the components inside it, not these tokens.

Your own value wins at the root. The library declares these names in the `theme` cascade layer with no specificity, so your declaration on `:root` applies when it is outside any layer, in the `theme` layer, in a layer after it, or in a Tailwind `@theme`. Two limits: a declaration in a layer that comes before `theme` loses, and inside a `data-theme` subtree the library's value applies in that subtree's scheme, so declare yours on `:root[data-theme], [data-theme]:not(:root)` too.

## Link color

`Link` is blue and underlined by default, and its color comes from `--color-text-link`, separate from the accent. Keep the underline in running text, so color is not the only sign that the words are a link. `noUnderline` suits navigation and footers, where the position already says "link".

## Light and dark pairs

Each scheme token is a `light-dark()` pair, declared on every `data-theme` element. `data-theme="dark"` on `<html>` switches the whole page, and on a wrapper it switches a subtree. To follow the system setting, set `data-theme="system"`, which needs no script and does not flash on load:

```html
<html data-theme="system">
```

Dark mode is not an inversion: surfaces step lighter as they rise, accent text moves to lighter shades, and the filled primary Button flips polarity. See [Dark mode](/docs/customization/dark-mode) for server rendering, a theme switch and subtrees.

## Seed colors in CSS

One seed derives the whole palette of an appearance in both schemes. The filled background is the seed, and the text, tints, hover steps, border and focus ring of that appearance keep its hue.

```css
:root { --seed-accent: #7c3aed; }
.billing { --seed-success: teal; }
```

Seeds exist for `--seed-accent`, `--seed-success`, `--seed-danger`, `--seed-warning` and `--seed-info`. `--seed-accent` also colors the `NavLink` indicator. The neutral appearances take no seed.

Filled text is white or black, whichever reads on the seed, so a pale seed gets black text. Whatever the seed, text keeps 4.5:1 at rest, under the pointer and when pressed, on the page and on a Card, in both schemes. Check that a filled button or a checked toggle still stands out from the page.

The neutral focus ring and the link color do not follow a seed. Set those tokens to your hue as well, as pairs for both schemes, or the screen shows two blues. Declare them after the VaneUI stylesheet:

```css
:root {
  --color-text-link: #6d28d9;
  --color-focus-primary: #6d28d9;
  --color-focus-secondary: #6d28d9;
  --color-focus-tertiary: #6d28d9;
}

:root[data-theme],
[data-theme]:not(:root) {
  --color-text-link: light-dark(#6d28d9, #a78bfa);
  --color-focus-primary: light-dark(#6d28d9, #a78bfa);
  --color-focus-secondary: light-dark(#6d28d9, #a78bfa);
  --color-focus-tertiary: light-dark(#6d28d9, #a78bfa);
}
```

See [CSS variables](/docs/customization/css-variables#seed-colors) for the full seed rules and [OKLCH color scales](/docs/guides/oklch-color-scales) for building a scale by hand.

## Color on a filled surface

On any filled component, such as a `Card`, `Section` or `Alert`, the fill decides the color of whatever paints no surface of its own.

- **Keeps its own colors:** outline and filled `Button`, `IconButton`, `Badge` and its dot, `Chip`, `Code`, `Kbd`, `Mark`, `Avatar`, `SegmentedControl`, `Accordion` and fields. Also a filled `NavLink` or `MenuItem` while current, selected or open, filled typography, the box or track of a checked toggle and the open list of a `Select`.
- **Takes the fill's text color, whatever its appearance:** `Text`, `Title`, `Link`, `Label`, a `Field`'s messages, `Breadcrumb`, `MenuLabel` and a `Table` that is not filled.
- **Takes the fill's text, hover and pressed colors:** every `ghost` component but a `Checkbox`, `Radio` or `Switch`, and an outline `NavLink` or `MenuItem`.
- **Rings and marks:** focus rings, `strongBorder`, toggle edges and the `Progress` value follow the fill's text color too.

A surface that paints its own background inside the fill (an outline `Card` or `Alert`) starts over, and what sits in it keeps its own colors. That holds two levels deep. A third fill does not hand its text color on, so do not nest fills more than two deep inside outline surfaces.

## What the default colors guarantee for contrast

The ratios here are WCAG 2 ratios, the measure WCAG 2.2 uses.

- **Value text** (a field's value, labels, body text) reaches 4.5:1 in every appearance and variant at rest, under the pointer and when pressed, on the light page, the dark page and a dark Card. The same holds for any seed.
- **Placeholders** are lighter than the value on purpose, and some fall under 4.5:1. The [Input](/docs/form-components/input#variants) page has the details. Give every field a visible label with `Field` or `Label`.
- **Edges and focus rings** reach 3:1: the edges of `Checkbox`, `Radio` and `Switch`, the line of an outline field, and the focus ring against the page. A `ghost` field paints no edge, so use it for inline editing only.
- **`prefers-contrast: more`** darkens secondary and tertiary text and strengthens borders and the track of a `Switch` that is off.

Check your own pairings with the [contrast checker](/tools/contrast-checker). The [Checking Color Contrast in Light and Dark Mode](/docs/guides/color-contrast-light-dark) guide has the thresholds and the formula.

## Changing the color tokens

- For the whole app, see [CSS variables](/docs/customization/css-variables).
- For both schemes, declare a `light-dark()` pair as described in [Dark mode](/docs/customization/dark-mode#changing-a-color-in-both-schemes).
- For defaults per component, such as filled Buttons everywhere, use [ThemeProvider defaults](/docs/customization/theme-defaults).
- For design tools and token pipelines, `@vaneui/ui/tokens.json` holds the colors of both schemes in the Design Tokens (DTCG) format (see [CSS variables](/docs/customization/css-variables#design-tokens-file)).
