Every foundation in VaneUI rests on CSS variables, called tokens, that the components read. This page is the code reference for them: what each token sets, how to read it from your own elements and how to change it. For how to use each foundation on a screen, start with its own page: [Color](/docs/foundations/color), [Typography](/docs/foundations/typography), [Spacing and Layout](/docs/foundations/spacing-and-layout), [Shape](/docs/foundations/shape), [Elevation](/docs/foundations/elevation) and [Motion](/docs/foundations/motion).

To set tokens for a whole app or one part of it, see [CSS variables](/docs/customization/css-variables), [Dark mode](/docs/customization/dark-mode) and [Using ThemeProvider](/docs/customization/using-theme-provider).

## Color

Each color role in VaneUI is a token, so the same component reads correctly in light and dark mode.

### Appearance props in component code

One appearance applies per component, set with a boolean prop, and one variant sets how it is painted.

```tsx
<Button danger filled>Delete project</Button>
<Badge success dot>Paid</Badge>
<Button secondary>Cancel</Button>
```

Use the props, not hex values: a color written as `className="bg-red-500"` skips dark mode, hover, focus and contrast. `primary`, `secondary` and `tertiary` are neutral grays. `accent` is blue, `success` green, `danger` red, `warning` amber and `info` cyan.

`Checkbox`, `Radio`, `Switch` and `Tooltip` default to `filled`, `Link` has no variant default, and typography components default to `inheritAppearance`, so text takes the color of the surface around it.

### Tokens behind each color role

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

### Role tokens for your own elements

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

### Link color

`Link` is blue and underlined by default, and its color comes from `--color-text-link`, separate from the accent. Keep the underline in running text, so color is not the only sign that the words are a link. `noUnderline` suits navigation and footers, where the position already says "link".

### Light and dark pairs

Each scheme token is a `light-dark()` pair, declared on every `data-theme` element. `data-theme="dark"` on `<html>` switches the whole page, and on a wrapper it switches a subtree. To follow the system setting, set `data-theme="system"`, which needs no script and does not flash on load:

```html
<html data-theme="system">
```

Dark mode is not an inversion: surfaces step lighter as they rise, accent text moves to lighter shades, and the filled primary Button flips polarity. See [Dark mode](/docs/customization/dark-mode) for server rendering, a theme switch and subtrees.

### Seed colors in CSS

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

### Color on a filled surface

On any filled component, such as a `Card`, `Section` or `Alert`, the fill decides the color of whatever paints no surface of its own.

- **Keeps its own colors:** outline and filled `Button`, `IconButton`, `Badge` and its dot, `Chip`, `Code`, `Kbd`, `Mark`, `Avatar`, `SegmentedControl`, `Accordion` and fields. Also a filled `NavLink` or `MenuItem` while current, selected or open, filled typography, the box or track of a checked toggle and the open list of a `Select`.
- **Takes the fill's text color, whatever its appearance:** `Text`, `Title`, `Link`, `Label`, a `Field`'s messages, `Breadcrumb`, `MenuLabel` and a `Table` that is not filled.
- **Takes the fill's text, hover and pressed colors:** every `ghost` component but a `Checkbox`, `Radio` or `Switch`, and an outline `NavLink` or `MenuItem`.
- **Rings and marks:** focus rings, `strongBorder`, toggle edges and the `Progress` value follow the fill's text color too.

A surface that paints its own background inside the fill (an outline `Card` or `Alert`) starts over, and what sits in it keeps its own colors. That holds two levels deep. A third fill does not hand its text color on, so do not nest fills more than two deep inside outline surfaces.

### What the default colors guarantee for contrast

The ratios here are WCAG 2 ratios, the measure WCAG 2.2 uses.

