`data-theme` is the official dark-mode extension point: `"system"`, `"dark"` or `"light"`. Set it on `<html>` or on a wrapping element, and every VaneUI component inside switches with no component code changes. `data-theme="dark"` is dark, `data-theme="light"` makes a subtree light again inside a dark page, and `data-theme="system"` follows the operating system. A page with no `data-theme` attribute keeps the `@theme` values and is unaffected by the dark-mode rules.

## How the light-dark() color pairs resolve

From `@vaneui/ui` 1.4.5, each scheme color is one [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark) pair of a light and a dark value, such as `--color-bg-primary: light-dark(#fff, oklch(14.5% 0 0))` (white and neutral-950). The full list of pairs, covering text, background, hover, active, border, focus ring and overlay colors, is declared on every `data-theme` element (`"dark"`, `"light"` below `<html>` and `"system"`). The same rules set `color-scheme`, which picks the side of each pair:

| Attribute | `color-scheme` | Each pair resolves to |
|-----------|----------------|-----------------------|
| `data-theme="dark"` | `dark` | its dark value |
| `data-theme="light"` below `<html>` | `light` | its light value |
| `data-theme="system"` | `light dark` | its dark value while the system prefers dark, else its light value |
| none | not set | no pairs apply; the `@theme` values do |

Tokens not in the list keep their `@theme` value in both schemes. Most of them are filled-variant colors, such as the 100-level text tints on filled `success` or `danger` surfaces. Because the tokens are CSS custom properties, any element under a `data-theme` ancestor reads the resolved values through the cascade.

The dark scheme also deepens shadows (see [Elevation](/docs/foundations/elevation) for how depth is shown): it raises `--shadow-alpha` from 0.1 to 0.4 and `--shadow-alpha-soft` from 0.06 to 0.25, and a light subtree resets both.

## Whole-page dark mode

Set `data-theme="dark"` on the `<html>` element to theme the entire page, including portaled content (Modal, Popup, Overlay) and native controls. The rule sets `color-scheme: dark`, so scrollbars and form controls render in their dark forms, and VaneUI paints the page itself with the dark surface color. A background you set on `html` or `body` still wins.

```html
<html data-theme="dark">
```

Under server-side rendering, the attribute must already be present in the server-rendered markup, otherwise the first paint shows light mode and then flips. When the theme is stored client-side, set the attribute from an inline `<head>` script that runs before first paint:

```html
<script>
  if (localStorage.theme === 'dark') {
    document.documentElement.dataset.theme = 'dark';
  }
</script>
```

## Following the system setting

From `@vaneui/ui` 1.15.0, `data-theme="system"` makes the page or subtree dark while the operating system prefers dark (`prefers-color-scheme: dark`) and light otherwise. It sets `color-scheme: light dark`, so it needs no script, does not flash on load and switches when the system does:

```html
<html data-theme="system">
```

The colors, shadows, seed colors, raised surfaces, more contrast and print follow it. A `"dark"` or `"light"` island inside keeps its own scheme, a system region inside a dark page follows the system, and a Modal, Popup or Overlay opened from it opens in the system scheme. Bundlers that compile `light-dark()` for older browsers key it to the same media query. Use `"dark"` and `"light"` for a toggle that overrides the system.

## Theming one subtree

To darken a region of an otherwise light page, set `data-theme="dark"` on a wrapping element. The dark token values inherit through that subtree:

```tsx
<div data-theme="dark">
  <Card>Dark card on an otherwise light page</Card>
</div>
```

The wrapper `<div>` paints nothing on its own. Give the subtree a surface: a [Card](/docs/layout-components/card), or a [Section](/docs/layout-components/section) with an explicit appearance (`<Section primary>`). Either reads a dark background token and fills the area; a bare `Section` paints nothing.

## Raised surfaces in the dark scheme

In the dark scheme a primary [Card](/docs/layout-components/card), [Modal](/docs/overlay-components/modal), `Popup`, Menu dropdown, open [Select](/docs/form-components/select) list and outline [Button](/docs/basic-components/button) paint `--color-bg-raised`: neutral-900, one step lighter than the neutral-950 page that `<Section primary>` paints. On a `secondary` panel, which is neutral-900 too, they sit level with the panel and their border sets them apart. The outline `primary` fields, the `Checkbox` and `Radio` box and the outline or ghost `Switch` track paint `--color-bg-form`, the page color, on the page and on a Card. An app that sets `--color-bg-primary` to recolor those fields sets `--color-bg-form` too. Hover and pressed colors step from what a part paints at rest, so a hover shows on a Card and in a menu. Before 1.8.2 these surfaces painted the page color, and on a gray panel they looked sunken.

`--color-bg-raised` is set only in the dark scheme. In the light scheme and in a `data-theme="light"` subtree it is unset, and the same components take `--color-bg-primary`, so a light override of the page color, a scoped one too, still reaches them. To change the dark step, set it for both ways a region turns dark, `data-theme="dark"` and `data-theme="system"` under a dark system preference, after the `@vaneui/ui` stylesheet:

