The charts of [`@vaneui/charts`](https://www.npmjs.com/package/@vaneui/charts) draw their series in eight colors and use the status colors for good and bad. This page shows where those colors come from and how to pick them, in light mode and dark.

```bash
npm install @vaneui/charts
```

```tsx
import { BarChart } from '@vaneui/charts';
import '@vaneui/charts/css';
```

```tsx setup
const visits = [
  { month: "Jan", web: 42, store: 28, phone: 14 },
  { month: "Feb", web: 48, store: 31, phone: 12 },
  { month: "Mar", web: 45, store: 36, phone: 15 },
  { month: "Apr", web: 57, store: 34, phone: 11 },
];
```

```tsx demo
<Card>
  <Title as="div">Orders by channel</Title>
  <BarChart data={visits} x="month" aria-label="Orders by channel" />
</Card>
```

## Eight series colors in a fixed order

The chart palette is eight CSS variables, `--chart-1` to `--chart-8`, declared on every chart with a light and a dark value each. Their order was checked for color-blind separation in both modes, so neighbors in a chart stay apart. The status colors `success`, `danger`, `warning` and `info` have chart values of their own.

```reference
chart-palette
```

A chart takes these colors by itself. To change one series, give it a `color`: an appearance name like `"danger"`, the number of a palette color (1 to 8) or any CSS color, as in `{ key: "store", color: 3 }`.

## One series takes one color

A chart with a single series uses an appearance, `accent` by default. Set another on the chart, as in `<BarChart success>`, when the whole measure has a meaning. Two or more series take the palette.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <BarChart sm data={visits} x="month" series={["web"]} aria-label="Web orders in one color" />
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Draw one measure in one color.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <BarChart
        sm
        stacked
        noLegend
        data={[
          { month: "Jan", jan: 42, feb: null, mar: null, apr: null },
          { month: "Feb", jan: null, feb: 48, mar: null, apr: null },
          { month: "Mar", jan: null, feb: null, mar: 45, apr: null },
          { month: "Apr", jan: null, feb: null, mar: null, apr: 57 },
        ]}
        x="month"
        series={["jan", "feb", "mar", "apr"]}
        aria-label="Web orders with a color for each month"
      />
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Color each month differently, which suggests four different things.</Text>
    </Row>
  </Col>
</Grid2>
```

## Group the small categories as "Other"

Series and parts take the palette in order. After the eighth the colors repeat, and a reader struggles to match even eight to a legend. Keep the largest ones and add the rest up as "Other".

```tsx preview
<Grid2>
  <Col>
    <Card>
      <DonutChart
        sm
        data={[
          { label: "Europe", value: 41 },
          { label: "Americas", value: 27 },
          { label: "Asia", value: 18 },
          { label: "Other", value: 14 },
        ]}
        aria-label="Sales by region, four parts"
      />
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Show a few parts and one &quot;Other&quot;.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <DonutChart
        sm
        data={[
          { label: "France", value: 17 },
          { label: "Germany", value: 14 },
          { label: "Spain", value: 10 },
          { label: "Canada", value: 9 },
          { label: "Brazil", value: 9 },
          { label: "Mexico", value: 9 },
          { label: "Japan", value: 8 },
          { label: "India", value: 8 },
          { label: "Korea", value: 6 },
          { label: "Kenya", value: 4 },
          { label: "Egypt", value: 3 },
          { label: "Chile", value: 3 },
        ]}
        aria-label="Sales by country, twelve parts"
      />
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Draw twelve parts, so that colors repeat and slices get too thin to read.</Text>
    </Row>
  </Col>
</Grid2>
```

## Highlight the one value that matters

To point at one bar, pass its index to `highlight`. The others turn a muted shade of the same color that still stands out on the card. A new color would read as a new kind of thing. Bar, combo and sparkline charts take this prop.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <BarChart sm data={visits} x="month" series={["web"]} highlight={3} aria-label="Web orders with April highlighted" />
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Mute the other months.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <BarChart
        sm
        stacked
        noLegend
        data={[
          { month: "Jan", web: 42, april: null },
          { month: "Feb", web: 48, april: null },
          { month: "Mar", web: 45, april: null },
          { month: "Apr", web: null, april: 57 },
        ]}
        x="month"
        series={["web", { key: "april", color: "warning" }]}
        aria-label="Web orders with April in the warning color"
      />
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Paint April in a status color, which reads as a problem.</Text>
    </Row>
  </Col>
</Grid2>
```

## Steps of one color for parts of one measure

When the parts belong to one measure and have a natural order, `monochrome` draws them as steps of the chart's appearance, strongest first. Line, area, bar, combo, scatter, donut and segmented bar charts take it.

```tsx preview
<Card>
  <DonutChart
    monochrome
    data={[
      { label: "Every day", value: 46 },
      { label: "Every week", value: 31 },
      { label: "Every month", value: 15 },
      { label: "Less often", value: 8 },
    ]}
    aria-label="How often people sign in"
  />
</Card>
```

## Status colors carry a meaning

Use `success`, `warning` and `danger` only for a good, doubtful or bad state, and name the state in a label or a legend. The [Color](/docs/foundations/color) page has the same rule for badges.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <DonutChart
        sm
        data={[
          { label: "Paid", value: 62, color: "success" },
          { label: "Pending", value: 26, color: "warning" },
          { label: "Overdue", value: 12, color: "danger" },
        ]}
        aria-label="Invoices by state"
      />
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Give a state its color and its name.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <DonutChart
        sm
        data={[
          { label: "North", value: 62, color: "success" },
          { label: "East", value: 26, color: "warning" },
          { label: "South", value: 12, color: "danger" },
        ]}
        aria-label="Invoices by region in status colors"
      />
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Color regions this way, as if South were failing.</Text>
    </Row>
  </Col>
</Grid2>
```

## Several series belong on an outline surface

On a `filled` card or section, the series and status colors turn into shades that are hard to tell apart. Put a chart with several series on an outline surface.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <LineChart sm data={visits} x="month" aria-label="Orders by channel on an outline card" />
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Keep three lines on an outline card.</Text>
    </Row>
  </Col>
  <Col>
    <Card filled>
      <LineChart sm data={visits} x="month" aria-label="Orders by channel on a filled card" />
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Put them on a fill, where they look much alike.</Text>
    </Row>
  </Col>
</Grid2>
```

## Seed colors reach the charts

The first palette color follows the [`--seed-accent` seed color](/docs/customization/css-variables#seed-colors), so your brand color is the first series color. The status colors follow `--seed-success`, `--seed-danger`, `--seed-warning` and `--seed-info`. A seed too light or too dark for the card is drawn darker or lighter, keeping its hue. Some older browsers cannot do this ([Browser Support](/docs/reference/browser-support)).

```tsx preview
<Grid2>
  <Card style={{ '--seed-accent': '#7c3aed' } as React.CSSProperties}>
    <Title as="div">Violet seed</Title>
    <BarChart sm data={visits} x="month" series={["web"]} aria-label="Web orders with a violet seed" />
  </Card>
  <Card style={{ '--seed-accent': '#0f766e' } as React.CSSProperties}>
    <Title as="div">Teal seed</Title>
    <BarChart sm data={visits} x="month" series={["web"]} aria-label="Web orders with a teal seed" />
  </Card>
</Grid2>
```

## The same colors for your own elements

Charts draw their own legend. For your own elements outside a chart, such as a status dot, `@vaneui/ui` has copies of the palette, `--color-chart-1` to `--color-chart-8`.

```reference
color-chart
```

Read one as `var(--color-chart-2)`, or as the class `bg-chart-2` in your own Tailwind build. A chart reads its own `--chart-*` tokens, so setting a `--color-chart-*` token recolors no chart.

## Chart color tokens and code

The [role tokens section of Design Tokens](/docs/foundations/design-tokens#role-tokens-for-your-own-elements) covers the copies for your own elements, and [All Tokens](/docs/foundations/all-tokens) lists every value by name. To set your brand color, see [seed colors](/docs/customization/css-variables#seed-colors). For charts in complete cards, browse the [chart blocks](/blocks?category=charts).
