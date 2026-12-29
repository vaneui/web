VaneUI has two color behaviors. Components with their own appearance (Button, Card, Badge, and most others) emit `data-appearance`/`data-variant` and paint their own colors, except that on a filled surface whatever paints no surface of its own takes the fill's text color. Inherit-mode components (most typography components, plus Icon) emit nothing and read their colors from the nearest ancestor through native [CSS custom-property cascade](/docs/customization/css-variables). This page explains the split, how the cascade works, and how to control it.

## How variants and appearances cascade through nesting

VaneUI's color system has three layers:

1. **`:root` fallbacks**: set `--text-color`, `--bg-color`, `--border-color` etc. to the primary outline palette (dark text, white background, light border). Inherit-mode components fall back to these when no ancestor sets colors.
2. **Direct CSS rules**: when a component emits `data-appearance` (and `data-variant`), a CSS rule fires and sets those variables on the element and its subtree. Every component with a concrete appearance emits these.
3. **CSS cascade**: inherit-mode components set no variables of their own, so they read them from the nearest ancestor that did.

```text
:root                           → --text-color: dark, --bg-color: white
  <Card filled primary>         → --text-color: white, --bg-color: dark  (emits attrs, own rule fires)
    <Button>                    → --text-color: dark, --bg-color: white  (emits its own primary-outline attrs)
    <Text>                      → inherits white text from Card          (inherit mode, no attrs)
    <Mark>                      → --text-color: amber (warning)          (emits its own warning attrs)
```

## Which components set vs. inherit

### Components that paint their own colors

Every component with a concrete appearance default emits `data-appearance` and `data-variant`, so its own CSS rule fires. Where it paints a surface of its own, it keeps its colors on a page, a tinted Card and a filled one alike:

**Button, IconButton, Card, Badge, Chip, Code, Kbd, Mark, Avatar, Input and the other fields, SegmentedControl** in their outline and filled variants, and the box or track of a checked Checkbox, Radio or Switch.

A default `<Button>` inside a `<Card filled primary>` renders in its own primary-outline palette (dark text on white), not the Card's white-on-dark. A `<Mark>` inside a `<Card filled danger>` stays warning amber, and a `<Badge>` keeps its secondary colors. An outline or filled Button, IconButton, Badge, Chip, Code, Kbd, Mark, Avatar, field or SegmentedControl, a filled NavLink or MenuItem while it is current, selected or open, and the box of a checked toggle keep their colors this way. Set an explicit appearance to change them.

From `@vaneui/ui` 1.14.0, a component that paints no surface of its own takes the fill's text color inside a filled component (a filled Card, Section, Alert, Row, Col or any other), whatever its appearance. An explicit `filled` Text, Title, SectionTitle, PageTitle or Blockquote is an exception, and so is a `filled` ListItem with an appearance of its own: each paints its appearance's fill and keeps those colors. A `filled` Label, List, MenuLabel, Caption or Spinner paints no fill, so it takes the fill's text color like an outline one. A List with `transparent={false}` is another exception: it paints its own background (the fill when `filled`, the tint when `outline`) and keeps the colors that go with it. The rule covers the typography, Link, Label, List, ListItem, Blockquote, Breadcrumb, MenuLabel, a Table that is not filled and its Caption, Spinner, any `ghost` component but a toggle (from `@vaneui/ui` 1.15.1 a ghost field's placeholder follows the fill too and matches the placeholder of a filled field with the fill's appearance), and an outline NavLink or MenuItem. So `<Button ghost danger>` looks like `<Button ghost>` on a fill. An outline Card or Alert inside the fill starts over with its own colors, and a fill inside it hands its text color on again. That holds two levels deep: a third fill below two outline surfaces (fill, outline Card, fill, outline Card, fill) does not hand its color on.

### Components that inherit

Two kinds of components emit no `data-appearance`, so they read colors from the nearest ancestor that set them:

