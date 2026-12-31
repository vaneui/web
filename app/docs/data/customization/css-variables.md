VaneUI takes its colors, sizes and corners from CSS variables. Set a variable in your stylesheet and every component that reads it changes, on the whole site or in one section.

| You want to | Set | Where |
|-------------|-----|-------|
| Use your brand color | `--seed-accent` | [Seed colors](#seed-colors) |
| Change one color | A `--color-*` token | [Global override](#global-override-site-wide) |
| Change colors in one section | The same tokens, under a class | [Scoped override](#scoped-override-specific-section) |
| Make corners sharper or rounder | `--br-scale` | [Corner radius](#corner-radius-for-the-whole-library) |
| Make the whole interface larger | `--spacing` | [Base variables](#base-variables) |

The [Design Tokens](/docs/foundations/design-tokens#color) page explains what each color is for.

## Global override (site-wide)

Put your values after the VaneUI stylesheet:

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

You need both rules if your app uses `data-theme`, the attribute that turns on [dark mode](/docs/customization/dark-mode). The library sets the tokens again on every `data-theme` element, so a value on `:root` alone does not reach them. With `@vaneui/ui/vars` (a Tailwind build), a `:root` value also does nothing on a dark or `system` page.

## Scoped override (specific section)

Set the tokens on a class to change only what is inside it:

```css
/* Only affects components inside .marketing, as pairs so it switches with the scheme */
.marketing {
  --color-text-primary: light-dark(#047857, #34d399);
  --color-bg-primary: light-dark(#ecfdf5, #022c22);
  --color-bg-raised: light-dark(#ecfdf5, #022c22);  /* cards and outline buttons in dark mode */
  --color-border-primary: light-dark(#6ee7b7, #065f46);
}
```

`light-dark(light, dark)` picks the value for the current color scheme. It needs the `data-theme` attribute, so a page without one shows the light value.

## Rules for choosing and placing variables

- Use the names on this page. New names have no effect.
- A component takes the closest value: inline style, then a parent, then `:root`.
- Change a whole appearance (`primary`, `success`, `danger`) to keep the theme consistent.
- [ThemeProvider](/docs/customization/using-theme-provider) has no `colors` field, so change colors with CSS.

## Appearance values

Replace `{appearance}` in the variable names below with one of these:

- `primary`: neutral gray, the default
- `secondary`: light gray
- `tertiary`: the quietest gray text
- `accent`: blue, also used by a checked `Checkbox`, `Radio` or `Switch` and the `Progress` fill
- `success`: green
- `danger`: red
- `warning`: amber
- `info`: cyan

The `inheritAppearance` prop is not a color. A component with it takes [the colors of its parent](/docs/customization/variant-inheritance).

## Color variable groups

### Text colors

- `--color-text-{appearance}`: text of outline components
- `--color-text-filled-{appearance}`: text of filled components

### Background colors

- `--color-bg-{appearance}`: background of outline components
- `--color-bg-hover-{appearance}`: tint under the pointer
- `--color-bg-active-{appearance}`: tint while pressed
- `--color-bg-filled-{appearance}`: background of filled components
- `--color-bg-filled-hover-{appearance}`: filled background under the pointer
- `--color-bg-filled-active-{appearance}`: filled background while pressed
- `--color-bg-form`: inside of outline fields, checkboxes, radios and an outline or ghost `Switch`. It is separate from `--color-bg-primary`, so set it to recolor fields.
- `--color-bg-raised`: [cards and dialogs in dark mode](/docs/customization/dark-mode#raised-surfaces-in-the-dark-scheme), a little lighter than the page. It exists in dark only. In light, these surfaces use `--color-bg-primary`.
- `--color-bg-toggle`: track of a filled `Switch` that is off
- `--color-bg-toggle-knob`: knob of that `Switch`

#### Where the hover and pressed tokens are painted

On hover and press, most components shift their own color a little. They take only the hue from the four hover and pressed tokens. If the shift would make the text hard to read, the text color adjusts too.

These parts use the tokens exactly as you set them:

- In light mode, an outline `Button`, `IconButton`, `Badge` or `Chip` in `accent` or a status color uses the hover token as its resting background.
- An outline `Mark` uses the pressed token as its highlight.
- A filled `NavLink` or `MenuItem` that is not current, selected or open uses the filled tokens. Inside a filled component, it uses that fill's own colors instead.
- [Older browsers](/docs/reference/browser-support) use the tokens for every hover and press.

So give each hover and pressed token a contrast of at least 4.5:1 with the text on it, the usual minimum for small text. Leave some margin on the light pressed tokens: older browsers darken them slightly on some outline controls.

### Border colors

- `--color-border-{appearance}`: border of outline components
- `--color-border-form`: border of outline `Input`, `Textarea` and `Select`. It is darker than a card border, so a field stands out.
- `--color-border-toggle`: edge of an unchecked `Checkbox`, `Radio` or `Switch`
- `--color-divider-segment`: line between two segments of a `SegmentedControl`

### Focus ring colors

- `--color-focus-{appearance}`: the outline around a control focused by keyboard. The gray appearances use a blue of their own, separate from `accent`.

## Colors on a filled surface

On a filled `Card`, `Section` or `Alert`, parts with a background of their own keep their colors. Text, links, `ghost` buttons, focus rings and toggle edges take the fill's text color, so they stay readable.

[Variant inheritance](/docs/customization/variant-inheritance#which-components-set-vs-inherit) lists which components do which.

## Role, elevation and motion tokens for your own elements

Use these tokens to make your own HTML match the components. **No component reads them, so setting one does not restyle VaneUI.** To restyle components, change a `--color-*` token from the lists above. These tokens follow dark mode and the system's high contrast setting.

| Token | What it is |
|-------|-----------|
| `--color-surface` | The page background |
| `--color-surface-raised`, `--color-surface-overlay` | Card background; popup, menu and dialog background |
| `--color-ink`, `--color-ink-secondary`, `--color-ink-tertiary` | Primary, secondary and tertiary text |
| `--color-ink-placeholder` | Placeholder text of a default `Input` |
| `--color-line`, `--color-line-strong` | A `Divider`; the edge of an unchecked `Checkbox` |
| `--color-selected`, `--color-on-selected` | A checked `Checkbox` and its mark |
| `--color-chart-1` to `--color-chart-8` | A copy of the [chart colors](/docs/foundations/chart-colors). Setting one recolors no chart |
| `--shadow-raised`, `--shadow-overlay`, `--shadow-dialog` | Shadows of a `<Card shadow>`, of popups and menus, and of a `Modal` |
| `--transition-duration-fast`, `--transition-duration-slow` | 100ms, and 300ms for a panel or a sheet |
| `--transition-timing-enter`, `--transition-timing-exit` | Easing for something coming in and something leaving |

In a Tailwind v4 build they are utilities too: `bg-surface-raised`, `text-ink-secondary`, `border-line`, `bg-chart-3`, `shadow-raised`.

`--color-selected`, `--color-on-selected` and `--color-chart-1` follow a `--seed-accent` set on `:root` or on a `data-theme` element. A seed on any other element does not change them.

To change how fast components animate, set `--transition-duration` (200ms) or `--transition-timing` on `:root`. Do it after the VaneUI stylesheet, outside any `@layer` or `@theme` block. A Menu keeps its own 150ms. For a `Modal`, `Popup` or `Overlay`, set the `transitionDuration` prop to the same time.

### Your own value wins, at the root

Your `:root` value for a role, chart, elevation or motion token replaces the library's. Two limits apply:

- A value in a CSS layer that comes before the `theme` layer loses. Declare it outside any layer.
- Colors and shadows are set again on every `data-theme` element. To reach those, declare your value on `:root[data-theme], [data-theme]:not(:root)` too. Motion tokens need only `:root`.

### Design tokens file

`@vaneui/ui/tokens.json` holds the tokens in the Design Tokens (DTCG) format, for design tools and token pipelines.

| Group | What it holds |
|-------|---------------|
| `light`, `dark` | `color.*`, and `shadow.*` with the shadow color and alphas |
| `moreContrast` | `light.color.*` and `dark.color.*`: the colors that change for high contrast |
| `palette` | The grays both color schemes are built from |
| `transition`, `breakpoint` | Animation timing; the `mobile`, `tablet` and `desktop` widths |
| `typography`, `spacing`, `radius`, `controlHeight` | Fonts and type sizes, spacing, corners, control heights |
| `surfacePadding`, `containerWidth` | Card padding and `Container` widths by size |
| `zIndex`, `opacity`, `borderWidth`, `focusRing`, `overlay` | Stacking, disabled opacity, borders, focus rings, the backdrop behind dialogs |

## Seed colors

A seed is one color that builds a full set of shades for an appearance, in light and dark. Set `--seed-accent`, `--seed-success`, `--seed-danger`, `--seed-warning` or `--seed-info` on `:root`, on a wrapper or on one component:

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

A filled background is your color itself. VaneUI builds the text, tints, border and focus ring from it. Text stays readable at rest, under the pointer and pressed, whatever color you pick. Text on a filled background is white or black, chosen for you.

With some colors, hover and press lighten the fill instead of darkening it. `--seed-danger` also colors invalid fields, and `--seed-accent` also colors the `NavLink` indicator.

A seed wins over the `--color-*` tokens of its appearance. [Older browsers](/docs/reference/browser-support) keep the standard colors. `primary`, `secondary` and `tertiary` are grays and take no seed: change their `--color-*` tokens. [Dark mode](/docs/customization/dark-mode#seed-colors-in-both-schemes) shows a seed in both schemes.

## Base variables

These variables drive sizes across the library:

```css
@theme {
  --fs-base: calc(var(--spacing) * 0.5);  /* Font size step: 2px at default spacing */
  --br-base: var(--spacing);               /* Corner step for cards and dialogs */
  --br-scale: 1;                           /* Multiplies every corner radius */
  --lh-base: calc(20 / 14);                /* Line height (20px on 14px text) */
  --ls-base: 0em;                          /* Letter spacing */
  --squircle-scale: 2.4;                   /* How soft a squircle corner is */
}
```

To scale the whole interface, text included, change the base unit, `--spacing`:

```css
:root {
  /* Spacing, control heights and text all grow by 20% */
  --spacing: 0.3rem;  /* Tailwind's default is 0.25rem */
}
```

To change only the space between items, use the `gapXs` to `gapXl` props or a [default size](/docs/customization/theme-defaults).

### Corner radius for the whole library

`--br-scale` multiplies every corner radius. Below 1, every corner gets sharper. Above 1, cards, dialogs and popups get rounder. Buttons and fields in the default shape look the same, but `rounded` ones get rounder. `pill` and `sharp` components keep their shape at any value.

```css
:root {
  --br-scale: 0;    /* square corners, except pills */
}

[data-theme="playful"] {
  --br-scale: 2;    /* cards and dialogs twice as round */
}
```

The default shape, `squircle`, is a soft corner. `--squircle-scale` sets how soft: lower it for a tighter corner, and at 1.8 it looks about as round as `rounded`. [Some browsers](/docs/reference/browser-support) draw it as `rounded`. The [Shape](/docs/foundations/design-tokens#shape) section lists the radius at each size.

### Font size unit scale

A font size is a unit number multiplied by `--fs-base`. `Text`, `Label` and `Table` read these variables. Controls such as `Button` set their own number per size.

```css
--fs-unit-xs: 6;   /* 12px */
--fs-unit-sm: 7;   /* 14px */
--fs-unit-md: 8;   /* 16px */
--fs-unit-lg: 9;   /* 18px */
--fs-unit-xl: 10;  /* 20px */
```

### Component-specific sizing

Each component sets its own numbers for each `size` in the library's stylesheet, `rules.css`:

```css
/* UI defaults (Badge, Chip, Text, etc.) */
[data-vane-type="ui"][data-size="md"] { --gap-unit: 2; }

/* Layout defaults (Card, Row, Col, Stack, Section, Container, Grid*) */
[data-vane-type="layout"][data-size="md"] { --br-unit: 3; --gap-unit: 4; --py-unit: 4; }

/* Per-component values: a md Button */
.vane-button[data-size="md"] {
  --fs-unit: 7;   /* 7 × 2px = 14px text */
  --py-unit: 2;   /* Padding above and below */
}
```

## Three-tier variable system

A size or color reaches a component in three steps.

### Tier 1: unit variables

Small numbers set by the `data-size` attribute, such as `--fs-unit` and `--py-unit` above. One size prop changes them together.

### Tier 2: computed variables

The stylesheet turns the numbers into lengths:

```css
[data-size] {
  --fs: calc(var(--fs-unit) * var(--fs-base));                       /* Font size */
  --py: calc(var(--py-unit) * var(--spacing));                       /* Padding Y */
  --px: calc(var(--aspect-ratio) * var(--py-unit) * var(--spacing)); /* Padding X */
  --br: calc(var(--br-unit) * var(--br-base) * var(--br-scale));     /* Corner radius (layout) */
  --gap: calc(var(--gap-unit) * var(--spacing));                     /* Gap */
}

/* A control's corner radius is a share of its height */
[data-vane-type="ui"][data-size] {
  --br: calc(var(--min-h) * var(--br-unit) * var(--br-scale));
}
```

### Tier 3: semantic color variables

The `data-appearance` attribute names a set of color tokens, and `data-variant` picks which of them to paint. In simplified form:

```css
[data-appearance="danger"] {
  --app-text: var(--color-text-danger);
  --app-bg: var(--color-bg-danger);
  --app-border: var(--color-border-danger);
}

[data-variant="outline"] {
  --text-color: var(--app-text);
  --bg-color: var(--app-bg);
  --border-color: var(--app-border);
}
```

### Icon sizing: decoupled from font size

An icon's size comes from `--icon-size`, not from the font size.

| Size | `xs` | `sm` | `md` | `lg` | `xl` |
|------|------|------|------|------|------|
| `Icon` | 12px | 16px | 20px | 24px | 32px |
| Icon in `Button`, `IconButton`, `NavLink`, `MenuItem`, `MenuLabel` | 14px | 16px | 16px | 16px | 20px |

In `Badge`, `Chip`, `ListItem` and `Link`, an icon is as large as the text.

```css
.vane-icon[data-size="md"] { --icon-size: calc(var(--spacing) * 5); }
.vane-icon[data-size="lg"] { --icon-size: calc(var(--spacing) * 6); }
```
