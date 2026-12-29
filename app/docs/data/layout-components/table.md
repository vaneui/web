---
componentKey: table
importPath: 'import { Table, Thead, Tbody, Tfoot, Tr, Th, Td, Caption } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/table/Table.tsx
since: 1.0.0
propsTables: Table=table.main, Thead=table.thead, Tbody=table.tbody, Tfoot=table.tfoot, Tr=table.tr, Th=table.th, Td=table.td, Caption=table.caption
---

Use Table for data that readers compare across rows and down columns, such as a price list, a schedule or an order summary. To place cards or tiles in columns, use [Grid](/docs/layout-components/grid); for a single run of items, one per line, use [List](/docs/typography-components/list).

## Basic usage

Compose a table from `Table`, `Thead`, `Tbody`, `Tr`, `Th`, and `Td`. Header cells (`Th`) render medium weight with muted text, and every cell gets a bottom row rule. `Table` defaults to `sm`, `primary`, `outline`, `wFull`, `noBorder`, and `fontSans`. Add `scope="col"` to header cells so assistive technology associates each column with its data. The `Col` around the table lets it scroll in its own box on a narrow screen (see [Wide tables on small screens](#wide-tables-on-small-screens)).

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

A Table is made of a caption, a head row of header cells, body rows of data cells and an optional foot.

```anatomy
table
```

## Table, Grid or a divided Col: when data needs columns

A Table is for data the reader compares across rows and down columns, under headers that name each column. A screen reader reads it as a table, with the header of each cell. Reach for another component when the job is different:

- Cards or tiles laid out in columns: [Grid](/docs/layout-components/grid).
- Label and value pairs for one object, such as a plan summary: a `Col` with `divided` and a `Row` per pair ([Col](/docs/layout-components/col#lines-between-children-with-divided)), which reads more directly than a two-column table.
- One run of items, one per line: [List](/docs/typography-components/list).
- The layout of a page or a form: never a Table, because a screen reader announces rows and columns that mean nothing.

## Sizes

The size prop scales both text and cell padding, and it cascades from the table to every cell. Set it once on `Table` to size the whole table: `xs`, `sm` (default), `md`, `lg`, `xl`. The default has 14px text, body rows about 37px tall under a 40px header row and 12px cell sides.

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

## Appearances and variants

An appearance on `Table` cascades to its rows and cells. `outline` (the default) colors the borders. `filled` fills the surface and draws the row lines in a translucent divider color that reads on any fill. A cell with its own appearance, such as `<Td danger>`, keeps it. This needs `@vaneui/ui` 1.6.0 or later: before that, an appearance or variant on the Table did not reach the cells. The row lines of a filled Table need 1.6.2. An appearance without a variant on a `Tr`, `Thead`, `Tbody` or `Tfoot`, such as `<Tr danger>`, and a filled cell, such as `<Td success filled>`, need 1.7.2.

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
      <Tr><Td>row lines</Td><Td textRight>translucent on the fill</Td></Tr>
    </Tbody>
  </Table>
</Col>
```

## Striped and hoverable rows

`striped` tints every other body row, which helps the eye follow a wide row across the table. `hoverable` tints the row under the pointer. The stripe is a mix of the row's own text color, so it reads on any appearance, in both color schemes. From `@vaneui/ui` 1.16.0, a hovered row takes the hover step from the surface under it, the same step a `Button` takes, and a row has no pressed step. A row or cell with its own fill keeps it. On a fill (a filled Table, or a Table in any filled component such as a filled Card, Section, Row or Col), a striped row takes the fill's hover color and a hovered stripe its pressed step. A hovered row there takes the fill's hover step from 1.16.0, and its pressed step before. These props need `@vaneui/ui` 1.8.0 or later, and the colors on a fill 1.8.4.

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

## Per-cell and per-row size

A size on a `Th`, `Td`, or `Tr` overrides the table for that cell or row. Here an `xs` table keeps one `xl` cell and one `lg` row. An explicit `md` cell also holds `md` against a differently sized table.

```tsx demo
<Table xs>
  <Thead><Tr><Th scope="col">Metric</Th><Th scope="col" xl textRight>xl cell</Th></Tr></Thead>
  <Tbody>
    <Tr><Td>tiny row</Td><Td xl textRight>large</Td></Tr>
    <Tr lg><Td>lg row</Td><Td textRight>lg row</Td></Tr>
  </Tbody>
</Table>
```

## Column alignment

Set `textStart` (default from `@vaneui/ui` 1.14.0, the left in left-to-right pages), `textCenter`, or `textRight` per cell. Right-align numeric columns and give the Table `tabularNums`, so the digits line up by place value.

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

A `Text` inside a right-aligned cell is its own fit-width box, so give it `wFull textRight` to line up with the column.

```tsx demo
<Table tabularNums>
  <Tbody>
    <Tr><Td>Trail Runner 2</Td><Td textRight><Text wFull textRight>$89.00</Text></Td></Tr>
    <Tr><Td>Merino socks (3 pairs)</Td><Td textRight><Text wFull textRight>$48.00</Text></Td></Tr>
  </Tbody>
</Table>
```

Text in a cell wraps between words, never inside one, so a name or a price stays whole in a narrow column.

## Vertical alignment of cells

Cells sit at the top of their row (`alignTop`, the default). A row with an avatar and two lines of text in one cell leaves the short cells hanging at the top, so set `alignMiddle` once on the `Table` and every cell follows. `alignBottom` and `alignBaseline` work the same way. `Thead`, `Tbody`, `Tfoot`, `Tr`, `Th` and `Td` take the props too, and the nearest part or cell with its own value wins. A table nested in a cell starts at the top again. Needs `@vaneui/ui` 1.9.0 or later.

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
              <Text>Maya Okafor</Text>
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
              <Text>Tomas Lindqvist</Text>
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

A single cell can override the table: `<Td alignBottom>` sits at the bottom edge of its row while the other cells stay centered.

## Equal-width digits with tabularNums

`tabularNums` gives every digit the same width, so amounts in a column line up digit by digit. Set it once on the `Table` or on a `Th` or `Td`; the setting is inherited, so it also reaches text inside the cells. `proportionalNums` undoes it under an ancestor that set it. Needs `@vaneui/ui` 1.9.0 or later.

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

## Footer row

Add a `Tfoot` for totals or summary rows. Header cells (`Th`) carry the medium-weight treatment, so they read well for a total.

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

`Caption` renders a `<caption>` element that titles the table for screen readers. Its text follows the table size and accepts its own size to override. The caption sits outside the table's box, so on a filled Table it takes the text color of what the table sits on, such as the page or a Card, whatever the caption's own variant and appearance. A `filled` Caption paints no fill. In an outline or ghost Table it takes its appearance's text color (`secondary` by default), or the fill's text color on a filled surface.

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

## Outer border

`Table` has no border by default. Add `border` for an appearance-colored outer border. The table uses collapsed borders, so the corners stay square and there is no shape prop.

```tsx demo
<Table border>
  <Thead><Tr><Th scope="col">Name</Th><Th scope="col">Role</Th></Tr></Thead>
  <Tbody>
    <Tr><Td>Ada</Td><Td>Engineer</Td></Tr>
    <Tr><Td>Grace</Td><Td>Architect</Td></Tr>
  </Tbody>
</Table>
```

## Components in cells

Cells accept any VaneUI component. Drop a `Badge` into a status column.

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

## Font family

Cells render in the sans font (`fontSans`, the default), whatever font the page around them uses. Pass `fontMono` for machine output such as ids and hashes, or `fontSerif` / `fontHeading`.

```tsx demo
<Table fontMono tabularNums>
  <Thead><Tr><Th scope="col">Commit</Th><Th scope="col">Message</Th></Tr></Thead>
  <Tbody>
    <Tr><Td>6aba224</Td><Td>fix: make components consistent</Td></Tr>
    <Tr><Td>899e2fd</Td><Td>chore: release 1.4.3</Td></Tr>
  </Tbody>
</Table>
```

## Wide tables on small screens

A table never shrinks below its content. Wrap a wide one in `<Col overflowXAuto relative>` so it scrolls inside its own box instead of widening the page; `relative` keeps positioned children (a visually hidden header label, for example) inside the scroll box.

```tsx demo
<Col overflowXAuto relative>
  <Table tabularNums>
    <Thead><Tr><Th scope="col">Service</Th><Th scope="col">Region</Th><Th scope="col">Owner</Th><Th scope="col" textRight>p95 latency</Th></Tr></Thead>
    <Tbody><Tr><Td>api-gateway</Td><Td>europe-west</Td><Td>platform-team</Td><Td textRight>42ms</Td></Tr></Tbody>
  </Table>
</Col>
```

## Table do and don't

**Do:** give the Table `tabularNums`, and `textRight` to number columns and their headers.

**Don't:** leave amounts in proportional digits or aligned to the left, because the place values stop lining up and the column is hard to scan ([Principles](/docs/foundations/principles#numbers-line-up)).

**Do:** name the table with a `Caption` or a heading right above it.

**Don't:** leave a table unnamed, because a screen reader user who moves from table to table hears only its size.

**Do:** use `Th` with `scope="col"` for column headers and `scope="row"` for a row header, such as a total.

**Don't:** style a `Td` bold to look like a header, because a screen reader does not read it with the cells it labels.

**Do:** put a word in a status column ("Healthy", "Down"), with the color in support.

**Don't:** show a status by a colored dot alone, because readers who do not see the color get nothing ([Color](/docs/foundations/color#status-needs-a-word-or-an-icon)).

## Table keyboard and screen reader support

Table renders the native elements: `<table>`, `<caption>`, `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th>` and `<td>`. Screen readers offer their table commands on it: they announce how many rows and columns it has and read the header with each cell as the reader moves. Table takes no focus and handles no keys: Tab moves through the links and controls in the cells, row by row. It is not an interactive data grid, so the arrow keys do not move from cell to cell.

What you add:

- `scope` on every `Th`. Th sets none: `scope="col"` for column headers, `scope="row"` for row headers.
- A `Caption`, or `aria-labelledby` pointing at the heading above the table.
- A scroll box that a keyboard can scroll: when a wide table in `<Col overflowXAuto relative>` holds no link or control, give the Col `tabIndex={0}`, `role="region"` and an `aria-label`.
- For sorting and row links, the patterns in the [questions below](#can-a-table-sort-or-paginate-its-rows).

See [Accessibility](/docs/foundations/accessibility) for what every screen needs.

## Customizing

Set table defaults with `ThemeProvider`'s `themeDefaults`. The `table` node has a slot for each part: `main`, `thead`, `tbody`, `tfoot`, `tr`, `th`, `td`, and `caption`.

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

No: Table renders the markup and leaves the data to you. To sort, keep the rows in state, put a `<Button type="button" ghost>` in each sortable `Th`, and set `aria-sort="ascending"` or `"descending"` on the `Th` of the sorted column so screen readers announce the order. Render the pagination controls, such as a `Row` of Buttons, below the Table.

### How do I make a whole table row a link?

A `<tr>` cannot be a link, so put a `Link` in the cell that names the row, usually the first one. That gives keyboard and screen reader users one focusable link per row. An `onClick` on the `Tr` adds a larger mouse target but no keyboard access, so keep the Link when you add one.

### How do I highlight one row?

Give the `Tr` an appearance and a variant, such as `<Tr filled info>` or `<Tr danger outline>`. The cells of the row have no appearance of their own, so they follow the row as they follow the Table: `filled` paints the row background and switches its text and row rule to the fill. A cell with its own appearance, such as `<Td danger>`, keeps it.