- **Inherit mode**: `Text`, `Title`, `SectionTitle`, `PageTitle`, `Blockquote`, `Label`, `List`, `Divider`, and `Spinner` default to `inheritAppearance`. This is how a `<Text>` inside a `<Card filled primary>` gets white text with no props.
- **Icon**: has no appearance default at all, so it inherits `currentColor` from its surroundings. `ListItem` also has no appearance default and inherits its parent List's colors.

## Explicit props win off a fill

When you explicitly set an appearance or variant on a component, VaneUI emits data attributes and the component's own CSS rule fires, overriding any inherited values. That holds on the page and on a tinted surface such as the info Card below; on a filled surface, a component that paints no surface of its own takes the fill's text color instead:

```tsx demo
<Card info>
  {/* Inherits from Card: the info text color on its tint */}
  <Text>I'm blue, like the Card</Text>

  {/* Explicit appearance: own CSS rule fires, ignoring this tinted Card */}
  <Text warning>I'm amber</Text>
  <Text success>I'm green</Text>
</Card>
```

Off a fill, an explicit appearance opts out of inheritance, so pick one that reads on the surface you are on. The status text colors suit the page and tinted surfaces such as the info Card above. From `@vaneui/ui` 1.14.0, on a `filled primary` Card, `<Text warning>`, `<Text success>` and `<Text primary outline>` all take the Card's text color, so they stay readable but no longer show their appearance. For a colored message on a fill, use a component with a surface of its own, such as a Badge or an outline Button. A third fill below two outline surfaces (fill, outline Card, fill, outline Card, fill) does not hand its text color on, so what sits in it keeps its own appearance and can fall below 4.5:1: do not nest fills more than two deep inside outline surfaces, or give what sits in the innermost fill an appearance that reads on it. Fills nested directly in each other hand their text color on at any depth.

## Nested layouts

When multiple layout components are nested, each child inherits from its **nearest ancestor** that sets variables, not from the outermost ancestor:

```tsx demo
<Card filled primary>
  {/* Card sets: --text-color = white, --bg-color = dark */}

  <Stack outline primary>
    {/* Stack sets its own: --text-color = dark, --bg-color = white */}
    {/* (explicit outline primary → own CSS rule fires) */}

    <Text>I'm dark (inherits from Stack, not Card)</Text>
  </Stack>

  <Stack filled danger>
    {/* Stack sets its own: --text-color = white, --bg-color = red */}

    <Text>I'm white on red (inherits from danger Stack)</Text>
  </Stack>
</Card>
```

## Default appearances from ThemeProvider

`ThemeProvider.themeDefaults` sets a component's [default appearance](/docs/customization/theme-defaults) for a subtree. A concrete appearance emits data attributes and pins the color; giving an inherit-mode component a concrete appearance makes it stop inheriting:

```tsx
{/* All Badges in this subtree default to danger */}
<ThemeProvider themeDefaults={{ badge: { danger: true } }}>
  <Card filled primary>
    {/* This Badge renders red (danger), unaffected by the Card */}
    <Badge>Alert</Badge>
  </Card>
</ThemeProvider>
```

## The emission rule

One rule decides whether a component sets the data attributes:

> **Emit `data-appearance` and `data-variant` for any concrete (non-`inheritAppearance`) appearance.** They are suppressed only in inherit mode (`inheritAppearance`, which activates `inheritColor`) or when a component has no appearance at all (Icon, ListItem).

This means:
- `<Button>` → primary → attrs emitted → own primary-outline colors
- `<Button filled>` → primary + filled → attrs emitted → own rule
- `<Badge>` → secondary → attrs emitted → own colors
- `<Text>` → inheritAppearance → no attrs → inherits from the nearest ancestor
- `<Icon>` → no appearance → no attrs → inherits `currentColor`

## Granular inheritance props

By default, the `inheritAppearance` appearance keyword inherits color, background, and border (but not size) from the nearest ancestor. But sometimes you need selective inheritance: a `Link` inside a `Title` should inherit font-size (so the link matches the heading size) but keep its own link-blue color.