- **Value text** (a field's value, labels, body text) reaches 4.5:1 in every appearance and variant at rest, under the pointer and when pressed, on the light page, the dark page and a dark Card. The same holds for any seed.
- **Placeholders** are lighter than the value on purpose, and some fall under 4.5:1. The [Input](/docs/form-components/input#variants) page has the details. Give every field a visible label with `Field` or `Label`.
- **Edges and focus rings** reach 3:1: the edges of `Checkbox`, `Radio` and `Switch`, the line of an outline field, and the focus ring against the page. A `ghost` field paints no edge, so use it for inline editing only.
- **`prefers-contrast: more`** darkens secondary and tertiary text and strengthens borders and the track of a `Switch` that is off.

Check your own pairings with the [contrast checker](/tools/contrast-checker). The [Checking Color Contrast in Light and Dark Mode](/docs/guides/color-contrast-light-dark) guide has the thresholds and the formula.

### Changing the color tokens

- For the whole app, see [CSS variables](/docs/customization/css-variables).
- For both schemes, declare a `light-dark()` pair as described in [Dark mode](/docs/customization/dark-mode#changing-a-color-in-both-schemes).
- For defaults per component, such as filled Buttons everywhere, use [ThemeProvider defaults](/docs/customization/theme-defaults).
- For design tools and token pipelines, `@vaneui/ui/tokens.json` holds the colors of both schemes in the Design Tokens (DTCG) format (see [CSS variables](/docs/customization/css-variables#design-tokens-file)).

## Typography

### Font stacks

Three CSS variables hold the font families. Changing one changes every component that reads it.

| Token | Default | Used by |
|-------|---------|---------|
| `--font-sans` | The system sans stack from the Tailwind theme | `Text`, `Link`, `Button`, `Input`, `Avatar` |
| `--font-heading` | `var(--font-sans)` | `Title`, `SectionTitle`, `PageTitle` |
| `--font-mono` | The system monospace stack from the Tailwind theme | `Code`, `fontMono` |

### How a size becomes pixels

Each size prop sets a unitless `--fs-unit`. The font size is `--fs-unit` times `--fs-base`, and `--fs-base` is half of `--spacing` (0.25rem), so one unit is 2px. `<Text>` at `md` has `--fs-unit: 8`, which is 16px.

### Font size by component

| Component | `xs` | `sm` | `md` | `lg` | `xl` |
|-----------|------|------|------|------|------|
| `Text` | 12px | 14px | 16px | 18px | 20px |
| `Title` | 14px | 16px | 18px (16px mobile) | 20px (18px mobile) | 24px, 22px tablet, 20px mobile |
| `SectionTitle` | 16px | 18px (16px mobile) | 20px (18px mobile) | 30px, 28px tablet, 24px mobile | 36px, 32px tablet, 28px mobile |
| `PageTitle` | 20px (18px mobile) | 24px, 22px tablet, 20px mobile | 30px, 28px tablet, 24px mobile | 48px, 40px tablet, 32px mobile | 60px, 48px tablet, 36px mobile |

Tablet means below 1024px and mobile means below 768px. A cell with one value is the same at every width.

### Line height by component

Line height is a ratio of the font size. The pixel values in parentheses are for desktop.

| Component | `xs` | `sm` | `md` | `lg` | `xl` |
|-----------|------|------|------|------|------|
| `Text` | 1.33 (16px) | 1.43 (20px) | 1.5 (24px) | 1.56 (28px) | 1.4 (28px) |
| `Title` | 1.43 (20px) | 1.5 (24px) | 1.56 (28px) | 1.4 (28px) | 1.33 (32px) |
| `SectionTitle` | 1.5 (24px) | 1.56 (28px) | 1.4 (28px) | 1.2 (36px) | 1.11 (40px) |
| `PageTitle` | 1.4 (28px) | 1.33 (32px) | 1.2 (36px) | 1.1 | 1.05 |

`SectionTitle` has a letter spacing of -0.022em and `PageTitle` of -0.025em, at every size.

### Control text and height

| Control size | `xs` | `sm` (default) | `md` | `lg` | `xl` |
|--------------|------|----------------|------|------|------|
| Text | 12px | 14px | 14px | 14px | 16px |
| Height | 24px | 32px | 36px | 40px | 48px |

This covers `Button`, `IconButton`, `Input`, `Textarea` and `Select`. A `Textarea` is taller than the height shown, because it starts at three lines.

### Panel scale

A `Card`, `Modal`, `Popup` (not a `Tooltip`) and the content of an `Accordion` use a smaller scale.

| `Title` size | `xs` | `sm` | `md` | `lg` | `xl` |
|--------------|------|------|------|------|------|
| Font size | 14px | 16px | 18px | 20px | 24px |
| Line height | 20px | 24px | 26px | 28px | 32px |

- A `Title` keeps these sizes at every screen width.
- `Text`, `List` and `Blockquote` at `md`, which is the default, are 14px on a 20px line. `xs`, `sm`, `lg` and `xl` keep their page size.
- The scale applies directly in the surface, in its parts, and inside `Col`, `Stack`, `Row`, `Grid`, `form` and `fieldset` wrappers there. Another element ends it for what is inside.
- `SectionTitle` and `PageTitle` keep their page sizes.

### Weights

| Role | Weight | Components |
|------|--------|------------|
| Headings | 600 | `Title`, `SectionTitle`, `PageTitle` |
| Buttons and labels | 500 | `Button`, `IconButton`, `Badge`, `Chip`, `Label`, `MenuLabel`, `Th` |
| Body | 400 | `Text`, `List`, `Blockquote` |

### Heading levels and looks

`PageTitle` renders an `h1`, `SectionTitle` an `h2` and `Title` an `h3`. `as` changes the level and keeps the look.

```tsx
<Col>
  <PageTitle>Projects</PageTitle>
  <Grid2>
    <Card><Title as="h2">Website redesign</Title></Card>
    <Card><Title as="h2">Mobile app</Title></Card>
  </Grid2>
</Col>
```

### Text roles

| Role | Same as | For |
|------|---------|-----|
| `lead` | `lg secondary` | The paragraph that opens a page or section |
| `label` | `sm fontMedium` | The name above a value |
| `caption` | `xs secondary` | A timestamp or a note under a figure |
| `metric` | `xl fontSemibold tabularNums` | A KPI figure |

A prop of the same kind next to a role wins. Use one role on each `Text`. See [Text](/docs/typography-components/text#text-roles).

### Long text and numbers

- `truncate` ends a line in an ellipsis. In a flex row, the parent of the text also needs `minW0`.
- `lineClamp2` to `lineClamp5` on a `ListItem` cut it after that many lines.
- `breakAll` breaks a long token, such as a URL, anywhere.
- `tabularNums` is inherited, and `proportionalNums` undoes it below an ancestor that set it.
- Reading width has no prop. Give the element that holds the prose `style={{ maxWidth: '34rem' }}` (`max-w-[34rem]` in your own Tailwind build), which holds 16px text to about 70 characters in most UI fonts. A `ch` width depends on the width of the font's digits, so `65ch` can fit far more than 65 letters. A `Container` at `md` is 64rem wide, which fits more than 100 characters of 16px text.

### Inline code and keys

`Code` and `Kbd` are sized in `em`, so they scale with the text around them. At `md`, `Code` is 87.5% of the surrounding size and `Kbd` about 86%.

```tsx
<Text>Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>, then run <Code>npm install @vaneui/ui</Code>.</Text>
```

### Changing the type scale

Set the variables on `:root`. `--fs-unit-xs` to `--fs-unit-xl` move the text scale shared by `Text`, links, labels, navigation items, table cells and other components, but not the headings or the components that size their own text, such as `Button`, `IconButton`, the text fields, `Badge`, `Chip`, `SegmentedControl` and `Tooltip`.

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

See [CSS variables](/docs/customization/css-variables), [theme defaults](/docs/customization/theme-defaults) and [customizing styles](/docs/customization/customizing-styles).

## Spacing and layout

### The base unit

`--spacing` is 0.25rem (4px). A size prop picks a factor of it for gap, padding, margin and radius. Not every value sits on a 4px step: a `Button` at `md` pads 14px at the sides, because a control's side padding follows its height.

### Steps by size

Desktop values.

| What | `xs` | `sm` | `md` | `lg` | `xl` |
|------|------|------|------|------|------|
| Gap in `Row`, `Col`, `Stack`, `Card`, `Grid2` to `Grid6` | 8px | 12px | 16px | 24px | 32px |
| Padding of `Card` and `Modal` | 12px | 16px | 24px | 32px | 40px |
| Padding of `Popup` and `Alert` | 8px | 12px | 16px | 20px | 24px |
| Padding of `Stack` | 8px | 12px | 16px | 24px | 32px |
| Padding of `Section` | 24px | 36px | 48px | 72px | 96px |
| Gap in `Section` | 16px | 24px | 32px | 48px | 64px |
| Icon to label gap in a `Button` | 4px | 6px | 6px | 8px | 8px |

The parts of a `Card` or `Modal` pad on the `Card` curve, and an `Accordion` row takes the same inline padding.

### Padding on smaller screens

Padded surfaces step down without a prop.

| Padding | `xs` | `sm` | `md` | `lg` | `xl` |
|---------|------|------|------|------|------|
| `Card` and `Modal`, below 1024px | 12px | 16px | 20px | 24px | 32px |
| `Card` and `Modal`, below 768px | 8px | 12px | 16px | 20px | 24px |
| `Stack`, below 1024px | 8px | 10px | 12px | 16px | 24px |
| `Stack`, below 768px | 4px | 8px | 8px | 12px | 16px |
| `Section`, below 1024px (block) | 12px | 18px | 24px | 36px | 48px |
| `Section`, below 768px (block) | 8px | 12px | 16px | 24px | 32px |

At `lg` and `xl`, the side padding of a `Section` stops at 32px below 1024px and 16px below 768px.

### Gaps inside a panel

In a `Card`, `Modal`, `Popup` or open `Accordion` item, a `Row` at `md` has an 8px gap and a `Col` a 12px gap. A `Row` or `Col` that holds Cards keeps the page gap of 16px.

### Fixed gaps and overrides

`gapXs` to `gapXl` fix a gap step whatever the component's size. On layout components the steps are 8, 12, 16, 24 and 32px.

A class such as `gap-4` or `p-4` sets one number. On a `Card`, `Stack` or `Section`, a whole-value class (`p-*`, `px-*`, `py-*`, `gap-*`) replaces the tablet and mobile steps too.

### Defaults to leave out

`gap` is on for `Row`, `Col`, `Stack`, `Card` and the grids. `padding` is on for `Stack`, `Card` and `Section`. `column` is on for `Col`, `Stack` and `Card`.

### Card and Modal parts

With `CardHeader`, `CardBody` or `CardFooter` as a direct child, the parts carry the inset. The header drops its bottom padding and the footer its top padding, so the parts meet one inset apart. The Modal parts do the same. Add `borderB` to a header or `borderT` to a footer for a divider. See [Card](/docs/layout-components/card).

### Control heights

| Control size | `xs` | `sm` (default) | `md` | `lg` | `xl` |
|--------------|------|----------------|------|------|------|
| Height | 24px | 32px | 36px | 40px | 48px |

This covers `Button`, `IconButton`, `Input`, `Select`, `NavLink`, `MenuItem` and `Avatar`. WCAG 2.2 success criterion 2.5.8 sets a minimum target of 24 by 24px.

### Breakpoints

Props apply below a width. The boundary pixel belongs to the larger tier, so at exactly 768px the mobile props are off.

| Breakpoint | Applies below | Props |
|------------|---------------|-------|
| `mobile` | 768px | `mobileStack`, `mobileHide`, `mobileShow`, `mobileWFull` |
| `tablet` | 1024px | `tabletStack`, `tabletHide`, `tabletShow`, `tabletWFull` |
| `desktop` | 1280px | `laptopStack`, `laptopHide`, `laptopShow`, `laptopWFull` |

The `laptop*` props are named after the widest screen they reach, the `desktop` breakpoint after the screens that start there. `*Stack` turns a `Row` into a column, `*Hide` hides below the width, `*Show` shows only below it and `*WFull` makes a component full width below it. In your own Tailwind build, import `@vaneui/ui/tokens`, or these props emit no CSS.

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

`noCollapse` keeps the count at every width. `autoFit` fits as many columns as the grid's own width allows, each at least `--grid-min` (12rem), up to the count.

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

`Container` has no padding by default, so wrap it in a `Section` for the page inset. A flex item does not shrink below its content: add `minW0` to the `Col` or `Card` that holds a long name, and `truncate` to the text.

### Changing the spacing scale

Set `--spacing` on `:root` to scale every step at once. Type scales with it, because the font size base is half of `--spacing`.

```css
:root {
  --spacing: 0.275rem;
}
```

To change the default size of one component across the app, use `themeDefaults`:

```tsx
<ThemeProvider themeDefaults={{ card: { main: { lg: true } } }}>
  <App />
</ThemeProvider>
```

See [CSS variables](/docs/customization/css-variables), [theme defaults](/docs/customization/theme-defaults) and [customizing styles](/docs/customization/customizing-styles).

## Shape

The code behind [Shape](/docs/foundations/shape): default shapes, radius per size and the two corner variables.

### Default shape by component

| Default | Components |
|---------|------------|
| `pill` | `Badge`, `Avatar`, `Progress`, `Radio`, `Switch` and its thumb |
| `sharp` | `Row`, `Col`, `Stack`, `Section`, `Container`, `Grid2` to `Grid6`, `Field`, `RadioGroup`, `Mark` |
| `squircle` | `Button`, `IconButton`, `Input`, `Textarea`, `Select`, `Checkbox`, `SegmentedControl`, `NavLink`, `MenuItem`, `MenuLabel`, `Card`, `Modal`, `Popup`, the Menu dropdown, `Tooltip`, `Alert`, `Accordion`, `Chip`, `Code`, `Kbd`, `Img`, `Icon`, `Skeleton` |

A layout component that paints a surface, such as `<Section primary filled>`, stays sharp until you give it a shape. `<Chip pill>` suits a tag list that sits beside badges.

### Radius by size

The radius of a `rounded` corner at the default scale. A `squircle` draws 2.4 times this value where the browser supports `corner-shape`.

| Size | Surfaces | `Alert` | `Button` and fields | `Tooltip` |
|------|----------|---------|---------------------|-----------|
| `xs` | 8px | 6px | 6px | 5px |
| `sm` | 10px | 7px | 8px | 6px |
| `md` | 12px | 8px | 9px | 8px |
| `lg` | 14px | 10px | 10px | 9px |
| `xl` | 16px | 12px | 12px | 11px |

Surfaces are `Card`, `Modal`, `Popup` (the Menu dropdown too), `Accordion`, `Img` and the open `Select` list. A control's radius follows its height: a quarter of it on `Button`, `IconButton`, fields, `NavLink` and `MenuItem`.

Nested parts that VaneUI builds get a concentric radius:

- A `SegmentedControl` segment takes the control's radius less its padding.
- A menu item takes the dropdown's radius less the dropdown's padding and border.
- An `Img` that opens or closes a Card built from parts takes the Card's corners on that edge.

### Corner scale and squircle scale

Two variables change every corner at once: a corner scale that multiplies the radius of every component, and a squircle scale that sets how soft a squircle corner is. [CSS variables](/docs/customization/css-variables#corner-radius-for-the-whole-library) documents both, with examples. An open `Modal`, `Popup` or `Overlay` keeps both scales of the place it was opened from.

### How shape props and the scale interact

A shape prop picks the kind of corner, and the scale picks its amount. `<Card rounded>` at a scale of `0.5` has a circular corner of half the radius. `pill` and `sharp` ignore the scale.

`squircle` draws `corner-shape: squircle`. Browsers without it (Firefox, and Safari before 27.3) draw a squircle exactly like `rounded`.

### Change the shape

For one instance, use a shape prop:

```tsx
<Button pill>Follow</Button>
```

For one component everywhere, set its default. Components with sub-themes take the nested form:

```tsx
<ThemeProvider themeDefaults={{ button: { main: { pill: true } }, chip: { pill: true } }}>
  <App />
</ThemeProvider>
```

For the whole library, change the corner scale. See [CSS variables](/docs/customization/css-variables#corner-radius-for-the-whole-library), [Theme defaults](/docs/customization/theme-defaults) and [Customizing styles](/docs/customization/customizing-styles).

## Elevation

The code behind [Elevation](/docs/foundations/elevation): layers, surface and shadow tokens, the top layer and how to change them.

### Components in each layer

| Layer | Components | Props |
|-------|------------|-------|
| In the flow | `Card`, `Section`, `Row`, `Col`, `Table` | `border`, `noShadow` |
| Sticky | A `Row` or `Section` header | `sticky`, `scrollShadow` |
| Floating | `Popup`, Menu dropdown, `Tooltip`, open `Select` list | `shadow` (on by default), `shadowXs` to `shadowXl` |
| Modal | `Modal` over an `Overlay` scrim | `backdropBlur` on `Overlay` |

A `Tooltip` is filled with ink instead of a raised surface. The selected segment of an outline or filled `SegmentedControl` and the thumb of a filled `Switch` (the default) carry a small shadow of their own.

### Surface and scrim tokens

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
| `--shadow-ui-xs` to `--shadow-ui-xl` | 1 to 4px offset | deeper alphas | Controls such as `Button`, `Badge`, `Input` |
| `--shadow-layout-xs` to `--shadow-layout-xl` | 2 to 16px offset | deeper alphas | Surfaces such as `Card`, `Modal`, `Popup` |

The strength of a shadow follows the component's size, not its layer: `<Card lg shadow>` casts a deeper shadow than an `md` `Modal`. `shadowXs` to `shadowXl` fix the step at any size.

### Elevation tokens for your own elements

| Token | Same shadow as |
|-------|----------------|
| `--shadow-raised` | `<Card shadow>` |
| `--shadow-overlay` | `Popup` and the Menu dropdown |
| `--shadow-dialog` | `Modal` |

In a Tailwind v4 build they are utilities too (`shadow-raised`). No component reads them, so setting one restyles nothing of VaneUI's.

### Sticky header

```tsx
<Row sticky primary scrollShadow className="z-10">
  <Title>Projects</Title>
</Row>
```

`--sticky-top` clears a fixed bar above the header. `--scroll-shadow` sets the shadow that fades in over the first 32px of page scroll (the `md` layout shadow by default). It follows the page scroll, not the moment the header sticks, and needs CSS scroll timelines (Chrome 115, Safari 26, Firefox 159). Without them the header keeps its own shadow.

`sticky` does not stop the header from covering a focused control. Reserve its height on the scrolling element, and use `scroll-padding-bottom` for a bar stuck to the bottom:

```css
html { scroll-padding-top: 4rem; } /* the sticky header's height */
```

### Top layer and z-index

An open `Modal`, `Overlay` or `Popup` is shown in the browser's top layer as a manual popover. The one opened last is on top, and an ancestor with `overflow: hidden` or a `transform` does not clip it. An `absolute` `Overlay` rendered in place (`portal={false}`) stays in the page and keeps its `z-index`.

Browsers without the popover API (before Chrome 114, Firefox 125 and Safari 17) stack by `z-index`:

| Token | Default | Used by |
|-------|---------|---------|
| `--z-overlay` | `200` | `Overlay` |
| `--z-modal` | `200` | `Modal` |
| `--z-popup` | `300` | `Popup`, the Menu dropdown and `Tooltip` |

### Your own floating UI above a modal

An open modal makes the rest of the page inert and paints above everything outside the top layer. A child of `<body>` that must stay usable, such as a toast container, takes the `data-vane-overlay` attribute. An element inside your app registers with the ref from `useOverlayRegistration()`:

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

VaneUI lifts the element above the overlay while one is open and puts it back when the last one closes. An element with its own `popover` attribute is left alone.

### Change the elevation tokens

Put these after the VaneUI stylesheet. The dark scheme sets its own alphas and raised color, so change them under both dark selectors:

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

To turn a shadow on or off for a component everywhere, set `shadow` or `noShadow` through [theme defaults](/docs/customization/theme-defaults). A fixed step such as `shadowMd` gives a floating component the same shadow at every size. See also [Dark mode](/docs/customization/dark-mode#raised-surfaces-in-the-dark-scheme) and [CSS variables](/docs/customization/css-variables).

## Motion

How VaneUI components move, the tokens that time them and the code for your own animation. For how to use motion on a screen, see [Motion](/docs/foundations/motion).

### Tokens the components read

| Token | Value | Used by |
|-------|-------|---------|
| `--transition-duration` | `200ms` | Every `transition`, the `Overlay`, `Modal` and `Popup` enter and exit, the Accordion height and chevron, the `SegmentedControl` slide, and the `glide` slide (at twice this duration) |
| `--transition-timing` | `cubic-bezier(0.215, 0.61, 0.355, 1)` (ease-out) | The same places |

The library uses this one duration and curve for what opens and what closes. The `Spinner`, the skeleton pulse and an indeterminate `Progress` loop with their own timing.

### Tokens for your own animation

No component reads these.

| Token | Value | For |
|-------|-------|-----|
| `--transition-duration-fast` | `100ms` | A hover, a toggle or a tooltip |
| `--transition-duration-slow` | `300ms` | A panel or a sheet that crosses the screen |
| `--transition-timing-enter` | Same as `--transition-timing` | Something coming in |
| `--transition-timing-exit` | `cubic-bezier(0.4, 0, 1, 1)` (ease-in) | Something leaving |

Both stylesheets declare all of them on the root.

### What transitions by default

The `transition` prop eases colors, borders, shadows and transforms. The focus outline appears at once. `noTransition` turns it off.

`transition` is on by default for `Button`, `IconButton`, `Badge`, `Chip`, `Code`, `Kbd`, `Mark`, `Input`, `Textarea`, `Select`, `NavLink`, `MenuItem`, `SegmentedControlItem`, `Switch` (input and thumb), `Progress` (track and fill), `BreadcrumbItem` and the Accordion summary. `Icon` defaults to `noTransition`. `Card`, `Row` and `Col` have no transition by default.

```tsx
<Button noTransition>Instant</Button>
```

### What else moves

| Effect | Trigger | Motion | Without browser support |
|--------|---------|--------|-------------------------|
| Pressed `Button` or `IconButton` | Press | Moves 1px down. A button that opens a popup does not | Not applicable |
| `glide` on `Row` or `Col` | Pointer or keyboard focus on a `NavLink` | One pill slides to the link and rests on the current one. With no link to rest on, it stays put while it fades | Needs CSS anchor positioning. The links paint their own tints |
| `SegmentedControl` | Picking a segment | The selected surface slides over | Needs CSS anchor positioning. The segment paints its own surface |
| Accordion | Opening or closing an item | The height animates and the chevron turns | The height needs `::details-content` and `interpolate-size` (Chrome 131). Safari and Firefox open at once |
| `Modal`, `Popup` | Open and close | Fade and scale from 95% | Not applicable |
| `Overlay` | Open and close | Fade | Not applicable |
| `skeleton` | Loading | A 1.6s pulse | Not applicable |

### Scroll effects and browser support

These run on CSS scroll-driven animations with no script: Chrome 115, Safari 26 and Firefox 159.

| Prop | On | Effect | Without support | Under reduced motion |
|------|----|--------|-----------------|----------------------|
| `scrollHighlight` | `Mark` | The highlight sweeps in as the mark scrolls into view | Full highlight | Full highlight |
| `scrollProgress` | `Progress` | The bar fills with the page scroll and needs no `value` | The bar is hidden | Keeps working |
| `scrollShadow` | `Section`, `Container`, `Row`, `Col`, `Stack`, `Card` | A shadow fades in over the first 32px of page scroll | No scroll shadow | Keeps working |
| `scrollFade` | `Col`, `Stack`, `Row`, `Card`, `ModalBody`, `Popup` | The edges of a scroll box fade where more content is out of view | No fade | Keeps working |

The last three follow the scroll position and move only when the reader scrolls. A `scrollProgress` bar is `aria-hidden` with no role or value, so it is decoration only.

### Reduced motion for each effect

Under `prefers-reduced-motion: reduce` the library removes the motion. It does not swap in a fade.

| Effect | Result |
|--------|--------|
| `transition` on a component | Duration drops to `0.01ms`, so `transitionend` listeners still fire |
| `Modal`, `Popup` and `Overlay` enter and exit | Duration drops to `0.01ms`: they appear and disappear at once |
| `Spinner` | The ring stands still |
| `Progress indeterminate` | The bar stops |
| `skeleton` | A still placeholder |
| `glide` and `SegmentedControl` | The surface moves at once |
| Accordion | The item opens at once |

Scroll effects are in the table above.

### Timing and code for your own animation

| Change | Duration |
|--------|----------|
| A hover, a toggle, a tooltip | 100 to 150ms |
| A menu or a popup | About 200ms (`--transition-duration`) |
| A dialog or a sheet that crosses the screen | 250 to 300ms |

Ease out on enter and ease in on exit, and make the exit 50 to 100ms shorter. A CSS transition uses the timing of the state it goes to, so put the exit timing on the closed state and the entry timing on the open one:

```css
/* closed: what leaving uses */
.toast {
  opacity: 0;
  translate: 0 8px;
  transition: opacity var(--transition-duration-fast) var(--transition-timing-exit),
    translate var(--transition-duration-fast) var(--transition-timing-exit);
}

/* open: what entering uses */
.toast[data-open] {
  opacity: 1;
  translate: 0 0;
  transition-duration: var(--transition-duration);
  transition-timing-function: var(--transition-timing-enter);
}

/* reduced motion: fade only */
@media (prefers-reduced-motion: reduce) {
  .toast {
    translate: none;
    transition-property: opacity;
  }
}
```

The same applies to `::view-transition-*` animations. Animate `opacity`, `translate` and `scale` rather than `width`, `height`, `top` or `margin`.

For a loop, such as a loading cue, use `motion-safe:animate-pulse` in your own Tailwind build, or wrap the rule in `@media (prefers-reduced-motion: no-preference)`. The prebuilt `@vaneui/ui/css` stylesheet holds only the utilities VaneUI uses, so write the rule in your own CSS there.

### Changing the motion tokens

Set `--transition-duration` and `--transition-timing` on `:root`, outside any cascade layer and after the VaneUI stylesheet. Every transition, overlay and slide follows.

```css
:root {
  --transition-duration: 150ms;
}
```

- With `@vaneui/ui/vars`, a value in a cascade layer or a Tailwind `@theme` does not reach the components, because that stylesheet declares these two outside any layer.
- On a wrapper, a value changes only what is inside it. A portaled `Modal`, `Popup` or `Overlay` renders at the end of `<body>` and keeps the `:root` value.
- The four tokens for your own animation change nothing in the components. Your own value of one wins at the root.
- To turn transitions off for one component everywhere, set `noTransition` through [theme defaults](/docs/customization/theme-defaults).

See [CSS variables](/docs/customization/css-variables) for how to override tokens.
