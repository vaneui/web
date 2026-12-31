Set `data-theme` on `<html>` to turn on dark mode. Every VaneUI component inside switches, with no change to your components.

```html
<html data-theme="system">
```

| Value | What the reader sees |
|-------|----------------------|
| `data-theme="system"` | Follows the device: dark when the operating system prefers dark, light otherwise |
| `data-theme="dark"` | Always dark |
| `data-theme="light"` | Light, also inside a dark page |
| No attribute | The library's light colors. The dark mode rules do not apply |

## Whole-page dark mode

Put `data-theme="dark"` on the `<html>` element to make the entire page dark:

```html
<html data-theme="dark">
```

This covers `Modal`, `Popup` and `Overlay`, and also scrollbars and native form controls. VaneUI paints the page itself in the dark page color. A background you set on `html` or `body` still wins.

With server-side rendering, send the attribute in the server's HTML. Otherwise the page shows light first and then flips. If the choice is stored in the browser, set the attribute from an inline script in `<head>`, which runs before the first paint:

```html
<script>
  if (localStorage.theme === 'dark') {
    document.documentElement.dataset.theme = 'dark';
  }
</script>
```

## Following the system setting

`data-theme="system"` needs no script. The page does not flash on load, and it switches when the system does:

```html
<html data-theme="system">
```

Colors, shadows, seed colors, more contrast and print all follow the system. A `"dark"` or `"light"` region inside the page keeps its own theme. A `"system"` region inside a dark page follows the system, and so does a `Modal`, `Popup` or `Overlay` opened from it.

For a theme toggle that overrides the system, set `"dark"` or `"light"`.

## Theming one subtree

To darken one region of a light page, set `data-theme="dark"` on a wrapping element:

```tsx
<div data-theme="dark">
  <Card>Dark card on an otherwise light page</Card>
</div>
```

The wrapper `<div>` paints nothing itself, so put a surface inside it: a component with a background of its own. Use a [Card](/docs/layout-components/card), or a [Section](/docs/layout-components/section) with an appearance (`<Section primary>`). A bare `Section` paints nothing either.

## Raised surfaces in the dark scheme

In dark mode, cards, dialogs and menus are one step lighter than the page. This applies to a primary [Card](/docs/layout-components/card), [Modal](/docs/overlay-components/modal), `Popup`, Menu dropdown, the open [Select](/docs/form-components/select) list and an outline [Button](/docs/basic-components/button) or `IconButton`. On a `secondary` panel they are the same shade as the panel, and only their border sets them apart.

Fields keep the page color, also on a Card. This covers outline `primary` fields, the `Checkbox` and `Radio` box and the outline or ghost `Switch` track.

To change these colors, set `--color-bg-raised` for cards, dialogs and menus, and `--color-bg-form` for fields. `--color-bg-primary` does not reach the fields.

`--color-bg-raised` is set only in the dark scheme. In the light scheme these components use `--color-bg-primary`, so your light page color still reaches them. To change the dark color, cover both `data-theme="dark"` and `data-theme="system"`, after the `@vaneui/ui` stylesheet:

```css
@media screen {
  :root[data-theme="dark"], [data-theme="dark"]:not(:root) { --color-bg-raised: oklch(24% 0 0); }
}
@media screen and (prefers-color-scheme: dark) {
  :root[data-theme="system"], [data-theme="system"]:not(:root) { --color-bg-raised: oklch(24% 0 0); }
}
```

A rule for `[data-theme="dark"]` alone misses a `"system"` page that is dark. The `screen` query keeps printed pages light.

## Light regions inside a dark page

`data-theme="light"` makes a region light inside a dark page or wrapper. Colors and shadows turn light again. Use it for a preview panel, an embedded document or a sample that must stay light.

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

The demo looks the same in both site themes: the outer wrapper is always dark and the inner one always light. On `<html>`, `data-theme="light"` changes nothing, so your light page colors stay when a toggle sets it.

## Overlays take the theme of where they open

[Modal](/docs/overlay-components/modal), `Popup` and `Overlay` render at the end of `<body>`. When they open, they still take the settings of the place they were opened from: the Popup's anchor, or where the Modal or Overlay is written. These are the text direction, `lang`, `data-theme`, seed colors, corner scales and fonts.

So a dialog opened inside a `data-theme="dark"` wrapper is dark. Props on the overlay itself win.

Other tokens that you set on a wrapper with your own class do not travel with the overlay. Set them on a `data-theme` selector or on `:root`, or keep the overlay in place with `portal={false}`.

## Changing a color in both schemes

Give the color two values, one for light and one for dark, with `light-dark()`. Set the pair on the `data-theme` elements, and keep the light value on `:root` for pages without `data-theme`:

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

The first selector covers `<html data-theme="...">` and the second covers wrappers. Because the rule comes after the VaneUI stylesheet, it also wins in a light region inside a dark page.

A color token is a CSS variable such as `--color-bg-info`. One that you set on `:root` alone (a [global override](/docs/customization/css-variables#global-override-site-wide)) does not switch with the theme. It also does not reach a dark wrapper or a light region. On a dark or `system` page, the result depends on your stylesheet:

- With `@vaneui/ui/vars` (a Tailwind build), your value does not apply.
- With the prebuilt `@vaneui/ui/css`, it applies, but stays the light color.

Do not put a `light-dark()` pair on `:root` alone. A build that compiles `light-dark()` for older browsers would fix the value there, and wrappers would not switch.

## Browser support for light-dark()

A browser without `light-dark()` needs your build to compile it, which Next.js does by default. A page without `data-theme` does not depend on it. [Browser support](/docs/reference/browser-support) lists the versions.

## Seed colors in both schemes

A seed color builds one appearance for light and dark, so a brand color needs no `light-dark()` pair. Set `--seed-accent`, `--seed-success`, `--seed-danger`, `--seed-warning` or `--seed-info` on `:root`, a wrapper or a component.

[CSS variables](/docs/customization/css-variables#seed-colors) shows a demo and says which colors come out readable. The neutral `primary`, `secondary` and `tertiary` appearances take no seed, so use token pairs for them.

## Custom named themes

A named theme re-declares `--color-*` tokens under a selector of your own:

```css
[data-theme="ocean"] {
  --color-bg-info: oklch(95% 0.02 220);
  --color-text-info: oklch(45% 0.12 220);
}
```

Put `data-theme="ocean"` on any element, and everything inside uses these colors. These are single values, so they stay light. Inside a dark page, the dark info text is hard to read on the dark background.

To follow the light or dark theme around it, write each value as a pair, such as `light-dark(oklch(45% 0.12 220), oklch(80% 0.1 220))`.

## How the light-dark() color pairs resolve

Each theme color in VaneUI is one [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark) pair of a light and a dark value, such as `--color-bg-primary: light-dark(#fff, oklch(14.5% 0 0))`. The pairs cover text, background, hover, pressed, border, focus ring and overlay colors. Every `data-theme` element declares them and sets `color-scheme`, which picks the side:

| Attribute | `color-scheme` | Each pair resolves to |
|-----------|----------------|-----------------------|
| `data-theme="dark"` | `dark` | its dark value |
| `data-theme="light"` below `<html>` | `light` | its light value |
| `data-theme="system"` | `light dark` | its dark value while the system prefers dark, else its light value |
| none | not set | no pairs apply; the `@theme` values do |

Tokens not in the list keep their `@theme` value in both themes. Most of them are filled-variant colors, such as the text on filled `success` surfaces.

The dark theme also uses deeper shadows, and a light region resets them. [Elevation](/docs/foundations/elevation) shows how depth looks.