VaneUI provides four independent boolean toggle props for this:

| Prop | What it inherits | Negative toggle |
|------|-----------------|-----------------|
| `inheritSize` | Font-size and line-height from parent | `noInheritSize` |
| `inheritColor` | Text color via CSS variable cascade | `noInheritColor` |
| `inheritBg` | Background color via CSS variable cascade | `noInheritBg` |
| `inheritBorder` | Border color via CSS variable cascade | `noInheritBorder` |

### How `inheritAppearance` expands

When a component has `inheritAppearance` appearance (the default for Text, Title, SectionTitle, PageTitle, Blockquote, Label, List, Divider, and Spinner), VaneUI expands it into color, background, and border inheritance, but **not size**:

```text
<Text inheritAppearance>
  ↓ expands to:
  inheritColor + inheritBg + inheritBorder
  (NOT inheritSize: size uses own --fs variable so <Text sm> works as expected)
```

Size inheritance is separate. Only Link and Mark have `inheritSize: true` in their defaults (Code and Kbd achieve the same effect via em-relative geometry, described below). You can also set it explicitly:

```tsx demo
<Card filled primary>
  {/* Inherits color (white) but uses own md size */}
  <Text inheritAppearance>Inherited color, own size</Text>

  {/* Explicit inheritSize: also inherits font-size from parent */}
  <Text inheritAppearance inheritSize>Inherited color AND size</Text>
</Card>
```

### Link, Mark: exact size inheritance via `inheritSize`

[Link](/docs/typography-components/link) and Mark are not `inheritAppearance`-default components (Link sets no appearance and renders its own link-blue, Mark defaults to `warning`), so the `inheritAppearance` expansion does NOT fire. Instead, they have `inheritSize: true` set explicitly in their defaults. They render at the *exact* font-size of the nearest typography ancestor.

```tsx demo
<Title lg>
  Check the <Link href="/docs">documentation</Link> for details
</Title>
```

- **Link** renders at the Title's `lg` font-size (inherited 1:1) but stays **link-blue** (its own link color)
- **Mark** renders at parent size with its own warning highlight color

### Code, Kbd: em-relative geometry

[Code](/docs/basic-components/code) and Kbd use a different mechanism: their `.vane-code` / `.vane-kbd` rules override `--spacing` locally (`0.25em` on Code, `2/7em` on Kbd, which makes a `md` key 6/7 of the text around it), so the entire geometry pipeline (font-size, padding, border-radius, gap) resolves in em, proportional to the parent's font-size.

```tsx demo
<Title lg>
  Run <Code>npm install</Code> to add the package
</Title>
```

- **Code** renders at 87.5% of Title's `lg` font-size (Code's default `md` ratio = 0.875×)
- The size prop adjusts the ratio: `xs` = 0.625, `sm` = 0.75, `md` = 0.875 (default), `lg` = 1 (matches parent), `xl` = 1.125

So inline Code feels right-sized in every context: in 14px or 16px body text, in an 18px or 20px heading, and in a 48px or 60px hero title.

### Opting out (Link, Mark)

Use `noInheritSize` to stop a `Link` or `Mark` from taking the parent's size:

```tsx demo
<Title lg>
  Heading with <Link noInheritSize href="/docs">fixed-size link</Link>
</Title>
```

The `Link` renders at its default `md` size while the `Title` is `lg`. A `Mark` behaves differently because it sets no size of its own: with `noInheritSize` it takes the nearest size around it, which is 16px where none is set and 18px inside `<Text lg>`. For Code/Kbd, the size prop already controls the ratio: pass any of `xs` / `sm` / `md` / `lg` / `xl` to adjust.

### Responsive overrides `inheritSize`

Title, PageTitle, and SectionTitle have `responsiveSizing: true` in their defaults. Responsive sizing takes priority over `inheritSize`: a responsive heading always uses its viewport-scaled size, even if `inheritSize` is set.
