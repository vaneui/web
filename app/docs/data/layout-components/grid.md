---
componentKey: grid3
importPath: 'import { Grid2, Grid3, Grid4, Grid5, Grid6 } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/grid/Grid3.tsx
since: 1.0.0
propsTables: Grid2 to Grid6=grid3
---

Use a Grid component when cards or tiles should line up in columns. Each one renders a `<div>` with CSS grid display, so the cells in a row all get the same width whatever their content. For flex items that keep their content width, use [Row](/docs/layout-components/row); for data compared across rows and columns, use [Table](/docs/layout-components/table).

## Basic usage

The Grid family renders equal-width column layouts: `Grid2` through `Grid6` for two to six columns. Children flow left to right and wrap to the next row. `md`, `gap`, `noPadding`, `outline`, and `sharp` are defaults, so none of them need to be specified.

```tsx demo
<Grid3>
  <Card>
    <Title>Invoices</Title>
    <Text>Send a bill and see when it is paid.</Text>
  </Card>
  <Card>
    <Title>Reports</Title>
    <Text>Compare this month with the last one.</Text>
  </Card>
  <Card>
    <Title>Team</Title>
    <Text>Invite people and choose what they can edit.</Text>
  </Card>
</Grid3>
```

## Grid, Row or Table: choosing a column layout

A Grid gives every cell the same width and every cell in a row the same height, so a set of cards, a feature list or a strip of figures lines up, and it drops columns by itself on smaller screens. Reach for another component when the job is different:

- Items that keep their own width on one line, such as a toolbar: [Row](/docs/layout-components/row).
- Values compared across rows and down columns, with headers: [Table](/docs/layout-components/table), which a screen reader can read cell by cell.
- A sidebar beside the content: a `Row` with a fixed-width `Col` and a `flex1` Col, since Grid columns are equal.
- One column of items: [Col](/docs/layout-components/col), or [List](/docs/typography-components/list) for bullets.

## Column counts

Pick the component for the number of columns you need, from `Grid2` to `Grid6`. They share the same API and differ only in the column count.

```tsx demo
<Col>
  <Text fontSemibold>Grid2</Text>
  <Grid2>
    <Card itemsCenter><Text>1</Text></Card>
    <Card itemsCenter><Text>2</Text></Card>
  </Grid2>
  <Text fontSemibold>Grid3</Text>
  <Grid3>
    <Card itemsCenter><Text>1</Text></Card>
    <Card itemsCenter><Text>2</Text></Card>
    <Card itemsCenter><Text>3</Text></Card>
  </Grid3>
  <Text fontSemibold>Grid4</Text>
  <Grid4>
    <Card itemsCenter><Text>1</Text></Card>
    <Card itemsCenter><Text>2</Text></Card>
    <Card itemsCenter><Text>3</Text></Card>
    <Card itemsCenter><Text>4</Text></Card>
  </Grid4>
  <Text fontSemibold>Grid6</Text>
  <Grid6>
    <Card itemsCenter><Text>1</Text></Card>
    <Card itemsCenter><Text>2</Text></Card>
    <Card itemsCenter><Text>3</Text></Card>
    <Card itemsCenter><Text>4</Text></Card>
    <Card itemsCenter><Text>5</Text></Card>
    <Card itemsCenter><Text>6</Text></Card>
  </Grid6>
</Col>
```

## Responsive columns

Each grid reduces its column count on smaller screens so cells never get too narrow. The breakpoints are tablet (below 1024px) and mobile (below 768px). Resize the window to see the reflow.

| Component | Desktop | Tablet | Mobile |
|-----------|---------|--------|--------|
| `Grid2`   | 2       | 2      | 1      |
| `Grid3`   | 3       | 2      | 1      |
| `Grid4`   | 4       | 2      | 2      |
| `Grid5`   | 5       | 3      | 2      |
| `Grid6`   | 6       | 4      | 2      |

Before `@vaneui/ui` 1.12.0 a `Grid4` showed three columns below 1024px, which left one cell alone on the second row of a four-card grid. To keep that layout, give it `className="max-tablet:grid-cols-3"`.

## Keep the columns on a phone with noCollapse

`noCollapse` keeps the grid's column count at every width. Use it for cells that stay readable when narrow: a strip of short figures, color swatches, a row of thumbnails or of small checkboxes.

```tsx demo
<Grid3 noCollapse divided tabularNums>
  <Col itemsCenter paddingY noGap>
    <Title>18</Title>
    <Text sm secondary>Reports</Text>
  </Col>
  <Col itemsCenter paddingY noGap>
    <Title>6</Title>
    <Text sm secondary>Charts</Text>
  </Col>
  <Col itemsCenter paddingY noGap>
    <Title>142</Title>
    <Text sm secondary>Alerts</Text>
  </Col>
</Grid3>
```

## Fit the columns to the grid's width with autoFit

