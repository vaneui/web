Some components have their own colors. A `Button` or a `Badge` looks the same wherever you put it on a page. Others borrow their colors from what they sit in: a `Text` inside a dark `Card` turns light without any props.

This page shows which is which, and how to change it. The colors travel through [CSS variables](/docs/customization/css-variables).

## How variants and appearances cascade through nesting

A component with an appearance, such as `primary` or `danger`, sets color variables for itself and everything inside it. A component without one reads the variables of its nearest ancestor. With no ancestor, it reads the page's colors.

```text
:root                           → --text-color: dark, --bg-color: white
  <Card filled primary>         → --text-color: white, --bg-color: dark  (sets its own)
    <Button>                    → --text-color: dark, --bg-color: white  (sets its own)
    <Text>                      → white text from the Card               (borrows)
    <Mark>                      → --bg-color: amber, --text-color: dark  (sets its own)
```

## Which components set vs. inherit

### Components that paint their own colors

`Button`, `IconButton`, `Card`, `Badge`, `Chip`, `Code`, `Kbd`, `Mark`, `Avatar`, `Input` and the other fields, and `SegmentedControl` come with their own colors. To change them, set an appearance or a variant on the component: `<Button danger filled>`.

A filled component, such as `<Card filled>`, `<Section filled>` or `<Alert filled>`, changes one thing. Parts with a background of their own keep their colors. Text and `ghost` buttons take the fill's text color, so they stay readable.

| Inside a filled `Card` | What happens | Examples |
|------------------------|--------------|----------|
| Keeps its own colors | It paints its own background | Outline and filled `Button`, `Badge`, `Chip`, `Code`, `Kbd`, `Mark`, `Avatar`, fields, `SegmentedControl`, `Accordion`, checked toggles, `filled` `Text` and titles |
| Takes the fill's text color | It has no background, so your appearance does not show | `Text`, titles, `Link`, `Label`, `Breadcrumb`, `Spinner`, unfilled `Table`, `ghost` buttons |
| Starts over | It is a new surface | An outline `Card` or `Alert` and everything in it |

So `<Button ghost danger>` looks like `<Button ghost>` on a filled card. For a red message there, use a `Badge danger` or an outline `Button`.

### Components that inherit

These set no colors by default:

- `Text`, `Title`, `SectionTitle`, `PageTitle`, `Blockquote`, `Label`, `List`, `Divider` and `Spinner` default to the `inheritAppearance` prop. They use the colors of the nearest ancestor that has some.
- `Icon` has no appearance by default, so it uses the text color around it.
- `ListItem` has none either and uses the colors of its `List`.

## Explicit props win off a fill

On the page, or on a card that is not `filled` (such as the light blue `<Card info>`), an appearance you set on a component always shows:

```tsx demo
<Card info>
  {/* Inherits from Card: the info text color on its tint */}
  <Text>I'm cyan, like the Card</Text>

  {/* Explicit appearance: own CSS rule fires, ignoring this tinted Card */}
  <Text warning>I'm amber</Text>
  <Text success>I'm green</Text>
</Card>
```

Pick a color that is readable on the surface behind it. On a filled card, `<Text warning>` takes the card's text color instead. For a colored message there, use a `Badge` or an outline `Button`.

## Nested layouts

A component takes its colors from the **nearest** ancestor that sets them, not the outermost one:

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

`themeDefaults` on a `ThemeProvider` sets a [default appearance](/docs/customization/theme-defaults) for everything below it. A component with a default appearance has its own colors, so it stops borrowing:

```tsx
{/* All Badges in this subtree default to danger */}
<ThemeProvider themeDefaults={{ badge: { danger: true } }}>
  <Card filled primary>
    {/* This Badge renders red (danger), unaffected by the Card */}
    <Badge>Alert</Badge>
  </Card>
</ThemeProvider>
```

## Which components write data attributes

A component with its own colors writes two attributes on its element, `data-appearance` and `data-variant`. The stylesheet reads them. A component that borrows writes neither.

| You write | Appearance in use | Attributes | Colors |
|-----------|-------------------|------------|--------|
| `<Button>` | `primary` | Yes | Its own |
| `<Button filled>` | `primary`, filled | Yes | Its own |
| `<Badge>` | `secondary` | Yes | Its own |
| `<Text>` | `inheritAppearance` | No | Borrowed |
| `<Icon>` | None | No | Borrowed |

## Granular inheritance props

`inheritAppearance` borrows the text color, background and border, but not the size. Four props let you choose each one:

| Prop | What it takes from the parent | Opposite |
|------|-------------------------------|----------|
| `inheritSize` | Font size and line height | `noInheritSize` |
| `inheritColor` | Text color | `noInheritColor` |
| `inheritBg` | Background color | `noInheritBg` |
| `inheritBorder` | Border color | `noInheritBorder` |

### How `inheritAppearance` expands

```text
<Text inheritAppearance>
  ↓ expands to:
  inheritColor + inheritBg + inheritBorder
  (not inheritSize, so <Text sm> stays small)
```

Add `inheritSize` when the text should also match the size around it:

```tsx demo
<Card filled primary>
  {/* Inherits color (white) but uses own md size */}
  <Text inheritAppearance>Inherited color, own size</Text>

  {/* Explicit inheritSize: also inherits font-size from parent */}
  <Text inheritAppearance inheritSize>Inherited color AND size</Text>
</Card>
```

### Link, Mark: exact size inheritance via `inheritSize`

[Link](/docs/typography-components/link) and `Mark` have `inheritSize` on by default, so they match the text around them. Both keep their own colors: a link stays blue and a mark stays amber.

```tsx demo
<Title lg>
  Check the <Link href="/docs">documentation</Link> for details
</Title>
```

### Code and Kbd scale with the surrounding text

[Code](/docs/basic-components/code) and `Kbd` also follow the text around them, but stay a little smaller. Their padding, corners and gap scale with them.

```tsx demo
<Title lg>
  Run <Code>npm install</Code> to add the package
</Title>
```

The size prop sets how large `Code` is compared with the surrounding text:

| `xs` | `sm` | `md` (default) | `lg` | `xl` |
|------|------|----------------|------|------|
| 62.5% | 75% | 87.5% | 100% | 112.5% |

### Opting out (Link, Mark)

Use `noInheritSize` to stop a `Link` or `Mark` from matching its parent:

```tsx demo
<Title lg>
  Heading with <Link noInheritSize href="/docs">fixed-size link</Link>
</Title>
```

The `Link` stays at its `md` size inside the large `Title`. A `Mark` has no size of its own, so with `noInheritSize` it takes the nearest size set around it. For `Code` and `Kbd`, change the size prop instead.

### Responsive overrides `inheritSize`

`Title`, `SectionTitle` and `PageTitle` change size with the screen width. That wins over `inheritSize`.

## Lists and nested fills on a filled surface

Most screens never need these rules.

- A `filled` `Label`, `List`, `MenuLabel`, `Spinner` or table `Caption` paints no background, so it takes the fill's text color too.
- A `filled` `ListItem` with an appearance of its own paints that fill and keeps those colors. So does a `List` with `transparent={false}`, filled or outline.
- A filled `NavLink` or `MenuItem` keeps its colors while it is current, selected or open. At rest it takes the fill's colors, as outline ones do.
- Fills placed directly inside each other work at any depth. With an outline `Card` between each pair, the third fill no longer passes its text color on, and text there can be hard to read. Avoid nesting that deep, or give the text an appearance that is readable there.
