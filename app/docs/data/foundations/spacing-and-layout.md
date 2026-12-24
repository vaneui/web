The VaneUI spacing scale comes from one base unit and the size prop. `--spacing` is 0.25rem (4px), and each component sets its gap, padding, margin and radius as a factor of it that grows with `xs`, `sm`, `md`, `lg` and `xl`. Layout components already space their children, so a screen rarely needs a spacing class. This page lists the steps and the defaults that apply them, then gives the rules for grouping, stacking and adapting to narrow screens.

## Spacing scale: steps by size

Layout components (`Row`, `Col`, `Stack`, `Card`, `Grid2` to `Grid6`) space their children on larger steps than the gap inside a control, such as the space between a `Button`'s icon and its label.

| Size | Layout gap | `Stack` padding | `Card` padding | `Button` icon gap |
|------|-----------|-----------------|----------------|-------------|
| `xs` | 8px | 8px | 12px | 4px |
| `sm` | 12px | 12px | 16px | 6px |
| `md` | 16px | 16px | 24px | 6px |
| `lg` | 24px | 24px | 32px | 8px |
| `xl` | 32px | 32px | 40px | 8px |

The layout gaps, the `Stack` padding and the `Card` padding sit on 4px steps. A `Modal` and the parts of both pad on the `Card` curve, and from `@vaneui/ui` 1.16.0 an `Accordion` row takes the same inline padding. Not every value sits on a 4px step: a `Button` at `md` pads 14px at the sides, because a control's side padding follows its height. Treat the scale as these steps per size, not as a 4px grid you can count on everywhere.

Padded surfaces step down on smaller screens without a prop. At `md`, a `Card` pads 24px, then 20px below 1024px and 16px below 768px; a `Stack` pads 16px, 12px and 8px; a `Section` pads 48px, 24px and 16px. Inside a `Card` or `Modal`, the gap at `md` is tighter than on a page (8px in a `Row`, 12px in a `Col`), unless the row or column holds cards.

**Use size props, not pixel classes.** `gapXs` to `gapXl` fix a step at every width. `className="gap-4 p-4"` sets one number at every width (on a `Card`, `Stack` or `Section` it also replaces the tablet and mobile steps), and the spacing stops following the size prop.

**Do:** pick a step.

```tsx
<Row gapSm>
  <Badge>Draft</Badge>
  <Badge success>Live</Badge>
</Row>
```

**Don't:** hardcode a pixel gap and padding.

```tsx
<Row className="gap-4 p-4">
  <Badge>Draft</Badge>
  <Badge success>Live</Badge>
</Row>
```

## Defaults that already space

`Row`, `Col`, `Stack`, `Card` and the grids have a gap. `Row` and `Col` have no padding and no border, so they add nothing around their children. `Stack`, `Card` and `Section` pad. Writing `gap` on any of them, `padding` on `Stack`, `Card` or `Section`, or `column` on `Col`, `Stack` or `Card` repeats a default.

**Group with space, separate with lines, raise with surfaces.** A smaller gap says "these belong together", a `Divider` or `divided` says "this is the next item", and a `Card` says "this is a unit of its own".

## One inset per surface

**Use `Col` inside a `Card`, not `Stack`.** A `Card` already pads, and a `Stack` pads too, so the content sits twice as far from the edge as it should.

**Do:**

```tsx
<Card>
  <Col>
    <Title>Invoice 1042</Title>
    <Text secondary>Due on 14 January</Text>
  </Col>
</Card>
```

**Don't:**

```tsx
<Card>
  <Stack>
    <Title>Invoice 1042</Title>
    <Text secondary>Due on 14 January</Text>
  </Stack>
</Card>
```

The parts of a Card or Modal (`CardHeader`, `CardBody`, `CardFooter`, and the Modal versions) meet one inset apart: the body keeps its padding, the header drops its bottom padding and the footer its top padding. Add `borderB` to the header or `borderT` to the footer for a divider.

## Grouping without nesting cards

**Do not nest Cards only to group content; use space, `divided` or a `Divider`.** Each level adds a border, padding and a corner, and a page of surfaces inside surfaces reads as noise. A `divided` `Col` puts a 1px line between its children in place of the gap.