```css
@media screen {
  :root[data-theme="dark"], [data-theme="dark"]:not(:root) { --color-bg-raised: oklch(24% 0 0); }
}
@media screen and (prefers-color-scheme: dark) {
  :root[data-theme="system"], [data-theme="system"]:not(:root) { --color-bg-raised: oklch(24% 0 0); }
}
```

A rule under `[data-theme="dark"]` alone does not reach a `"system"` page that is dark. `screen` keeps print light, where the library unsets the step again.

## Light regions inside a dark page

`data-theme="light"` on an element inside a dark page or a dark wrapper makes that subtree light. It sets `color-scheme: light`, so every pair resolves to its light value, and it resets the shadow alphas and unsets `--color-bg-raised`. Use it for a light preview panel, an embedded document or a sample that must stay light whatever the page theme. Before 1.4.5, it only reset `color-scheme`, and the dark colors still came through.

```tsx demo
<div data-theme="dark">
  <Card>
    <Text>Dark surface</Text>
    <div data-theme="light">
      <Card sm>
        <Text>Light card inside the dark surface</Text>
        <Row>
          <Button>Primary</Button>
          <Button filled>Filled</Button>
        </Row>
      </Card>
    </div>
  </Card>
</div>
```

The demo renders the same in both site themes: the outer wrapper is always dark and the inner one always light. On `<html>` itself, `data-theme="light"` changes nothing, since the light rule skips the root element. Token customizations for the light page keep working when a theme toggle sets `data-theme="light"` on `<html>`.

## Overlays take the theme of where they open

[Modal](/docs/overlay-components/modal), `Popup`, and `Overlay` render through a portal at the end of `<body>`. From `@vaneui/ui` 1.14.0, when they open they take from the place they were opened from (a Popup's anchor, the spot a Modal or Overlay is rendered in) what differs from `<body>`: the direction, `lang`, `data-theme`, the seed colors, the corner scales and the font stacks. A dialog opened from inside a `data-theme="dark"` wrapper is dark, and the overlay's own props win. Other tokens re-declared on a wrapper under a class of your own stay behind: declare them on a `data-theme` selector or on `:root`, or render the overlay in place with `portal={false}`. Before 1.14.0, overlays resolved only the theme set on `<html>` or `<body>`.

## Changing a color in both schemes

A token you re-declare on `:root` alone (as in the [CSS variables global override](/docs/customization/css-variables)) reaches pages without `data-theme` or with `data-theme="light"` on `<html>`, but it does not switch with the scheme and does not reach `data-theme` subtrees (a dark wrapper or a light region), which declare the tokens again. With `@vaneui/ui/vars` (a Tailwind build) it does not apply on a dark or `system` page at all; with the prebuilt `@vaneui/ui/css` it applies there but keeps its light color in the dark scheme. To change a color in both schemes, declare it as a `light-dark()` pair on the `data-theme` elements, and keep the light value on `:root` for pages without `data-theme`:

```css
/* after the @vaneui/ui stylesheet */
:root {
  --color-bg-info: oklch(95% 0.02 220);
}

:root[data-theme],
[data-theme]:not(:root) {
  --color-bg-info: light-dark(oklch(95% 0.02 220), oklch(30% 0.05 220));
}
```

`:root[data-theme]` covers `<html data-theme="...">` and `[data-theme]:not(:root)` covers subtree wrappers. Both selectors carry the same weight as the built-in scheme rules, so the rule wins when it comes after the VaneUI stylesheet, including in a light region inside a dark page.

Keep `light-dark()` pairs off a `:root`-only rule. Bundlers that compile `light-dark()` for older browsers resolve it where the variable is declared, so a pair declared once on `:root` would not switch inside nested `data-theme` subtrees.

## Browser support for light-dark()

Uncompiled, `light-dark()` needs Chrome 123, Firefox 120 or Safari 17.5. Bundlers that compile it for older browsers keep those browsers working, and Next.js does so by default. The pairs apply only on `data-theme` elements, so a page without `data-theme` does not depend on `light-dark()` support.

## Seed colors in both schemes

From `@vaneui/ui` 1.8.6, one color derives the palette of an appearance in both schemes, so a brand color needs no `light-dark()` pairs. Set `--seed-accent` (or `--seed-success`, `--seed-danger`, `--seed-warning`, `--seed-info`) on `:root`, a wrapper or a component, and the dark scheme builds its text and tints from the same seed. The [CSS variables](/docs/customization/css-variables#seed-colors) page has the contrast rules and a demo. The neutral `primary`, `secondary` and `tertiary` appearances take no seed, so keep using token pairs for them.

## Custom named themes

The dark scheme is one instance of a general pattern: re-declare any `--color-*` token under a selector of your choice. A named theme works the same way:

```css
[data-theme="ocean"] {
  --color-bg-info: oklch(95% 0.02 220);
  --color-text-info: oklch(45% 0.12 220);
}
```

Apply it with `data-theme="ocean"` on any element, and the subtree reads the overridden tokens. These are single values, so they stay light: inside a dark page the `ocean` subtree keeps its light info text, which falls under 3:1 on the dark page. To follow the scheme, write each value as a `light-dark()` pair, such as `light-dark(oklch(45% 0.12 220), oklch(80% 0.1 220))`. The theme then follows the `color-scheme` around it.