`autoFit` lays the columns out by the grid's own width instead of the screen's. Each column is at least `--grid-min` wide (12rem by default), and the grid shows as many columns as fit, never more than its count. A grid narrower than `--grid-min` shows one column. Use it for a grid in a sidebar, a dialog or a card, where the screen width says little about the room the grid has, and set `--grid-min` on the grid or on a parent.

```tsx demo
<Grid4 autoFit style={{ '--grid-min': '10rem' } as React.CSSProperties}>
  <Card><Text>Signups</Text></Card>
  <Card><Text>Upgrades</Text></Card>
  <Card><Text>Cancellations</Text></Card>
  <Card><Text>Refunds</Text></Card>
</Grid4>
```

`noCollapse` and `autoFit` need `@vaneui/ui` 1.12.0 or later. With either prop the grid ignores the tablet and mobile column counts in the table above, and a `grid-cols-*` class with the same breakpoint still wins over both.

## Sizes

Sizes (`xs`, `sm`, `md`, `lg`, `xl`) scale the grid's `gap` and `border-radius`.

```tsx demo
<Col>
  <Text fontSemibold>xs</Text>
  <Grid3 xs>
    <Card xs><Text xs>Item 1</Text></Card>
    <Card xs><Text xs>Item 2</Text></Card>
    <Card xs><Text xs>Item 3</Text></Card>
  </Grid3>
  <Text fontSemibold>sm</Text>
  <Grid3 sm>
    <Card sm><Text sm>Item 1</Text></Card>
    <Card sm><Text sm>Item 2</Text></Card>
    <Card sm><Text sm>Item 3</Text></Card>
  </Grid3>
  <Text fontSemibold>md (default)</Text>
  <Grid3>
    <Card><Text>Item 1</Text></Card>
    <Card><Text>Item 2</Text></Card>
    <Card><Text>Item 3</Text></Card>
  </Grid3>
  <Text fontSemibold>lg</Text>
  <Grid3 lg>
    <Card lg><Text lg>Item 1</Text></Card>
    <Card lg><Text lg>Item 2</Text></Card>
    <Card lg><Text lg>Item 3</Text></Card>
  </Grid3>
  <Text fontSemibold>xl</Text>
  <Grid3 xl>
    <Card xl><Text xl>Item 1</Text></Card>
    <Card xl><Text xl>Item 2</Text></Card>
    <Card xl><Text xl>Item 3</Text></Card>
  </Grid3>
</Col>
```

## Appearances

Grid supports color appearances. Pair with `filled` or `border` to make the surface visible.

```tsx demo
<Col>
  <Grid3 filled primary>
    <Card><Text>Item 1</Text></Card>
    <Card><Text>Item 2</Text></Card>
    <Card><Text>Item 3</Text></Card>
  </Grid3>
  <Grid3 filled success>
    <Card><Text>Item 1</Text></Card>
    <Card><Text>Item 2</Text></Card>
    <Card><Text>Item 3</Text></Card>
  </Grid3>
</Col>
```

## Variants

`outline` is the default. Use `filled` for a solid background, or add `border` for a visible outline.

```tsx demo
<Col>
  <Grid3 filled primary>
    <Card><Text>Filled primary</Text></Card>
    <Card><Text>Item 2</Text></Card>
    <Card><Text>Item 3</Text></Card>
  </Grid3>
  <Grid3 border success>
    <Card><Text>Outline success</Text></Card>
    <Card><Text>Item 2</Text></Card>
    <Card><Text>Item 3</Text></Card>
  </Grid3>
</Col>
```

## Shapes

`sharp` is the default. Use `rounded` for soft corners or `pill` for fully rounded edges. Shape applies to the grid container itself, so pair with `filled` or `border` to see it.

```tsx demo
<Col>
  <Grid3 filled secondary sharp padding>
    <Card><Text>Sharp (default)</Text></Card>
    <Card><Text>Item 2</Text></Card>
    <Card><Text>Item 3</Text></Card>
  </Grid3>
  <Grid3 filled secondary rounded padding>
    <Card><Text>Rounded</Text></Card>
    <Card><Text>Item 2</Text></Card>
    <Card><Text>Item 3</Text></Card>
  </Grid3>
</Col>
```

## With gap

`gap` is on by default. Use `noGap` to remove spacing between cells.

```tsx demo
<Col>
  <Text fontSemibold>Default gap</Text>
  <Grid3>
    <Card><Text>Item 1</Text></Card>
    <Card><Text>Item 2</Text></Card>
    <Card><Text>Item 3</Text></Card>
  </Grid3>
  <Text fontSemibold>noGap</Text>
  <Grid3 noGap>
    <Card sharp><Text>Item 1</Text></Card>
    <Card sharp><Text>Item 2</Text></Card>
    <Card sharp><Text>Item 3</Text></Card>
  </Grid3>
</Col>
```

