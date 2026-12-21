Dark mode tokens are color variables that hold two values, one per color scheme. CSS can now store both values in one declaration with `light-dark()`, and VaneUI ships its dark theme that way: every scheme color is a `light-dark()` pair, and the `data-theme` attribute picks the side. This guide covers how the function resolves, where VaneUI declares its pairs, and how to override a token so it changes in both schemes. The [theme generator](/tools/theme-generator) builds token CSS from one brand color; the sections below explain what that CSS does and where it goes.

## How light-dark() picks a value from color-scheme

`light-dark(a, b)` returns `a` when the element's used color scheme is light and `b` when it is dark. The used color scheme comes from the `color-scheme` property, which is inherited:

| `color-scheme` | `light-dark(a, b)` returns |
|----------------|----------------------------|
| `light` | `a` |
| `dark` | `b` |
| `light dark` | `a` or `b`, following the operating system preference |
| `normal` (the initial value) | `a`, unless a `<meta name="color-scheme">` tag sets dark |

```css
.note {
  color-scheme: dark;
  background: light-dark(#ffffff, #030712);
  color: light-dark(#101828, #f9fafb);
}
```

`color-scheme` also switches the browser's own surfaces: scrollbars, form controls and the default canvas follow it. The function accepts colors only, so lengths, shadows and images still need a separate rule per scheme.

Inside a custom property, the browser keeps `light-dark(a, b)` as written and resolves it on the element that reads the variable. A token declared on `:root` therefore resolves against the `color-scheme` of each element that uses it, which matters for the bundler section below.

## How VaneUI declares its pairs on data-theme elements

`@vaneui/ui/tokens` declares the tokens in three parts. The `@theme` block sets the light values on `:root`, for pages without `data-theme`:

```css
@theme {
  --color-bg-primary: var(--color-white);
}
```

Three rules set the scheme. `data-theme="dark"` sets `color-scheme: dark` and raises the shadow alphas; `data-theme="light"` on an element below `<html>` sets `color-scheme: light` and resets them; `data-theme="system"` (from `@vaneui/ui` 1.15.0) sets `color-scheme: light dark`, and the same alphas follow `prefers-color-scheme: dark`. A fourth rule declares every scheme color as a pair on the same elements, `system` included, so a `system` page resolves its pairs to the dark side under a dark operating system preference (shortened here; the shipped rule also lists `:root[data-theme="system"]` and the `:host()` forms for shadow DOM):

```css
:root[data-theme="dark"],
[data-theme="dark"],
[data-theme="light"]:not(:root),
[data-theme="system"] {
  --color-bg-primary: light-dark(#fff, oklch(14.5% 0 0)); /* white / neutral-950 */
}
```

Each value is a literal color, not a `var()` reference to a palette step, so a build that drops unused palette variables cannot leave a pair empty. Tokens that keep one value in both schemes are not in the list. Most of them are filled text colors: `--color-text-filled-accent` stays white on the accent fill in both schemes.

The result for a page:

| Markup | Colors |
|--------|--------|
| no `data-theme` | the `@theme` light values |
| `<html data-theme="dark">` | every pair resolves to its dark side, portals included |
| `<div data-theme="dark">` | the wrapper's subtree turns dark |
| `<div data-theme="light">` inside a dark page | that subtree turns light again |
| `<html data-theme="system">` | `color-scheme: light dark`: every pair follows the operating system preference |

The [Dark Mode](/docs/customization/dark-mode) page covers whole-page and subtree theming in detail. To follow the operating system preference, set `data-theme="system"` (from `@vaneui/ui` 1.15.0); it needs no script. A theme toggle sets `dark`, `light` or `system` from a `<head>` script, as the [Next.js setup](/docs/getting-started/nextjs) does.

The default `info` surface in each scheme, with a light and a dark wrapper:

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

## Point the Tailwind CSS dark variant at data-theme

Tailwind CSS v4's `dark:` variant follows `prefers-color-scheme` by default, so a `dark:` utility next to a VaneUI component can disagree with the tokens around it. Point the variant at the same attribute in your CSS entry:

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

