Every foundation in VaneUI rests on CSS variables, called design tokens, that the components read. This page is the code reference: what each token sets and how to change it. For how to use a foundation on a screen, start with its own page: [Color](/docs/foundations/color), [Typography](/docs/foundations/typography), [Spacing and Layout](/docs/foundations/spacing-and-layout), [Shape](/docs/foundations/shape), [Elevation](/docs/foundations/elevation) and [Motion](/docs/foundations/motion). How the variables are built is on [CSS variables](/docs/customization/css-variables).

To search every token and copy its name, see [All Tokens](/docs/foundations/all-tokens). The same data is in `@vaneui/ui/tokens.json`.

## Color

Each color role is a token, so a component reads correctly in light and dark mode.

### Appearance props in component code

One appearance applies per component, set with a boolean prop, and one variant sets how it is painted.

```tsx
<Button danger filled>Delete project</Button>
<Badge success dot>Paid</Badge>
<Button secondary>Cancel</Button>
```

Use the props, not hex values: a color written as `className="bg-red-500"` skips dark mode, hover, focus and contrast.

### Tokens behind each color role

Every appearance reads ten tokens: text, tint, hover and pressed steps, the filled background with its steps, text on the fill, border and focus ring. The chips show light first and dark second.

```reference
color-palette
```

Pick an appearance to see its tokens with their hex values and the parts that use them. The copy button puts the `var()` on the clipboard.

```reference
color-appearances
```

