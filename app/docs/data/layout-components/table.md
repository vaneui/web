---
componentKey: table
importPath: 'import { Table, Thead, Tbody, Tfoot, Tr, Th, Td, Caption } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/table/Table.tsx
since: 1.0.0
propsTables: Table=table.main, Thead=table.thead, Tbody=table.tbody, Tfoot=table.tfoot, Tr=table.tr, Th=table.th, Td=table.td, Caption=table.caption
---

Use Table for data that readers compare across rows and down columns, such as a price list, a schedule or an order summary. To place cards or tiles in columns, use [Grid](/docs/layout-components/grid). For a single run of items, one per line, use [List](/docs/typography-components/list).

## Basic usage

Build a table from `Table`, `Thead`, `Tbody`, `Tr`, `Th` and `Td`. Header cells (`Th`) are medium weight, and every cell has a line under it. Add `scope="col"` to each header cell, so screen readers can tie each column to its header. The `Col` around the table lets a [wide table scroll](#wide-tables-on-small-screens) on a phone.

```tsx demo
<Col overflowXAuto relative>
  <Table tabularNums>
    <Thead>
      <Tr>
        <Th scope="col">Service</Th>
        <Th scope="col">Region</Th>
        <Th scope="col" textRight>Latency</Th>
      </Tr>
    </Thead>
    <Tbody>
      <Tr>
        <Td>api-gateway</Td>
        <Td>europe-west</Td>
        <Td textRight>42ms</Td>
      </Tr>
      <Tr>
        <Td>auth</Td>
        <Td>us-east</Td>
        <Td textRight>88ms</Td>
      </Tr>
    </Tbody>
  </Table>
</Col>
```

## Anatomy

A Table has a caption, a head row of header cells, body rows of data cells and an optional foot.

```anatomy
table
```

## Table, Grid or a divided Col: when data needs columns

Use a Table when each column has a header that names it. A screen reader then reads each cell together with its header. Use another component when the job is different:

- Cards or tiles in columns: [Grid](/docs/layout-components/grid).
- Labels and values for one object, such as a plan summary: a `Col` with `divided` and a `Row` per pair ([Col](/docs/layout-components/col#lines-between-children-with-divided)).
- One run of items, one per line: [List](/docs/typography-components/list).
- The layout of a page or a form: never a Table, because a screen reader announces rows and columns that mean nothing.

## Column alignment

Right-align number columns: put `textRight` on their header and data cells, and give the Table `tabularNums`, so the digits line up. Other cells align to the start of the line by default (`textStart`), and `textCenter` centers one.

```tsx demo
<Table tabularNums>
  <Thead>
    <Tr>
      <Th scope="col">Plan</Th>
      <Th scope="col" textCenter>Seats</Th>
      <Th scope="col" textRight>Price</Th>
    </Tr>
  </Thead>
  <Tbody>
    <Tr><Td>Starter</Td><Td textCenter>3</Td><Td textRight>$0</Td></Tr>
    <Tr><Td>Team</Td><Td textCenter>25</Td><Td textRight>$99</Td></Tr>
    <Tr><Td>Business</Td><Td textCenter>100</Td><Td textRight>$499</Td></Tr>
  </Tbody>
</Table>
```

A `Text` is only as wide as its words. In a right-aligned cell, give it `wFull textRight`. Give it the table's size too (`sm` here), or it shows larger than the cells beside it.

```tsx demo
<Table tabularNums>
  <Tbody>
    <Tr><Td>Trail Runner 2</Td><Td textRight><Text sm wFull textRight>$89.00</Text></Td></Tr>
    <Tr><Td>Merino socks (3 pairs)</Td><Td textRight><Text sm wFull textRight>$48.00</Text></Td></Tr>
  </Tbody>
</Table>
```

## Equal-width digits with tabularNums

`tabularNums` gives every digit the same width, so amounts in a column line up. Set it once on the `Table`, or on one `Th` or `Td`. It also applies to text inside the cells. `proportionalNums` turns it off again for one part.

```tsx demo
<Table tabularNums>
  <Thead>
    <Tr><Th scope="col">Invoice</Th><Th scope="col" textRight>Amount</Th></Tr>
  </Thead>
  <Tbody>
    <Tr><Td>INV-2041</Td><Td textRight>$12,480.00</Td></Tr>
    <Tr><Td>INV-2042</Td><Td textRight>$1,111.10</Td></Tr>
    <Tr><Td>INV-2043</Td><Td textRight>$980.75</Td></Tr>
  </Tbody>
</Table>
```

## Wide tables on small screens

Text in a cell wraps between words, never inside one, so a name or a price stays whole on a phone. A table therefore never shrinks below its content. Wrap a wide one in `<Col overflowXAuto relative>`, so it scrolls in its own box and the page stays still. `relative` keeps positioned content, such as a hidden header label, inside that box.

```tsx demo
<Col overflowXAuto relative>
  <Table tabularNums>
    <Thead><Tr><Th scope="col">Service</Th><Th scope="col">Region</Th><Th scope="col">Owner</Th><Th scope="col" textRight>p95 latency</Th></Tr></Thead>
    <Tbody><Tr><Td>api-gateway</Td><Td>europe-west</Td><Td>platform-team</Td><Td textRight>42ms</Td></Tr></Tbody>
  </Table>
</Col>
```

## Vertical alignment of cells

Cells sit at the top of their row by default (`alignTop`). When one cell holds an avatar and two lines of text, set `alignMiddle` on the `Table` to center all the others. `alignBottom` and `alignBaseline` work the same way. You can also set these props on a part or a single cell, and the closest one wins. A table inside a cell starts at the top again.

```tsx demo
<Col overflowXAuto relative>
  <Table alignMiddle tabularNums>
    <Thead>
      <Tr><Th scope="col">Customer</Th><Th scope="col">Plan</Th><Th scope="col" textRight>Seats</Th></Tr>
    </Thead>
    <Tbody>
      <Tr>
        <Td>
          <Row>
            <Avatar name="Maya Okafor" alt="" />
            <Col noGap>
              <Text sm>Maya Okafor</Text>
              <Text sm secondary>maya.okafor@example.com</Text>
            </Col>
          </Row>
        </Td>
        <Td>Business</Td>
        <Td textRight>25</Td>
      </Tr>
      <Tr>
        <Td>
          <Row>
            <Avatar name="Tomas Lindqvist" alt="" />
            <Col noGap>
              <Text sm>Tomas Lindqvist</Text>
              <Text sm secondary>tomas@example.com</Text>
            </Col>
          </Row>
        </Td>
        <Td>Starter</Td>
        <Td textRight>3</Td>
      </Tr>
    </Tbody>
  </Table>
</Col>
```

For example, `<Td alignBottom>` sits at the bottom of its row while the other cells stay centered.

## Footer row

Add a `Tfoot` for totals or summary rows. Use `Th` cells there to give a total more weight.

```tsx demo
<Table tabularNums>
  <Thead>
    <Tr><Th scope="col">Item</Th><Th scope="col" textRight>Amount</Th></Tr>
  </Thead>
  <Tbody>
    <Tr><Td>Compute</Td><Td textRight>$120</Td></Tr>
    <Tr><Td>Storage</Td><Td textRight>$30</Td></Tr>
  </Tbody>
  <Tfoot>
    <Tr><Th scope="row">Total</Th><Th textRight>$150</Th></Tr>
  </Tfoot>
</Table>
```

## Caption

`Caption` gives the table a title that everyone sees and screen readers announce. It follows the size of the table, and you can give it a size of its own.

```tsx demo
<Table tabularNums>
  <Caption>Monthly active users by region</Caption>
  <Thead>
    <Tr><Th scope="col">Region</Th><Th scope="col" textRight>Users</Th></Tr>
  </Thead>
  <Tbody>
    <Tr><Td>Europe</Td><Td textRight>18,400</Td></Tr>
    <Tr><Td>North America</Td><Td textRight>22,100</Td></Tr>
  </Tbody>
</Table>
```

## Components in cells

A cell can hold any component, such as a `Badge` in a status column.

```tsx demo
<Col overflowXAuto relative>
  <Table>
    <Thead>
      <Tr><Th scope="col">Service</Th><Th scope="col">Region</Th><Th scope="col">Status</Th></Tr>
    </Thead>
    <Tbody>
      <Tr>
        <Td>api-gateway</Td>
        <Td>europe-west</Td>
        <Td><Badge success filled>Healthy</Badge></Td>
      </Tr>
      <Tr>
        <Td>worker</Td>
        <Td>us-east</Td>
        <Td><Badge warning filled>Degraded</Badge></Td>
      </Tr>
      <Tr>
        <Td>scheduler</Td>
        <Td>us-east</Td>
        <Td><Badge danger filled>Down</Badge></Td>
      </Tr>
    </Tbody>
  </Table>
</Col>
```

## Sizes

Set the size once on `Table`: it changes the text and the padding of every cell. The sizes are `xs`, `sm` (default), `md`, `lg` and `xl`.

```tsx demo
<Stack>
  <Table xs>
    <Thead><Tr><Th scope="col">Size</Th><Th scope="col" textRight>Value</Th></Tr></Thead>
    <Tbody><Tr><Td>xs table</Td><Td textRight>tightest</Td></Tr></Tbody>
  </Table>
  <Table>
    <Thead><Tr><Th scope="col">Size</Th><Th scope="col" textRight>Value</Th></Tr></Thead>
    <Tbody><Tr><Td>sm table</Td><Td textRight>default</Td></Tr></Tbody>
  </Table>
  <Table md>
    <Thead><Tr><Th scope="col">Size</Th><Th scope="col" textRight>Value</Th></Tr></Thead>
    <Tbody><Tr><Td>md table</Td><Td textRight>roomy</Td></Tr></Tbody>
  </Table>
  <Table lg>
    <Thead><Tr><Th scope="col">Size</Th><Th scope="col" textRight>Value</Th></Tr></Thead>
    <Tbody><Tr><Td>lg table</Td><Td textRight>spacious</Td></Tr></Tbody>
  </Table>
  <Table xl>
    <Thead><Tr><Th scope="col">Size</Th><Th scope="col" textRight>Value</Th></Tr></Thead>
    <Tbody><Tr><Td>xl table</Td><Td textRight>widest</Td></Tr></Tbody>
  </Table>
</Stack>
```

## Per-cell and per-row size

A size on a `Th`, `Td` or `Tr` overrides the table size for that cell or row. Here an `xs` table has one `xl` cell and one `lg` row.

```tsx demo
<Table xs>
  <Thead><Tr><Th scope="col">Metric</Th><Th scope="col" xl textRight>xl cell</Th></Tr></Thead>
  <Tbody>
    <Tr><Td>tiny row</Td><Td xl textRight>large</Td></Tr>
    <Tr lg><Td>lg row</Td><Td textRight>lg row</Td></Tr>
  </Tbody>
</Table>
```

## Font family

Cells use the sans font (`fontSans`), whatever font the page around them uses. Use `fontMono` for ids, hashes and other machine output, or `fontSerif` or `fontHeading`.

```tsx demo
<Table fontMono tabularNums>
  <Thead><Tr><Th scope="col">Commit</Th><Th scope="col">Message</Th></Tr></Thead>
  <Tbody>
    <Tr><Td>6aba224</Td><Td>fix: make components consistent</Td></Tr>
    <Tr><Td>899e2fd</Td><Td>chore: release 1.4.3</Td></Tr>
  </Tbody>
</Table>
```

## Outer border

A `Table` has no outer border by default. Add `border` to draw one in the table's color. The corners are always square, so Table has no shape props.

```tsx demo
<Table border>
  <Thead><Tr><Th scope="col">Name</Th><Th scope="col">Role</Th></Tr></Thead>
  <Tbody>
    <Tr><Td>Ada</Td><Td>Engineer</Td></Tr>
    <Tr><Td>Grace</Td><Td>Architect</Td></Tr>
  </Tbody>
</Table>
```

## Striped and hoverable rows

`striped` gives every second row a light background, so the eye can follow a wide row. `hoverable` highlights the row under the pointer. Both work on any color and in dark mode. A row or cell with its own fill keeps it.

```tsx demo
<Table striped hoverable tabularNums>
  <Thead><Tr><Th scope="col">Region</Th><Th scope="col" textRight>Latency</Th></Tr></Thead>
  <Tbody>
    <Tr><Td>Europe</Td><Td textRight>24ms</Td></Tr>
    <Tr><Td>North America</Td><Td textRight>61ms</Td></Tr>
    <Tr><Td>Asia Pacific</Td><Td textRight>142ms</Td></Tr>
    <Tr><Td>South America</Td><Td textRight>118ms</Td></Tr>
  </Tbody>
</Table>
```

## Appearances and variants

Set the color once on the `Table`: it reaches every row and cell. `outline` (the default) colors the lines, and `filled` colors the whole table. A cell with its own color, such as `<Td danger>`, keeps it.

```tsx demo
<Col>
  <Table success>
    <Thead><Tr><Th scope="col">Check</Th><Th scope="col" textRight>Result</Th></Tr></Thead>
    <Tbody><Tr><Td>outline success</Td><Td textRight>borders take the color</Td></Tr></Tbody>
  </Table>
  <Table filled secondary>
    <Thead><Tr><Th scope="col">Check</Th><Th scope="col" textRight>Result</Th></Tr></Thead>
    <Tbody>
      <Tr><Td>filled secondary</Td><Td textRight>surface takes the color</Td></Tr>
      <Tr><Td>row lines</Td><Td textRight>visible on the fill</Td></Tr>
    </Tbody>
  </Table>
</Col>
```

## Table do and don't

**Do:** give the Table `tabularNums`, and `textRight` to number columns and their headers.

**Don't:** align amounts to the left or leave their digits uneven, because the column is then hard to scan ([Principles](/docs/foundations/principles#numbers-line-up)).

**Do:** name the table with a `Caption` or a heading right above it.

**Don't:** leave a table unnamed, because a screen reader user who moves between tables hears only its size.

**Do:** use `Th` with `scope="col"` for column headers and `scope="row"` for a row header, such as a total.

**Don't:** make a `Td` bold to look like a header, because a screen reader does not read it with the cells it labels.

**Do:** put a word in a status column ("Healthy", "Down"), with the color in support.

**Don't:** show a status by a colored dot alone, because readers who do not see the color get nothing ([Color](/docs/foundations/color#status-needs-a-word-or-an-icon)).

## Table keyboard and screen reader support

Table renders the native table elements, from `<table>` to `<td>`. Screen readers announce the number of rows and columns and read the header with each cell. Table takes no focus and handles no keys: Tab moves through the links and controls in the cells, row by row. The arrow keys do not move from cell to cell.

What you add:

- `scope` on every `Th`, since none is set for you: `scope="col"` for column headers, `scope="row"` for row headers.
- A `Caption`, or `aria-labelledby` pointing at the heading above the table.
- Keyboard scrolling: if a scrolling wide table holds no link or button, give its `Col` `tabIndex={0}`, `role="region"` and an `aria-label`.
- Sorting and row links, as in the [questions below](#can-a-table-sort-or-paginate-its-rows).

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

Set table defaults with `ThemeProvider`'s `themeDefaults`. The `table` key has one entry for each part: `main`, `thead`, `tbody`, `tfoot`, `tr`, `th`, `td` and `caption`.

```tsx demo
<ThemeProvider themeDefaults={{
  table: { main: { xs: true } },
}}>
  <Table>
    <Thead><Tr><Th scope="col">Compact by default</Th></Tr></Thead>
    <Tbody><Tr><Td>Set the size once on the provider</Td></Tr></Tbody>
  </Table>
</ThemeProvider>
```

## Frequently asked questions

### Can a Table sort or paginate its rows?

No: you sort and page the data yourself. To sort, keep the rows in state and put a `<Button type="button" ghost>` in each sortable `Th`. Set `aria-sort="ascending"` or `"descending"` on the sorted `Th`, so screen readers announce the order. Place pagination buttons in a `Row` below the Table.

### How do I make a whole table row a link?

A `<tr>` cannot be a link. Put a `Link` in the cell that names the row, usually the first one. You can add an `onClick` on the `Tr` for a larger mouse target, but keep the Link for keyboard and screen reader users.

### How do I highlight one row?

Give the `Tr` an appearance and a variant, such as `<Tr filled info>` or `<Tr danger outline>`. Its cells follow the row, and with `filled` the row gets a colored background. A cell with its own appearance keeps it.