A Card inside an app frame Card (a `<Card as="main">` that holds the page's Cards), or a Card the reader picks from a list, is fine. Inside a Card, a `Row` or `Col` that holds Cards keeps the page gap, so the Cards in a frame sit as far apart as on a page.

**Do:**

```tsx
<Card>
  <Col divided>
    <Row paddingY justifyBetween><Text>Plan</Text><Text secondary>Team</Text></Row>
    <Row paddingY justifyBetween><Text>Seats</Text><Text secondary>12</Text></Row>
  </Col>
</Card>
```

**Don't:**

```tsx
<Card>
  <Card><Text>Plan: Team</Text></Card>
  <Card><Text>Seats: 12</Text></Card>
</Card>
```

## Breakpoint props and the widths they apply below

**Design layout components for desktop, then adapt downward with breakpoint props.** VaneUI is desktop-first: props apply below a width, and the boundary pixel belongs to the larger tier, so at exactly 768px the mobile props are off.

| Breakpoint | Applies below | Props |
|------------|---------------|-------|
| `mobile` | 768px | `mobileStack`, `mobileHide`, `mobileShow`, `mobileWFull` |
| `tablet` | 1024px | `tabletStack`, `tabletHide`, `tabletShow`, `tabletWFull` |
| `desktop` | 1280px | `laptopStack`, `laptopHide`, `laptopShow`, `laptopWFull` |

The `laptop*` props are named after the widest screen they reach, and the `desktop` breakpoint after the screens that start there. `*Stack` turns a `Row` into a column. `*Hide` hides below the width, `*Show` shows only below it, and `*WFull` makes a `Button` fill the line below it. In your own Tailwind build, import `@vaneui/ui/tokens` or these props emit no CSS. The [responsive sections guide](/docs/guides/responsive-sections) walks through a full page.

## Grids and long content

`Grid2` to `Grid6` drop columns by themselves: `Grid3` shows 3, then 2 below 1024px and 1 below 768px. `noCollapse` keeps the count at every width, which suits three short figures. `autoFit` fits as many columns as the grid's own width allows, each at least `--grid-min` (12rem), up to the count, so a grid in a sidebar adapts to the sidebar.

```tsx
<Grid3 autoFit>
  <Card><Title>Reports</Title><Text secondary>18</Text></Card>
  <Card><Title>Dashboards</Title><Text secondary>6</Text></Card>
  <Card><Title>Comments</Title><Text secondary>142</Text></Card>
</Grid3>
```

A flex item does not shrink below its content, so add `minW0` to the `Col` or `Card` that holds a long name, and `truncate` to the text. `Container` centers content at a maximum width (64rem at `md`) and has no padding of its own: put a `Section` around it for the page inset. That width suits a layout, not a paragraph: keep running text to about 45 to 75 characters a line (see [line length](/docs/foundations/typography#line-length-for-reading-text)).

## Target size and density

**Dense where people work, roomy where they read.** Controls default to `sm`, 32px tall, which suits a toolbar or a table. `md` is 36px and `lg` 40px. `xs` is 24px, the minimum target size in WCAG 2.2 (success criterion 2.5.8), so use it only for secondary actions with room around them. Marketing pages can step up to `md` or `lg` for the same controls, and a screen made mainly for touch can take `lg` or `xl`, closer to the 44 to 48px targets that phone platforms recommend.

| Control size | xs | sm (default) | md | lg | xl |
|--------------|----|--------------|----|----|----|
| `Button`, `Input`, `Select` height | 24px | 32px | 36px | 40px | 48px |

**Use one size per row of controls.** A `Button`, `Input`, `Textarea` and `Select` all default to `sm`, so they align with no size prop. Set the same size prop on all of them when you change one.

**Do:** the same size on the field and the button, with a visible label.

```tsx
<Row itemsEnd>
  <Field label="Email">
    <Input md type="email" placeholder="you@company.com" />
  </Field>
  <Button md filled>Subscribe</Button>
</Row>
```

**Don't:** mix sizes, which gives uneven heights and corners in one line.

```tsx
<Row itemsEnd>
  <Field label="Email">
    <Input xl type="email" placeholder="you@company.com" />
  </Field>
  <Button xs filled>Subscribe</Button>
</Row>
```

## Spacing a column of NavLinks

**Use `noGap` on a column of `NavLink`s.** Each link carries its own padding, so a gap would double the space between them:

```tsx
<Col noGap>
  <NavLink active><Home /> Dashboard</NavLink>
  <NavLink><Settings /> Settings</NavLink>
  <NavLink><User /> Profile</NavLink>
</Col>
```

## Changing the spacing scale

Set `--spacing` to scale every step at once (type scales too, because `--fs-base` is half of it). To change the default size of one component for the whole app, use `themeDefaults`. See [CSS variables](/docs/customization/css-variables), [Theme defaults](/docs/customization/theme-defaults) and [Customizing styles](/docs/customization/customizing-styles). Related guidance: [Typography](/docs/foundations/typography), [Shape](/docs/foundations/shape) and [Principles](/docs/foundations/principles).