The hover and pressed tokens give only the hue: most components work out their own hover shade ([where the tokens are painted](/docs/customization/css-variables#where-the-hover-and-pressed-tokens-are-painted)).

To recolor the page and the default fields, set both `--color-bg-primary` and `--color-bg-form`. The outline `primary` fields and the box of a `Checkbox` or `Radio` paint `--color-bg-form`. The off track of a `Switch` paints `--color-bg-toggle`. In dark mode, cards, dialogs and outline buttons paint `--color-bg-raised`.

### Link, field and toggle tokens

Links, fields, toggles, dividers and the raised surface of dark mode have tokens of their own.

```reference
color-other
```

`Link` takes `--color-text-link`, separate from the accent. Keep its underline in running text.

### Role tokens for your own elements

Your own elements can read the colors the components paint by what they are, such as a surface, ink or a line.

```reference
color-roles
```

`--color-chart-1` to `--color-chart-8` are a copy of the [series colors of `@vaneui/charts`](/docs/foundations/chart-colors), for your own elements.

```reference
color-chart
```

In a Tailwind v4 build they are utilities too: `bg-surface-raised`, `text-ink-secondary`, `border-line`, `bg-chart-3`.

```tsx
<aside className="bg-surface-raised text-ink-secondary border border-line">...</aside>
```

No component reads these tokens, so setting one restyles nothing of VaneUI's. Your own value [wins at the root](/docs/customization/css-variables#your-own-value-wins-at-the-root).

### Light and dark pairs

Each scheme token is a `light-dark()` pair on every `data-theme` element. Set `"dark"` on `<html>` or a wrapper, or `"system"` to follow the device:

```html
<html data-theme="system">
```

See [Dark mode](/docs/customization/dark-mode) for server rendering and subtrees.

### Seed colors in CSS

A seed is one color you set. VaneUI works out every color of that appearance from it, for light and dark.

```css
:root { --seed-accent: #7c3aed; }
.billing { --seed-success: teal; }
```

The seeds are `--seed-accent`, `--seed-success`, `--seed-danger`, `--seed-warning` and `--seed-info`. Text stays readable whatever the seed. Check that a filled button still stands out from the page. The [full seed rules](/docs/customization/css-variables#seed-colors) are on CSS variables.

The neutral focus ring and the link color do not follow a seed. Set them to your hue as well, after the VaneUI stylesheet:

```css
:root[data-theme],
[data-theme]:not(:root) {
  --color-text-link: light-dark(#6d28d9, #a78bfa);
  --color-focus-primary: light-dark(#6d28d9, #a78bfa);
  --color-focus-secondary: light-dark(#6d28d9, #a78bfa);
  --color-focus-tertiary: light-dark(#6d28d9, #a78bfa);
}
```

A page without `data-theme` needs the same four on `:root`, with one value each.

### Color on a filled surface

On a filled `Card`, `Section` or `Alert`, whatever has no background of its own, such as `Text`, `Link` and `ghost` buttons, takes colors that read on the fill. Outline and filled components keep their own. See [the rules for filled surfaces](/docs/customization/css-variables#colors-on-a-filled-surface).

### What the default colors guarantee for contrast

The default colors meet the WCAG AA contrast minimums.

- **Value text** (field values, labels, body text) is readable in every appearance and variant, at rest, hovered and pressed, in light and dark, and with any seed.
- **Placeholders** are lighter on purpose, and some are below the minimum for text ([details](/docs/form-components/input#variants)). Give every field a visible label.
- **Edges and focus** are clear against the page: toggle edges, the line of an outline field, the focus ring and the halo of a focused field. A `ghost` field paints no edge, so use it for inline editing only.
- **`prefers-contrast: more`** strengthens secondary and tertiary text, borders and the track of a `Switch` that is off. A `Progress` track also turns gray with a thin edge, so its value stands out.

Check your own pairs with the [contrast checker](/tools/contrast-checker).

### Changing the color tokens

- For the whole app, see [CSS variables](/docs/customization/css-variables).
- For both schemes, declare a `light-dark()` pair, as [Dark mode](/docs/customization/dark-mode#changing-a-color-in-both-schemes) describes.
- For defaults per component, use [ThemeProvider defaults](/docs/customization/theme-defaults).
- To start from one brand color, use the [Theme Generator](/tools/theme-generator).
- For design tools, `@vaneui/ui/tokens.json` holds the tokens in DTCG format ([its groups](/docs/customization/css-variables#design-tokens-file)).

## Typography

The [Typography](/docs/foundations/typography) page covers hierarchy, heading levels and line length.

### Font stacks

| Token | Default | Used by |
|-------|---------|---------|
| `--font-sans` | System sans stack | `Text`, `Link`, `Button`, `Input`, `Avatar` |
| `--font-heading` | `var(--font-sans)` | `Title`, `SectionTitle`, `PageTitle` |
| `--font-serif` | System serif stack | `fontSerif` |
| `--font-mono` | System monospace stack | `Code`, `fontMono` |

### Font size and line height by component

Each row shows the size and line height on a desktop, a tablet and a phone. A size prop picks the step, and [CSS variables](/docs/customization/css-variables#font-size-unit-scale) explains how it becomes pixels.

```reference
type-specimen
```

Control text sizes are under [control heights](#control-heights).

### Panel scale

In a `Card`, `Modal`, `Popup` (not a `Tooltip`) or `Accordion` content, text is smaller:

| `Title` size | `xs` | `sm` | `md` | `lg` | `xl` |
|--------------|------|------|------|------|------|
| Font size | 14px | 16px | 18px | 20px | 24px |
| Line height | 20px | 24px | 24px | 28px | 32px |

- A `Title` keeps these sizes at every width.
- `Text`, `List` and `Blockquote` at `md`, the default, are 14px on a 20px line. Other sizes keep their page size.
- The scale applies through `Col`, `Stack`, `Row`, `Grid`, `form` and `fieldset` wrappers. Another element ends it.
- `SectionTitle` and `PageTitle` keep their page sizes.

### Long text and numbers

- `truncate` ends a line in an ellipsis. In a flex row, the parent also needs `minW0`.
- `breakAll` breaks a long word, such as a URL or a key, anywhere.
- `tabularNums` gives every digit the same width, and the elements inside inherit it.
- `maxWProse` keeps long text to about 80 characters a line in most fonts.
- [Text roles](/docs/typography-components/text#text-roles) (`lead`, `label`, `caption`, `metric`) stand for common prop sets.

### Changing the type scale

Set the variables on `:root`. `--fs-unit-xs` to `--fs-unit-xl` move the text scale of `Text`, links, labels, navigation and table cells, but not headings or components that size their own text, such as `Button`, `Badge` and the fields.

```css
:root {
  --font-sans: "Inter", sans-serif;
  --font-heading: "Fraunces", serif;
  --fs-unit-md: 8.5;
}
```

To change the default size of a component across the app, use `themeDefaults`:

```tsx
<ThemeProvider themeDefaults={{ pageTitle: { sm: true } }}>
  <App />
</ThemeProvider>
```

## Spacing and layout

### The base unit

`--spacing` is 0.25rem (4px). A size prop picks a factor of it for gap, padding, margin and radius. The side padding of a control follows its height.

### Steps by size

Padded surfaces step down on tablets and phones without a prop.

```reference
spacing-scale
```

`gapXs` to `gapXl` pick one of these steps for the gap, whatever the size of the component.

Inside a card or dialog, the default gaps are smaller than on the page. A class such as `p-4` sets one number and, on a `Card`, `Stack` or `Section`, replaces the tablet and mobile steps too.

### Control heights

```reference
control-heights
```

These cover `Button`, `IconButton`, the fields, `NavLink`, `MenuItem` and `Avatar`. A `Textarea` is taller, because it starts at three lines.

### Breakpoints

Props apply below a width, so at exactly 768px the mobile props are off.

```reference
breakpoints
```

`*Stack` turns a `Row` into a column, `*Hide` hides below the width, `*Show` shows only below it and `*WFull` fills the width. In your own Tailwind build, import `@vaneui/ui/tokens`, or these props emit no CSS.

```tsx
<Row mobileStack itemsStretch>
  <Card>Billing</Card>
  <Card>Team</Card>
</Row>
```

### Grid columns

| Grid | Desktop | Below 1024px | Below 768px |
|------|---------|--------------|-------------|
| `Grid2` | 2 | 2 | 1 |
| `Grid3` | 3 | 2 | 1 |
| `Grid4` | 4 | 2 | 2 |
| `Grid5` | 5 | 3 | 2 |
| `Grid6` | 6 | 4 | 2 |

`tabletCols1` to `tabletCols4` and `mobileCols1` to `mobileCols3` set another count below 1024px and 768px. `noCollapse` keeps the count at every width. `autoFit` fits as many columns as the grid's own width allows, each at least `--grid-min` (12rem).

```tsx
<Grid4 autoFit style={{ '--grid-min': '16rem' } as React.CSSProperties}>
  <Card>Reports</Card>
  <Card>Boards</Card>
</Grid4>
```

### Container widths and long content

| `Container` size | `xs` | `sm` | `md` (default) | `lg` | `xl` |
|------------------|------|------|----------------|------|------|
| Maximum width | 48rem | 56rem | 64rem | 72rem | 80rem |

`Container` has no padding, so wrap it in a `Section`. Add `minW0` to the `Col` or `Card` that holds a long name, and `truncate` to the text.

### Changing the spacing scale

Set `--spacing` on `:root` to scale every step at once. Type scales with it.

```css
:root {
  --spacing: 0.275rem;
}
```

To change one component across the app, use `themeDefaults`:

```tsx
<ThemeProvider themeDefaults={{ card: { main: { lg: true } } }}>
  <App />
</ThemeProvider>
```

## Shape

The code behind [Shape](/docs/foundations/shape).

### Default shape by component

| Default | Components |
|---------|------------|
| `pill` | `Badge`, `Avatar`, `Progress`, `Radio`, `Switch` and its thumb |
| `sharp` | `Row`, `Col`, `Stack`, `Section`, `Container`, `Grid2` to `Grid6`, `Field`, `RadioGroup`, `Mark` |
| `squircle` | `Button`, `IconButton`, `Input`, `Textarea`, `Select`, `Checkbox`, `SegmentedControl`, `NavLink`, `MenuItem`, `MenuLabel`, `Card`, `Modal`, `Popup`, the Menu dropdown, `Tooltip`, `Alert`, `Accordion`, `Chip`, `Code`, `Kbd`, `Img`, `Icon`, `Skeleton` |

A layout component that paints a surface, such as `<Section primary filled>`, stays sharp until you give it a shape.

### Radius by size

```reference
radius-scale
```

An `Alert` and a `Tooltip` have tighter corners than a `Card`. The corners of a control grow with its height. Parts that sit inside another, such as a menu item or a segment, get a smaller radius that follows the outer corner.

### Corner scale and squircle scale

A corner scale multiplies every radius, and a squircle scale sets how soft a squircle corner is. [CSS variables](/docs/customization/css-variables#corner-radius-for-the-whole-library) documents both. Above 1, cards and dialogs get rounder; buttons and fields in the default shape look the same. `pill` and `sharp` ignore the corner scale. Some browsers draw a squircle like `rounded` ([Browser support](/docs/reference/browser-support)).

### Change the shape

For one instance, use a shape prop such as `<Button pill>`. For one component everywhere, set its default:

```tsx
<ThemeProvider themeDefaults={{
  button: { main: { pill: true } },
  iconButton: { pill: true },
  input: { pill: true },
  select: { pill: true },
  chip: { pill: true },
}}>
  <App />
</ThemeProvider>
```

## Elevation

The code behind [Elevation](/docs/foundations/elevation).

### Components in each layer

| Layer | Components | Props |
|-------|------------|-------|
| Page | `Section`, `Row`, `Col` | `primary`, `borderB` |
| Card | `Card`, `Table` | `border`, `noShadow` |
| Menu or popup | `Popup`, Menu dropdown, `Tooltip`, open `Select` list | `shadow` (on by default), `shadowXs` to `shadowXl` |
| Dialog | `Modal` over an `Overlay` scrim | `backdropBlur` on `Overlay` |

A sticky header stays in the page layer. A `Tooltip` is filled with ink instead of a raised surface.

### Surface and scrim tokens

The scrim is the dimmed layer behind a dialog.

| Token | Light | Dark | Used by |
|-------|-------|------|---------|
| `--color-bg-primary` | white | neutral-950 | The page and `<Section primary>` |
| `--color-bg-raised` | unset (page color) | neutral-900 | Primary `Card`, `Modal`, `Popup`, Menu dropdown, open `Select` list, outline `Button` and `IconButton` |
| `--overlay-bg` | black at 50% | black at 70% | The scrim behind a `Modal` or `Overlay` |
| `--overlay-blur` | `4px` | `4px` | The `backdropBlur` prop on `Overlay` |

### Shadow tokens

| Token | Light | Dark | Used by |
|-------|-------|------|---------|
| `--shadow-color` | `0 0 0` | `0 0 0` | Every shadow, as RGB channels |
| `--shadow-alpha` | `0.1` | `0.4` | Main shadow layer |
| `--shadow-alpha-soft` | `0.06` | `0.25` | Soft second layer |

A floating layer casts the shadow of its layer at every size: a `Popup`, Menu dropdown, `Tooltip` or open `Select` list casts `--shadow-overlay`, and a `Modal` casts `--shadow-dialog`. A Card's shadow follows its size. `shadowXs` to `shadowXl` fix the step.

### Elevation tokens for your own elements

```reference
shadow-scale
```

In a Tailwind v4 build the `raised`, `overlay` and `dialog` tokens are utilities too (`shadow-raised`). No component reads them, so setting one restyles nothing of VaneUI's.

### Sticky header

```tsx
<Row sticky primary scrollShadow className="z-10">
  <Title>Projects</Title>
</Row>
```

`--sticky-top` clears a fixed bar above the header, and `--scroll-shadow` sets the shadow that fades in as the page starts to scroll. Some older browsers show no shadow. Keep the header from covering a focused control:

```css
html { scroll-padding-top: 4rem; } /* the sticky header's height */
```

### Top layer and z-index

An open `Modal`, `Overlay` or `Popup` sits in the browser's top layer, and the one opened last is on top. Older browsers without a top layer stack them by `z-index`:

```reference
z-layers
```

### Your own floating UI above a modal

An open modal makes the rest of the page inert. A child of `<body>` that must stay usable, such as a toast container, takes the `data-vane-overlay` attribute. An element inside your app registers with `useOverlayRegistration()`:

```tsx
import type { ReactNode } from 'react';
import { useOverlayRegistration } from '@vaneui/ui';

function Toasts({ children }: { children: ReactNode }) {
  const ref = useOverlayRegistration();
  return (
    <div ref={ref} role="region" aria-label="Notifications">
      {children}
    </div>
  );
}
```

### Change the elevation tokens

Put these after the VaneUI stylesheet. The dark scheme sets its own values, so change them under both dark selectors:

```css
:root {
  --shadow-color: 15 23 42; /* tinted shadows in both schemes */
}

@media screen {
  :root[data-theme="dark"], [data-theme="dark"]:not(:root) {
    --shadow-alpha: 0.5;
    --color-bg-raised: oklch(24% 0 0);
  }
}

@media screen and (prefers-color-scheme: dark) {
  :root[data-theme="system"], [data-theme="system"]:not(:root) {
    --shadow-alpha: 0.5;
    --color-bg-raised: oklch(24% 0 0);
  }
}
```

To turn a shadow on or off for a component everywhere, set `shadow` or `noShadow` through [theme defaults](/docs/customization/theme-defaults).

## Motion

The code behind [Motion](/docs/foundations/motion).

### Duration and timing tokens

```reference
motion-tokens
```

The components read `--transition-duration` and `--transition-timing` for transitions, overlays, the accordion and sliding selections. A Menu keeps its own 150ms. For a `Modal`, `Popup` or `Overlay`, set the `transitionDuration` prop to the same time. The other four tokens are for your own animation.

### What moves by default

The `transition` prop eases colors, borders, shadows and transforms, and `noTransition` turns it off. The focus color shows at once. Buttons, fields, `Switch`, `NavLink`, `MenuItem`, `Chip`, `Badge` and `Progress` have it on. `Checkbox`, `Radio`, `Card`, `Row`, `Col` and `Icon` do not.

| Effect | Motion | Under reduced motion |
|--------|--------|----------------------|
| `transition` | Eases colors | At once |
| Pressed `Button` or `IconButton` | Moves down slightly | No motion |
| `Modal`, `Popup`, `Overlay` | Fade, and the first two also grow slightly | Appear at once |
| `glide` and `SegmentedControl` | The selected surface slides | Moves at once |
| Accordion | The height animates | Opens at once |
| `Spinner`, `skeleton`, `Progress indeterminate` | A loop | Holds still |

Some browsers do not slide `glide` or the `SegmentedControl`, and do not animate the accordion height. There the change happens at once.

### Scroll effects

These effects follow the scroll position: `scrollHighlight` on `Mark`, `scrollProgress` on `Progress`, and `scrollShadow` and `scrollFade` on layout boxes. Where the browser cannot do this, the highlight shows in full, the progress bar is hidden and the others do nothing.

### Timing and code for your own animation

| Change | Duration |
|--------|----------|
| A hover, a toggle, a tooltip | 100 to 150ms |
| A menu or a popup | About 200ms (`--transition-duration`) |
| A dialog or a sheet that crosses the screen | 250 to 300ms |

Ease out on enter and ease in on exit, and make the exit 50 to 100ms shorter. Put the exit timing on the closed state and the entry timing on the open one:

```css
.toast {
  opacity: 0;
  translate: 0 8px;
  transition: opacity var(--transition-duration-fast) var(--transition-timing-exit),
    translate var(--transition-duration-fast) var(--transition-timing-exit);
}

.toast[data-open] {
  opacity: 1;
  translate: 0 0;
  transition-duration: var(--transition-duration);
  transition-timing-function: var(--transition-timing-enter);
}

@media (prefers-reduced-motion: reduce) {
  .toast {
    translate: none;
    transition-property: opacity;
  }
}
```

### Changing the motion tokens

Set `--transition-duration` and `--transition-timing` on `:root`, outside any cascade layer (`@layer`) and after the VaneUI stylesheet. [CSS variables](/docs/customization/css-variables#role-elevation-and-motion-tokens-for-your-own-elements) covers layers and subtrees.

```css
:root {
  --transition-duration: 150ms;
}
```