## Divided grid with 1px lines

`divided` replaces the gap with 1px lines in the divider color, between the cells and around the outside, for a feature list or a strip of stats that reads as one ruled block. Each cell draws its line as an outline, so give the cells their own padding: a `Stack` per cell works, since it pads by default and its corners are `sharp`. `divided` is on `Grid2` to `Grid6` from `@vaneui/ui` 1.4.5, and the column count still reduces on smaller screens.

```tsx demo
<Grid3 divided>
  <Stack sm>
    <Title sm>Boolean props</Title>
    <Text sm secondary>Size, appearance and shape as flags.</Text>
  </Stack>
  <Stack sm>
    <Title sm>Theme overrides</Title>
    <Text sm secondary>App-wide defaults through ThemeProvider.</Text>
  </Stack>
  <Stack sm>
    <Title sm>Dark mode</Title>
    <Text sm secondary>One data-theme attribute.</Text>
  </Stack>
  <Stack sm>
    <Title sm>Tailwind CSS v4</Title>
    <Text sm secondary>Utilities and CSS variables.</Text>
  </Stack>
  <Stack sm>
    <Title sm>Accessible</Title>
    <Text sm secondary>Roles, labels and focus states.</Text>
  </Stack>
  <Stack sm>
    <Title sm>TypeScript</Title>
    <Text sm secondary>Typed props on every component.</Text>
  </Stack>
</Grid3>
```

A divided grid owns its 1px gap, so `gap`, `noGap` and the size props no longer change the spacing between cells. The lines take the grid's divider color, which follows its appearance. `Row`, `Col` and `Stack` take `divided` from `@vaneui/ui` 1.9.0, as a line between the children only. From the same release the Grids also take `tabularNums` (equal-width digits, inherited by the cells) and `minW0` (a grid inside a flex row can shrink below its content).

## Grid do and don't

**Do:** pick the count for desktop and let the Grid drop columns on smaller screens, or use `autoFit` in a sidebar or a dialog.

**Don't:** put `noCollapse` on a grid of cards with text, because at 320px a three-column grid leaves each card under 100px wide.

**Do:** use `divided` and `tabularNums` for a strip of figures that reads as one block.

**Don't:** wrap each figure of the strip in its own Card, because the borders and padding add up and the strip stops reading as one group.

**Do:** write the cells in reading order.

**Don't:** move cells with a class such as `order-first` or `col-start-2`, because it moves a cell on screen only, while Tab and screen readers follow the markup.

## Grid keyboard and screen reader support

A Grid renders a `<div>` with no role and handles no keys. It is a layout grid, not the interactive ARIA `grid` widget: the arrow keys do not move between cells, and Tab moves through the links and controls inside the cells in markup order, which is the order the cells fill the rows.

What you add:

- A heading in each card cell, so screen reader users can move from cell to cell by heading.
- List semantics for a set of items the reader counts, such as products or plans: `as="ul"` and `role="list"` on the Grid and `as="li"` on each cell, so a screen reader announces how many there are. The `role` keeps the list in Safari, which drops it from a list without bullets.

See [Accessibility](/docs/foundations/accessibility) for what every screen needs.

## Customizing

Set app-wide Grid defaults with `ThemeProvider`'s `themeDefaults`. Each column count has its own key (`grid2` through `grid6`).

```tsx demo
<ThemeProvider themeDefaults={{
  grid3: { lg: true },
}}>
  <Grid3>
    <Card><Text>Item 1</Text></Card>
    <Card><Text>Item 2</Text></Card>
    <Card><Text>Item 3</Text></Card>
  </Grid3>
</ThemeProvider>
```

## Frequently asked questions

### How do I keep two columns on a phone?

Add `noCollapse`: `<Grid2 noCollapse>` keeps two columns at every width. For another count at one width, pass it as a class with that breakpoint: `<Grid3 className="max-tablet:grid-cols-1">` drops to one column below 1024px. A class with the same breakpoint replaces the grid's own, while a class without one, such as `grid-cols-2`, does not reach the smaller widths. A class that VaneUI does not use itself needs your own Tailwind build with the `@vaneui/ui/tokens` import, which defines `max-mobile` and `max-tablet`.

### How do I make one cell span two columns?

Give the cell `className="col-span-2"`. Below 768px a `Grid2` or `Grid3` has one column, and a cell that spans two adds a second column there, so add `max-mobile:col-span-1` to the same class list. `Grid4` to `Grid6` keep two columns on a phone, so a span of two fits them at every width. Both classes need your own Tailwind build.

### Why are all the cards in a grid row the same height?

Grid cells stretch to the height of the tallest cell in their row, which is what keeps a row of Cards even. To keep each cell at its own content height, add `itemsStart` to the grid, or `itemsCenter` to center the shorter cells. The row still takes the height of its tallest cell, so the space between rows does not change.
