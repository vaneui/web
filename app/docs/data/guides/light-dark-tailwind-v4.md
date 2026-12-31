A color token is a CSS variable that holds a color, such as `--color-text-accent`. For dark mode, a token needs two colors: one for the light theme and one for the dark theme. CSS can hold both in one line with `light-dark()`, and VaneUI's dark theme is built that way. The `data-theme` attribute picks which color shows.

This guide shows how to turn dark mode on, change a color in both themes and keep Tailwind CSS in step. The last sections explain what happens underneath.

## Step 1: pick the theme with data-theme

Set `data-theme` on `<html>` for the whole page, or on any element for one area:

| Markup | Colors |
|--------|--------|
| no `data-theme` | light |
| `<html data-theme="dark">` | the whole page is dark, dialogs and menus included |
| `<html data-theme="system">` | follows the operating system setting, with no script |
| `<div data-theme="dark">` | only this area is dark |
| `<div data-theme="light">` inside a dark page | only this area is light |

For a theme toggle, a small script in `<head>` sets `dark`, `light` or `system` before the page paints. The [Next.js setup](/docs/getting-started/nextjs) shows one, and [Dark Mode](/docs/customization/dark-mode) covers pages and areas in detail.

The same `info` card in a light area and in a dark one:

```tsx demo
<Grid2>
  <div data-theme="light">
    <Card info>
      <Text>Light side of the --color-bg-info and --color-text-info pairs</Text>
    </Card>
  </div>
  <div data-theme="dark">
    <Card info>
      <Text>Dark side of the same pairs</Text>
    </Card>
  </div>
</Grid2>
```

## Step 2: override a dark mode token in both themes

Changing a token on `:root` only is not enough. VaneUI declares each color again on the `data-theme` elements that switch themes, so your color would not show there. Write two rules: the light color on `:root`, and both colors on the `data-theme` elements.

This example makes accent text purple:

```css
/* after @import "@vaneui/ui/vars", or after the prebuilt @vaneui/ui/css */
:root {
  --color-text-accent: #6d28d9;
}

:root[data-theme],
[data-theme]:not(:root) {
  --color-text-accent: light-dark(#6d28d9, #c4b5fd); /* light color, dark color */
}
```

Two things matter here:

- Put these rules after the VaneUI stylesheet. The later rule wins.
- Copy both selectors as written. A bare `[data-theme]` loses inside a light area of a dark page.

Then check both colors for [contrast](/docs/guides/color-contrast-light-dark). The [theme generator](/tools/theme-generator) writes this CSS for a whole set of colors from one brand color.

## Step 3: point the Tailwind CSS dark variant at data-theme

Tailwind CSS v4's `dark:` classes follow the operating system by default. VaneUI follows `data-theme`, so the two can disagree. Add this to your main CSS file:

```css
@custom-variant dark {
  &:where([data-theme="dark"], [data-theme="dark"] *) {
    @slot;
  }
  @media (prefers-color-scheme: dark) {
    &:where([data-theme="system"], [data-theme="system"] *) {
      @slot;
    }
  }
}
```

The first block covers `dark`. The second covers `system` when the operating system is dark.

This variant is for one theme on the whole page. It does not handle an area with its own theme: a light area inside a dark page still gets your `dark:` styles. If you have such areas, color your own elements with VaneUI's tokens instead, such as `bg-surface-raised` and `text-ink-secondary`. They follow the theme of the area they are in. See [Design Tokens](/docs/foundations/design-tokens#color).

## Step 4: check dialogs, menus and tooltips

[Modal](/docs/overlay-components/modal), Popup, Overlay, Menu and Tooltip are added at the end of `<body>`, outside the area that opened them. They still copy that area's `data-theme`. A dialog opened from a dark area is dark.

They copy the text direction, language, seed colors, corner settings and fonts too. They do not copy other tokens you set under your own class name. Set those on a `data-theme` selector or on `:root`, or keep the dialog in place with `portal={false}`.

## How light-dark() picks a value from color-scheme

`light-dark(a, b)` returns `a` in a light color scheme and `b` in a dark one. The CSS `color-scheme` property decides which, and child elements inherit it:

| `color-scheme` | `light-dark(a, b)` returns |
|----------------|----------------------------|
| `light` | `a` |
| `dark` | `b` |
| `light dark` | `a` or `b`, following the operating system setting |
| `normal` (the default) | `a`, unless a `<meta name="color-scheme">` tag sets dark |

```css
.note {
  color-scheme: dark;
  background: light-dark(#ffffff, #030712);
  color: light-dark(#101828, #f9fafb);
}
```

`color-scheme` also changes scrollbars, form controls and the browser's default page color. `light-dark()` works for colors only, so sizes, shadows and images need their own rule per theme.

VaneUI's `data-theme` values set `color-scheme`, which is why the attribute switches all the colors. On `<html data-theme="light">` nothing needs setting, because the default already means light. If you support older browsers, see [Browser support](/docs/reference/browser-support).

## How VaneUI declares its pairs on data-theme elements

`@vaneui/ui/tokens` does two things. It sets the light values on `:root`, for pages without `data-theme`:

```css
@theme {
  --color-bg-primary: var(--color-white);
}
```

It also declares each color as a pair on elements with `data-theme` (shortened here):

```css
:root[data-theme="dark"],
[data-theme="dark"],
[data-theme="light"]:not(:root),
[data-theme="system"] {
  --color-bg-primary: light-dark(#fff, oklch(14.5% 0 0)); /* white / neutral-950 */
}
```

A few tokens have one color for both themes, so they are not in the pair rule. Most of them are filled backgrounds and the text on them.

## Why the pairs stay off a :root-only rule

Bundlers can rewrite `light-dark()` for older browsers, and Next.js does this by default. After the rewrite, a variable keeps the value it got on the element where you declared it. A pair declared only on `:root` then stays light inside a `data-theme="dark"` area.

Declaring the pair on every `data-theme` element avoids this. Write your own pairs the same way, as in step 2.

To build a full set of shades for your brand color, continue with [OKLCH Color Scales for UI Themes](/docs/guides/oklch-color-scales).