The second block covers `data-theme="system"`: on a dark operating system the VaneUI tokens turn dark there, so a variant that only matched `data-theme="dark"` would leave `dark:` utilities light. A `dark:bg-*` class on your own markup then switches together with the VaneUI tokens. A `data-theme="light"` region inside a dark page still matches the `dark` selector, and so does a `data-theme="system"` region, which is light under a light operating system preference. `dark:` utilities turn dark in both, so a page with such regions adds a `:not()` that excludes them.

## Override a dark mode token in both schemes

A token re-declared on `:root` alone reaches pages without `data-theme`. On a dark page and on a `system` page (in light and dark alike) the pair rule declares the token again on the `data-theme` element, so in this Tailwind build the change does not show there. To change a color in both schemes, keep the light value on `:root` and declare the pair on the `data-theme` elements:

```css
/* after @import "@vaneui/ui/vars", or after the prebuilt @vaneui/ui/css */
:root {
  --color-text-accent: oklch(47.8% 0.243 264.376); /* the 1.15.0 default, a little darker than blue-700 */
}

:root[data-theme],
[data-theme]:not(:root) {
  --color-text-accent: light-dark(oklch(47.8% 0.243 264.376), oklch(70.7% 0.165 254.624)); /* 1.15.0 default / blue-400 */
}
```

The selectors are chosen for specificity. `:root[data-theme]` and `[data-theme]:not(:root)` both weigh one pseudo-class and one attribute, the same as the built-in `[data-theme="light"]:not(:root)` and `:root[data-theme="dark"]`. With equal weight, the rule that comes later wins, so the override must follow the VaneUI stylesheet. A bare `[data-theme]` weighs less and loses inside a light region of a dark page.

The pair covers both schemes, so `<html data-theme="light">` reads it too: VaneUI sets no `color-scheme` on the root for the light theme, and `normal` resolves to the light side.

## Why the pairs stay off a :root-only rule

Uncompiled, a pair declared once on `:root` would switch in every `data-theme` subtree: the browser resolves it where the variable is read, and each subtree sets its own `color-scheme`. Bundlers that compile `light-dark()` for older browsers change that. Next.js does so by default. The compiled form replaces each pair with two fallbacks that helper variables switch on and off, and the `color-scheme` declarations set those helpers. Custom properties substitute other variables where they are declared, so a token compiled on `:root` keeps the root's result, and a `data-theme="dark"` wrapper further down inherits the light value.

Declaring the pair on every `data-theme` element gives each scheme root its own declaration, and the compiled form resolves again there. Write your own pairs the same way: the light value on `:root`, the pair on `:root[data-theme], [data-theme]:not(:root)`.

## Portals take the theme of where they open

[Modal](/docs/overlay-components/modal), Popup and Overlay render through a portal at the end of `<body>`, and so do Menu and Tooltip, which float in a Popup. From `@vaneui/ui` 1.14.0, when they open they take from the place they were opened from what differs from `<body>`: the direction, `lang`, `data-theme`, the seed colors, the corner scales and the font stacks. A dialog opened from inside a `data-theme="dark"` wrapper is dark. Other tokens re-declared on a wrapper under a class of your own stay behind: declare them on a `data-theme` selector or on `:root`, or render the overlay in place with `portal={false}`. Before 1.14.0, put the attribute on `<html>` so overlays match the page.

## Browser support for light-dark()

Uncompiled, `light-dark()` needs Chrome 123, Firefox 120 or Safari 17.5, and Edge follows Chrome. A compiled build supports older browsers through its fallbacks. A page without `data-theme` never reads a pair, so it renders the `@theme` values in every browser, with or without support for the function.

To produce the pairs for a brand color, including the filled, hover, border and focus tokens, use the [theme generator](/tools/theme-generator), and place its CSS after the VaneUI stylesheet as described above. How the steps of a scale map to those roles is covered in [OKLCH Color Scales for UI Themes](/docs/guides/oklch-color-scales).
