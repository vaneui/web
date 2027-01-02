---
componentKey: grid3
importPath: 'import { Grid2, Grid3, Grid4, Grid5, Grid6 } from "@vaneui/ui"'
since: 1.0.0
propsTables: Grid2 to Grid6=grid3
---

A Grid places its children in columns of equal width. Use it when cards or tiles should line up. `Grid2` to `Grid6` give two to six columns. For items that keep their own width, use [Row](/docs/layout-components/row). For data compared across rows and columns, use [Table](/docs/layout-components/table).

## Basic usage

Children fill a row from the start and then continue on the next one, with a gap between cells. The grid itself has no padding or border.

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

The cells in a row also get the same height, so a set of cards or a strip of figures lines up. A Grid shows fewer columns on smaller screens by itself. Use another component when the job is different:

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

Each grid reduces its column count on smaller screens so cells never get too narrow. The breakpoints are tablet (below 1024px) and mobile (below 768px). Make the window narrower to see the columns change.

| Component | Desktop | Tablet | Mobile |
|-----------|---------|--------|--------|
| `Grid2`   | 2       | 2      | 1      |
| `Grid3`   | 3       | 2      | 1      |
| `Grid4`   | 4       | 2      | 2      |
| `Grid5`   | 5       | 3      | 2      |
| `Grid6`   | 6       | 4      | 2      |

## Columns for a tablet or a phone

`tabletCols1` to `tabletCols4` set the count below 1024px, and `mobileCols1` to `mobileCols3` set it below 768px. Use them when the usual count does not suit the content. A `Grid4` shows two columns on a phone, and with `mobileCols1` each of these cards gets the full width.

```tsx demo
<Grid4 mobileCols1>
  <Card sm>
    <Text label>Revenue</Text>
    <Text metric>$48,210</Text>
    <Text caption>Up 12% on last month</Text>
  </Card>
  <Card sm>
    <Text label>New customers</Text>
    <Text metric>312</Text>
    <Text caption>28 more than last month</Text>
  </Card>
  <Card sm>
    <Text label>Open invoices</Text>
    <Text metric>17</Text>
    <Text caption>3 are overdue</Text>
  </Card>
  <Card sm>
    <Text label>Refunds</Text>
    <Text metric>4</Text>
    <Text caption>Same as last month</Text>
  </Card>
</Grid4>
```

A phone shows no more columns than a tablet, unless a `mobileCols*` prop says so. So `<Grid3 tabletCols1>` has one column on both, and needs no `mobileCols1`. When the grid's own count for a phone is lower, the phone keeps it: `<Grid4 tabletCols3>` shows three columns on a tablet and two on a phone.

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

With either prop the grid ignores the tablet and mobile column counts in the table above. A `tabletCols*` or `mobileCols*` prop still wins on its screens: `<Grid4 noCollapse mobileCols2>` keeps four columns on a tablet and shows two on a phone.

## Sizes

The size (`xs` to `xl`, `md` by default) sets the gap and the corner rounding.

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

An appearance gives the grid a pale background, and with `filled` a strong one. With `border`, the border takes the appearance color.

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

`outline` is the default. Add an appearance and `filled` for a solid background, or `border` for a visible outline.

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

`sharp` is the default. Use `rounded` for soft corners or `pill` for fully rounded edges. Shape applies to the grid container itself, so it shows only with a background or a `border`.

```tsx demo
<Col>
  <Grid3 filled secondary padding>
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

## Gap between cells

The size sets the gap: `<Grid3 lg>`. To change only the gap, use `gapXs` to `gapXl`, or `noGap` for none.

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

`divided` puts a thin line between the cells and around the grid, in place of the gap. The cells then need padding of their own, so use a `Stack` for each cell. It suits a feature list or a strip of figures that reads as one block. The grid still drops columns on smaller screens.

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

With `divided`, the gap props and the size change nothing between the cells. The lines follow the color of the grid. `Row`, `Col` and `Stack` take `divided` too, with lines between the children only. The Grids also take `tabularNums` (equal-width digits in every cell) and `minW0` (a grid in a flex row can shrink below its content).

## Grid do and don't

**Do:** pick the count for desktop and let the Grid drop columns on smaller screens. Add `mobileCols1` when two columns are too narrow for the text on a phone, and use `autoFit` in a sidebar or a dialog.

**Don't:** put `noCollapse` on a grid of cards with text, because on a small phone three columns are too narrow to read.

**Do:** use `divided` and `tabularNums` for a strip of figures that reads as one block.

**Don't:** wrap each figure of the strip in its own Card, because the borders and padding add up and the strip stops reading as one group.

**Do:** write the cells in reading order.

**Don't:** move cells with a class such as `order-first` or `col-start-2`, because it moves a cell on screen only, while Tab and screen readers follow the markup.

## Grid keyboard and screen reader support

A Grid renders a `<div>` with no role and handles no keys. It is a layout grid, not the interactive ARIA `grid` widget: the arrow keys do not move between cells, and Tab moves through the links and controls inside the cells in markup order, which is the order the cells fill the rows.

What you add:

- A heading in each card cell, so screen reader users can move from cell to cell by heading.
- List semantics for a set of items the reader counts, such as products or plans: `as="ul"` and `role="list"` on the Grid and `as="li"` on each cell, so a screen reader announces how many there are. The `role` keeps the list in Safari, which drops it from a list without bullets.

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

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

Add `noCollapse`: `<Grid2 noCollapse>` keeps two columns at every width. To change only the phone, use a `mobileCols*` prop: `<Grid3 mobileCols2>` shows two columns below 768px and keeps its own counts on wider screens. The `tabletCols*` props set the count for a tablet, and a phone keeps the grid's own count when that is lower. See [Columns for a tablet or a phone](#columns-for-a-tablet-or-a-phone).

### How do I make one cell span two columns?

Give the cell `className="col-span-2"`. Below 768px a `Grid2` or `Grid3` has one column, and a cell that spans two adds a second column there, so add `max-mobile:col-span-1` to the same class list. `Grid4` to `Grid6` keep two columns on a phone, so a span of two fits them at every width. Both classes need your own Tailwind build.

### Why are all the cards in a grid row the same height?

Grid cells stretch to the height of the tallest cell in their row, which is what keeps a row of Cards even. To keep each cell at its own content height, add `itemsStart` to the grid, or `itemsCenter` to center the shorter cells. The row still takes the height of its tallest cell, so the space between rows does not change.
