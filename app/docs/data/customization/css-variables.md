VaneUI components use a three-tier CSS variable system. Override these variables to change colors globally or for any subtree (the roles behind them are described on the [Design Tokens](/docs/foundations/design-tokens#color) page). This page explains the variable architecture and how to customize it.

## Three-tier variable system

### Tier 1: unit variables
Set per-component in `rules.css` based on the `data-size` attribute. Each per-size block sets all the unit vars that scale with size (typically `--fs-unit`, `--py-unit`, and for Icon `--icon-size`) so font-size, padding, gap, and border-radius all change together:
```css
.vane-button[data-size="md"] {
  --fs-unit: var(--fs-unit-md);   /* Font size unit (8 by default) */
  --py-unit: 2;                   /* Padding Y unit */
}

/* --gap-unit and --br-unit (for layout) come from data-vane-type defaults */
[data-vane-type="ui"][data-size="md"]     { --gap-unit: 2; }
[data-vane-type="layout"][data-size="md"] { --br-unit: 3; --gap-unit: 4; --py-unit: 4; }
```

### Tier 2: computed variables
Calculated from unit variables in `@layer base`:
```css
[data-size] {
  --fs: calc(var(--fs-unit) * var(--fs-base));                       /* Font size */
  --py: calc(var(--py-unit) * var(--spacing));                       /* Padding Y */
  --px: calc(var(--aspect-ratio) * var(--py-unit) * var(--spacing)); /* Padding X */
  --br: calc(var(--br-unit) * var(--br-base) * var(--br-scale));     /* Border radius (layout) */
  --gap: calc(var(--gap-unit) * var(--spacing));                     /* Gap */
}

/* UI border-radius is a ratio of element height, not a flat multiplier: */
[data-vane-type="ui"][data-size] {
  --br: calc((var(--fs-unit) * 0.5 * var(--lh) + 2 * var(--py-unit))
             * var(--br-unit) * var(--spacing) * var(--br-scale));
}
```

### Tier 3: semantic color variables
Set by `data-variant` + `data-appearance` attribute combinations:
```css
[data-variant="outline"][data-appearance="primary"] {
  --text-color: var(--color-text-primary);
  --bg-color: var(--color-bg-primary);
  --border-color: var(--color-border-primary);
}
```

### Icon sizing: decoupled from font size
Components that render icons (`Button`, `IconButton`, `Icon`, `Badge`, `Chip`, `Menu`, `NavLink`, `Link`, `ListItem`) size icons via `--icon-size`, not `--fs`. `Icon` sets it per size as `calc(var(--spacing) * N)`. `Button`, `IconButton`, `NavLink`, `MenuItem` and `MenuLabel` give their icons a Button's sizes (14, 16, 16, 16 and 20px from `xs` to `xl`) whatever their text size. `Badge`, `Chip` and `ListItem` use `var(--fs)`, the element's own font-size, and `Link` uses `1em`. An `<Icon md>` is 5 × `--spacing` (20px) regardless of any inherited font-size:

```css
.vane-icon[data-size="md"] { --icon-size: calc(var(--spacing) * 5); }
.vane-icon[data-size="lg"] { --icon-size: calc(var(--spacing) * 6); }
```

## Appearance values

Replace `{appearance}` in variable names with one of:
- `primary`: neutral, the default (gray tones)
- `secondary`: subtle (light gray)
- `tertiary`: muted (gray, the quietest text)
- `accent`: highlight color (blue, and the checked state of `Checkbox`, `Radio`, `Switch` and the `Progress` fill)
- `success`: positive feedback (green)
- `danger`: errors and destructive actions (red)
- `warning`: caution (amber)
- `info`: information (cyan)
- `inheritAppearance`: inherits from the parent element

> The `inheritAppearance` appearance works differently from all other appearances. Instead of setting `data-appearance` and `data-variant` attributes, it omits them entirely. This allows the semantic color CSS variables (`--text-color`, `--bg-color`, `--border-color`) to [cascade from parent elements](/docs/customization/variant-inheritance) rather than being set explicitly on the component. Text, Title, SectionTitle, PageTitle, Blockquote, Label, List, Divider, and Spinner default to `inheritAppearance`.

## Color variable groups

### Text colors
- `--color-text-{appearance}`: text color for the outline variant
- `--color-text-filled-{appearance}`: text color for the filled variant

### Background colors
- `--color-bg-{appearance}`: background for the outline variant
- `--color-bg-hover-{appearance}`: hover tint (see [where the hover and pressed tokens are painted](#where-the-hover-and-pressed-tokens-are-painted))
- `--color-bg-active-{appearance}`: pressed tint
- `--color-bg-form`: the fill of the outline `primary` `Input`, `Textarea` and `Select`, the `Checkbox` and `Radio` box and the outline or ghost `Switch` track: white in light, neutral-950 (the page color) in dark. It is separate from `--color-bg-primary`, so an app that recolors those fields sets `--color-bg-form`.
- `--color-bg-filled-{appearance}`: background for the filled variant
- `--color-bg-filled-hover-{appearance}`: filled hover tint
- `--color-bg-filled-active-{appearance}`: filled pressed tint
- `--color-bg-raised`: the [dark-scheme surface](/docs/customization/dark-mode#raised-surfaces-in-the-dark-scheme) of a primary `Card`, `Modal`, `Popup`, Menu dropdown, open `Select` list and outline `Button`: neutral-900, one step above the neutral-950 page. It is set in the dark scheme only (`data-theme="dark"`, or `"system"` while the system prefers dark). Elsewhere these components take `--color-bg-primary`, so a light override of the page color still reaches them. Needs `@vaneui/ui` 1.8.2 or later.
- `--color-bg-toggle`: the track of a filled `Switch` that is off: neutral 55.6% in light, 50.4% in dark, 3:1 against the page and a raised Card (the light value is darker from 1.18.0). Needs `@vaneui/ui` 1.13.0 or later.
- `--color-bg-toggle-knob`: the knob of that Switch. Needs `@vaneui/ui` 1.13.0 or later.

#### Where the hover and pressed tokens are painted

In a browser with relative colors, most pressable parts take only the hue and direction from the four hover and pressed tokens. Under the pointer they move their own resting color one OKLCH lightness step (0.045 hovered and 0.08 pressed in the light scheme, 0.08 and 0.14 in the dark), and where a step would take the text under 4.5:1, the text moves away from it just enough. A few places paint the tokens as written:

- In the light scheme, an outline `Button`, `IconButton`, `Badge` or `Chip` in the accent or a status appearance rests on the hover token.
- An outline `Mark` paints the pressed token under primary text, in both schemes.
- A filled `NavLink` or `MenuItem` that is not current, selected or open paints the filled hover token under the pointer, and the filled pressed token or the fill itself when pressed. Inside any filled component (a filled `Card`, `Section`, `Alert`, `Row`, `Col`, `Modal` or Menu dropdown, for example) it paints that fill's own steps instead.
- A browser without relative colors paints the hover token under the pointer and the pressed token when pressed. There the light outline controls of the first item hover on the pressed token and, pressed, paint it mixed with 6% of their text color.

So keep every hover and pressed token at 4.5:1 against the text on it, and measure the light pressed token of the accent and status appearances on that 6% mix, which is darker than the token alone.

### Border colors
- `--color-border-{appearance}`: border color for the outline variant
- `--color-border-form`: border color for text fields (`Input`, `Textarea`, `Select`): neutral 55.6% in light, 58% in dark, so an outline field's line reaches 3:1 against the page, a Card and its own background (the light value is darker from 1.18.0). Kept off the appearance system, so secondary or tertiary `Card`, `Button`, and `Chip` keep their lighter border. Before `@vaneui/ui` 1.15.0 it was neutral 89% in light and 32% in dark. The short line between two unselected segments of a `SegmentedControl` keeps its lighter shade in `--color-divider-segment`.
- `--color-border-toggle`: the edge of an unchecked `Checkbox` or `Radio` and of a `Switch` that is off (and the knob of an outline or ghost Switch): neutral 55.6% in light and dark, 3:1 against the page and a raised Card (WCAG 1.4.11; the light value is darker from 1.18.0). Needs `@vaneui/ui` 1.13.0 or later; earlier releases drew these edges in `--color-border-form`.

### Focus ring colors
- `--color-focus-{appearance}`: focus-visible outline color (used by all variants). The neutral appearances draw it in blue from their own focus tokens, not from the accent.

## Colors on a filled surface

On any filled component, such as a `Card`, `Section` or `Alert`, the fill decides the color of whatever paints no surface of its own.

- **Keeps its own colors:** outline and filled `Button`, `IconButton`, `Badge` and its dot, `Chip`, `Code`, `Kbd`, `Mark`, `Avatar`, `SegmentedControl`, `Accordion` and fields. Also a filled `NavLink` or `MenuItem` while current, selected or open, an explicit `filled` `Text`, `Title`, `SectionTitle`, `PageTitle` or `Blockquote` (which paints its appearance's fill), a `filled` `ListItem` with an appearance of its own (which paints that fill too), an outline or filled `List` with `transparent={false}` (which paints its own background), the box or track of a checked toggle and the open list of a `Select`.
- **Takes the fill's text color, whatever its appearance:** typography without `filled`, `Link`, `Label`, a `Field`'s messages, `Breadcrumb`, `MenuLabel`, a `Table` that is not filled and its `Caption`, and a `Spinner`. A `filled` `Label`, `List`, `MenuLabel`, `Caption` or `Spinner` paints no fill, so it takes the fill's text color too. The exception is a `List` with `transparent={false}`, listed above.
- **Takes the fill's text, hover and pressed colors:** every `ghost` component but a `Checkbox`, `Radio` or `Switch`, and an outline `NavLink` or `MenuItem`.
- **Rings and marks:** focus rings, `strongBorder`, toggle edges and the `Progress` value follow the fill's text color too.

A surface that paints its own background inside the fill (an outline `Card` or `Alert`) starts over, and what sits in it keeps its own colors. That holds two levels deep. A third fill does not hand its text color on, so do not nest fills more than two deep inside outline surfaces. [Variant inheritance](/docs/customization/variant-inheritance) shows how the cascade behind this works.

## Role, elevation and motion tokens for your own elements

From `@vaneui/ui` 1.15.0, both stylesheets declare tokens for a page's own elements to match the components. **No component reads them, so setting one restyles nothing of VaneUI's:** change the `--color-*` token it names instead. Each color resolves in the scheme around it (a dark subtree, a `"system"` region) and under `prefers-contrast: more`.

| Token | What it is |
|-------|-----------|
| `--color-surface` | The page, a primary `Section` |
| `--color-surface-raised`, `--color-surface-overlay` | A primary `Card`; a `Popup`, Menu dropdown or `Modal` (one step lighter than the page in dark mode) |
| `--color-ink`, `--color-ink-secondary`, `--color-ink-tertiary` | Primary, secondary and tertiary text |
| `--color-ink-placeholder` | The placeholder of an outline or read-only `primary` field (the default `Input`), and of a ghost one off a fill. Other fields mix their own text color a step toward their surface |
| `--color-line`, `--color-line-strong` | A `Divider`; the 3:1 edge of an unchecked `Checkbox`, `Radio` or `Switch` |
| `--color-selected`, `--color-on-selected` | A checked accent `Checkbox` and its mark |
| `--color-chart-1` to `--color-chart-8` | A copy of the [series colors of `@vaneui/charts`](/docs/foundations/chart-colors), light and dark. A chart reads its own tokens, so setting one recolors no chart |
| `--shadow-raised`, `--shadow-overlay`, `--shadow-dialog` | The shadows of a `<Card shadow>`, of a `Popup`, Menu dropdown, `Tooltip` or open `Select` list and of a `Modal`, with the alphas of the scheme around them |
| `--transition-duration-fast`, `--transition-duration-slow` | 100ms, and 300ms for a panel or a sheet |
| `--transition-timing-enter`, `--transition-timing-exit` | The components' ease-out, for something coming in, and an ease-in for something leaving |

In a Tailwind v4 build they are utilities too: `bg-surface-raised`, `text-ink-secondary`, `border-line`, `bg-chart-3`, `shadow-raised`.

`--color-selected`, `--color-on-selected` and `--color-chart-1` follow a `--seed-accent` set on `:root` or on a `data-theme` element. A seed on a plain wrapper or on a component recolors the components inside it, not these tokens.

The components read `--transition-duration` (200ms) and `--transition-timing` (the ease-out), which are declared as they were before 1.15.0. A value of your own for them on `:root`, outside any layer and after the VaneUI stylesheet, times the components with either stylesheet. In a cascade layer or a Tailwind `@theme` it does not reach them under `@vaneui/ui/vars`, which declares them outside any layer.

### Your own value wins, at the root

The library declares the role, chart, elevation and motion names above in the `theme` cascade layer with no specificity, so your declaration on `:root` applies when it is outside any layer, in the `theme` layer, in a layer after it, or in a Tailwind `@theme`. Two limits:

- A declaration in a layer that comes before `theme` loses. With the prebuilt stylesheet that is a layer you name before `@vaneui/ui/css` loads (`@layer app, theme;`). Declare the value outside any layer or in a layer after `theme`.
- The library also declares the colors and shadows on every `data-theme` element, so inside a `data-theme` subtree its value applies, in the subtree's scheme, and your `:root` value does not reach there. To reach every subtree, declare it on `:root[data-theme], [data-theme]:not(:root)` too. The motion names are declared on the root only, so your root value of them reaches every subtree.

### Design tokens file

`@vaneui/ui/tokens.json` holds the tokens in the Design Tokens (DTCG) format, for design tools and token pipelines. Its top-level groups:

- `light` and `dark`: `color.*` (every color token with the value the stylesheet gives it in that scheme, the role tokens as aliases of the colors they name) and `shadow.*`, with the shadow alphas.
- `moreContrast`: `light.color.*` and `dark.color.*`, the colors that change under `prefers-contrast: more`.
- `palette`: the neutral ramp, which the grays of both schemes are aliases of.
- `transition` and `breakpoint` (`mobile`, `tablet` and `desktop`).
- `typography`, `spacing`, `radius` and `controlHeight`: the type scale and font families (`typography.fontFamily.serif` among them), spacing, corners and control heights.
- `surfacePadding` and `containerWidth`: the padding of surfaces and the widths of a `Container` by size.
- `zIndex`, `opacity`, `borderWidth`, `focusRing` and `overlay`, whose `overlay.background.light` and `overlay.background.dark` are the scrim of each scheme.

`palette`, `typography`, `spacing`, `radius`, `controlHeight`, `zIndex`, `opacity`, `borderWidth`, `focusRing` and `overlay` need `@vaneui/ui` 1.18.0 or later. These need 1.20.0 or later:

- the `moreContrast`, `surfacePadding` and `containerWidth` groups
- `typography.fontFamily.serif` and the font size steps in `typography.fontSizeUnit`
- `shadow.color`, `shadow.alpha` and `shadow.alpha-soft` in `light` and `dark`
- `overlay.background.light` and `overlay.background.dark`. Before 1.20.0, `overlay.background` is a single color, the scrim of the light scheme.

## Seed colors

`--seed-accent`, `--seed-success`, `--seed-danger`, `--seed-warning` and `--seed-info` derive the whole palette of their appearance, in light and dark, from one color. Set one on `:root`, on a wrapper or on a single component. No `data-theme` pair is needed, and the seed reaches every `accent`, `success`, `danger`, `warning` or `info` component under it. This needs `@vaneui/ui` 1.8.6 or later.

```css
:root { --seed-accent: #7c3aed; }
.billing { --seed-success: teal; }
```

```tsx demo
<Row flexWrap>
  <div style={{ '--seed-accent': '#7c3aed' } as React.CSSProperties}>
    <Row flexWrap>
      <Button accent filled>Violet accent</Button>
      <Button accent>Outline</Button>
      <Badge accent>Badge</Badge>
    </Row>
  </div>
  <div style={{ '--seed-accent': '#0d9488' } as React.CSSProperties}>
    <Row flexWrap>
      <Button accent filled>Teal accent</Button>
      <Button accent>Outline</Button>
      <Badge accent>Badge</Badge>
    </Row>
  </div>
</Row>
```

The filled background is the seed itself. The text, the tints with their hover and pressed steps, the border and the focus ring are built from it in OKLCH, and the dark tints sit above a Card's raised surface.

Text on the page and on the tints keeps its contrast: it is at most 0.5 OKLCH lightness and luminance 0.101 in light, and at least 0.78 lightness and luminance 0.45 in dark. Whatever the seed, value text keeps 4.5:1 at rest, under the pointer and pressed (from `@vaneui/ui` 1.15.0); a filled field's placeholder is mixed 20% toward the seed and follows it.

Filled text is white or black by `contrast-color()` (Chrome 147, Firefox 146, Safari 26), or by a luminance check that picks the same where it is missing, and the filled hover and pressed shades keep that text at 4.5:1; a filled seed under dark text that is close to its limit, and a near-black seed, lighten on hover and press instead of darkening. The invalid cue of a field follows `--seed-danger`, and the `NavLink` indicator follows `--seed-accent`.

A seed wins over the appearance's `--color-*` tokens. Without a seed, or in a browser without relative color syntax, every color is the token it was. `primary`, `secondary` and `tertiary` are the neutral grays and take no seed: change their `--color-*` tokens instead. [Dark mode](/docs/customization/dark-mode#seed-colors-in-both-schemes) shows a seed in both schemes.

## Base variables

VaneUI defines base variables in the `@theme` block (in `tokens.css`) that control the foundation of the sizing system:

```css
@theme {
  --fs-base: calc(var(--spacing) * 0.5);  /* Font size base (0.125rem at default spacing) */
  --br-base: var(--spacing);               /* Border radius base */
  --br-scale: 1;                           /* Multiplies every corner radius */
  --lh-base: calc(20 / 14);                /* Line height base (20px on 14px text) */
  --ls-base: 0em;                          /* Letter spacing base */
  --squircle-scale: 2.4;                   /* Squircle corner = rounded radius × this */
}
```

### Corner radius for the whole library

Every corner radius in VaneUI is multiplied by `--br-scale`: the controls (Button, Input, Checkbox, Badge, Avatar and the others), whose corners follow their height, and the surfaces (Card, Modal, Img, Popup, Tooltip, Alert), whose corners follow `--br-base`. Set it once to make the whole library sharper or rounder. `pill` and `sharp` keep their shape at any value. The default shape `squircle` draws `corner-shape: squircle` at `--squircle-scale` (2.4) times the `rounded` radius where the browser supports it, and exactly the `rounded` radius elsewhere (Firefox, Safari before 27.3). Lower `--squircle-scale` for tighter squircles (1.8 reads as round as `rounded`). Before `@vaneui/ui` 1.10.0 the factor was a fixed 1.8.

```css
:root {
  --br-scale: 0;    /* square corners everywhere */
}

[data-theme="playful"] {
  --br-scale: 2;    /* twice as round, in one subtree */
}
```

At the default scale, surfaces run 8, 10, 12, 14 and 16px from `xs` to `xl`, so a `md` Card has about 1.5 times the corners of the `sm` Button inside it. `--br-base` still moves the surfaces alone. `--br-scale` and these surface corners need `@vaneui/ui` 1.8.0 or later; earlier releases had 12 to 28px surfaces. `Popup` and the Menu dropdown share the curve from 1.16.0. An `Alert` has tighter corners, 6, 7, 8, 10 and 12px, from 1.19.0.

### Font size unit scale
These variables define the font size multipliers for each size. At Tailwind's default `--spacing: 0.25rem`, `--fs-base` = 0.125rem:

```css
--fs-unit-xs: 6;   /* xs = 6  × 0.125rem = 0.75rem  (12px) */
--fs-unit-sm: 7;   /* sm = 7  × 0.125rem = 0.875rem (14px) */
--fs-unit-md: 8;   /* md = 8  × 0.125rem = 1rem     (16px) */
--fs-unit-lg: 9;   /* lg = 9  × 0.125rem = 1.125rem (18px) */
--fs-unit-xl: 10;  /* xl = 10 × 0.125rem = 1.25rem  (20px) */
```

### Component-specific sizing

Padding, gap, and radius values are set per-component (and per `data-vane-type`) in `rules.css`:

```css
/* UI defaults (Button, Badge, Chip, Text, etc.) */
[data-vane-type="ui"][data-size="md"] { --gap-unit: 2; }

/* Layout defaults (Card, Row, Col, Stack, Section, Container, Grid*) */
[data-vane-type="layout"][data-size="md"] { --br-unit: 3; --gap-unit: 4; --py-unit: 4; }

/* Per-component overrides: Button sets its own --py-unit per size */
.vane-button[data-size="md"] { --fs-unit: var(--fs-unit-md); --py-unit: 2; }
```

To customize sizing globally, override the computed variables in your CSS:
```css
:root {
  /* Make all spacing slightly larger */
  --spacing: 0.3rem;  /* Tailwind's default is 0.25rem */
}
```

## Global override (site-wide)
```css
/* styles/globals.css, after the VaneUI stylesheet */
:root {
  /* Customize info colors for pages without data-theme */
  --color-text-info: #6d28d9;
  --color-bg-info: #f5f3ff;
  --color-border-info: #c4b5fd;
}

:root[data-theme],
[data-theme]:not(:root) {
  /* The same colors as light-dark(light, dark) pairs */
  --color-text-info: light-dark(#6d28d9, #c4b5fd);
  --color-bg-info: light-dark(#f5f3ff, #2e1065);
  --color-border-info: light-dark(#c4b5fd, #6d28d9);
}
```

A value on `:root` alone does not switch with the color scheme and does not reach `data-theme` subtrees, which declare the tokens again. With `@vaneui/ui/vars` (a Tailwind build) it does not apply on a dark or `system` page at all, because the library's unlayered rules win there. The pair rule covers every case, and `:root` keeps the light value for pages without the attribute. See [Dark Mode](/docs/customization/dark-mode) for the selectors.

## Scoped override (specific section)
```css
/* Only affects components inside .marketing, as pairs so it switches with the scheme */
.marketing {
  --color-text-primary: light-dark(#047857, #34d399);
  --color-bg-primary: light-dark(#ecfdf5, #022c22);
  --color-border-primary: light-dark(#6ee7b7, #065f46);
}
```

A scoped value needs a `light-dark()` pair to switch with the color scheme, and `light-dark()` needs `color-scheme`, which the `data-theme` attribute sets. A page without `data-theme` takes the light side.

## Rules for choosing and placing variables
- Use the variable names above; avoid inventing new ones.
- Values cascade: a component takes the closest definition (inline, container, `:root`).
- Override by appearance (`primary`, `success`, `danger`) to keep the theme consistent.
- [ThemeProvider](/docs/customization/using-theme-provider) has no `colors` field, so change colors with these CSS variables.
