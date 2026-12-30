---
componentKey: stack
importPath: 'import { Stack } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/stack/Stack.tsx
since: 1.0.0
---

Stack holds a group of items and keeps them clear of its own edges: unlike [Col](/docs/layout-components/col), it comes with `padding` and `flexWrap`. It has no border and square corners, so when the group needs a visible border and rounded corners, use [Card](/docs/layout-components/card), which has both by default. For a single line of items that should not wrap, use [Row](/docs/layout-components/row).

## Basic usage

`Stack` defaults to `column`, `flex`, `gap`, `padding`, `flexWrap`, `md`, `noBorder`, `noInsetRing`, `outline`, and `sharp`: you don't need to pass any of these. Pass `href` to render `Stack` as `<a>` instead of `<div>`. A focus-visible outline auto-enables when `href` is set.

```tsx demo
<Stack role="group" aria-labelledby="filters-title">
  <Title id="filters-title">Filters</Title>
  <Label row>
    <Checkbox defaultChecked />
    In stock
  </Label>
  <Label row>
    <Checkbox />
    On sale
  </Label>
  <Button filled>Show 24 products</Button>
</Stack>
```

## Stack, Card or Col: choosing a padded group

Stack is a padded group with no border or background of its own: the outer column of a form, a sidebar or a panel that sits on the page. Reach for another component when the job is different:

- A group inside a surface that already pads, such as a Card or a Section: [Col](/docs/layout-components/col), so the insets do not add up.
- A group that reads as one object, with a border and rounded corners: [Card](/docs/layout-components/card).
- One line of items that should not wrap: [Row](/docs/layout-components/row).
- Tiles of equal width: [Grid](/docs/layout-components/grid).

## Stack vs Col

`Stack` and `Col` are both vertical flex columns. The difference is opinion:

- **`Stack`** = `padding: true` + `flexWrap: true`: a padded, wrap-friendly container.
- **`Col`** = `noPadding`: a bare structural column you compose inside other surfaces.

Use `Stack` when the column owns its own breathing room. Use `Col` when an outer `Card` / `Section` / `Container` already supplies the padding.

```tsx demo
<Row itemsStart>
  <Col flex1>
    <Text fontSemibold>Stack (padded by default)</Text>
    <Stack border>
      <Card xs>Item 1</Card>
      <Card xs>Item 2</Card>
    </Stack>
  </Col>
  <Col flex1>
    <Text fontSemibold>Col (no padding)</Text>
    <Col border>
      <Card xs>Item 1</Card>
      <Card xs>Item 2</Card>
    </Col>
  </Col>
</Row>
```

## Direction

Use `row` for horizontal layout. Default is `column` (vertical).

```tsx demo
<Row itemsStart>
  <Col flex1>
    <Text fontSemibold>column (default)</Text>
    <Stack border>
      <Card xs>Item 1</Card>
      <Card xs>Item 2</Card>
    </Stack>
  </Col>
  <Col flex1>
    <Text fontSemibold>row</Text>
    <Stack row border>
      <Card xs>Item 1</Card>
      <Card xs>Item 2</Card>
    </Stack>
  </Col>
</Row>
```

## Spacing

Use size props (`xs`, `sm`, `md`, `lg`, `xl`) to scale gap and padding together, or `noGap` to remove the gap.

```tsx demo
<Row sm itemsStart flexWrap>
  <Stack xs border>
    <Text fontSemibold>xs</Text>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
  </Stack>
  <Stack sm border>
    <Text fontSemibold>sm</Text>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
  </Stack>
  <Stack border>
    <Text fontSemibold>md (default)</Text>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
  </Stack>
  <Stack lg border>
    <Text fontSemibold>lg</Text>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
  </Stack>
  <Stack xl border>
    <Text fontSemibold>xl</Text>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
  </Stack>
</Row>
```

## Padding sizes

`padding` is on by default. The padding value scales with the size prop. Use `noPadding` to remove it entirely.

```tsx demo
<Row itemsStart flexWrap>
  <Stack xs filled secondary flex1 className="min-w-36">
    <Text fontSemibold>xs padding</Text>
    <Card xs>Item</Card>
  </Stack>
  <Stack sm filled secondary flex1 className="min-w-36">
    <Text fontSemibold>sm padding</Text>
    <Card xs>Item</Card>
  </Stack>
  <Stack filled secondary flex1 className="min-w-36">
    <Text fontSemibold>md padding (default)</Text>
    <Card xs>Item</Card>
  </Stack>
  <Stack lg filled secondary flex1 className="min-w-36">
    <Text fontSemibold>lg padding</Text>
    <Card xs>Item</Card>
  </Stack>
  <Stack xl filled secondary flex1 className="min-w-36">
    <Text fontSemibold>xl padding</Text>
    <Card xs>Item</Card>
  </Stack>
  <Stack noPadding filled secondary flex1 className="min-w-36">
    <Text fontSemibold>noPadding</Text>
    <Card xs>Item</Card>
  </Stack>
</Row>
```

## Items (cross axis)

Stack has no `items` default, so children stretch to fill the width. Override with `itemsStart`, `itemsCenter`, `itemsEnd`, `itemsBaseline`, or `itemsStretch`.

```tsx demo
<Row itemsStart flexWrap>
  <Stack flex1 border className="min-w-32">
    <Text fontSemibold>default (stretch)</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Stack>
  <Stack itemsStart flex1 border className="min-w-32">
    <Text fontSemibold>itemsStart</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Stack>
  <Stack itemsCenter flex1 border className="min-w-32">
    <Text fontSemibold>itemsCenter</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Stack>
  <Stack itemsEnd flex1 border className="min-w-32">
    <Text fontSemibold>itemsEnd</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Stack>
</Row>
```

## Justify (main axis)

Control vertical distribution with `justifyStart`, `justifyEnd`, `justifyCenter`, `justifyBetween`, `justifyAround`, or `justifyEvenly`. The Stack needs a fixed height for these to have any effect, and `flexNowrap`: a Stack wraps by default, so a child that does not fit the height moves into a second column.

```tsx demo
<Row itemsStart flexWrap>
  <Stack justifyStart flexNowrap flex1 border className="min-w-44 h-56">
    <Text fontSemibold>justifyStart</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Stack>
  <Stack justifyCenter flexNowrap flex1 border className="min-w-44 h-56">
    <Text fontSemibold>justifyCenter</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Stack>
  <Stack justifyEnd flexNowrap flex1 border className="min-w-44 h-56">
    <Text fontSemibold>justifyEnd</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Stack>
  <Stack justifyBetween flexNowrap flex1 border className="min-w-44 h-56">
    <Text fontSemibold>justifyBetween</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Stack>
  <Stack justifyAround flexNowrap flex1 border className="min-w-44 h-56">
    <Text fontSemibold>justifyAround</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Stack>
  <Stack justifyEvenly flexNowrap flex1 border className="min-w-44 h-56">
    <Text fontSemibold>justifyEvenly</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Stack>
</Row>
```

## Wrap behavior

`flexWrap` is on by default. In a horizontal Stack, items wrap to the next line when they would overflow the container. Use `flexNowrap` to force everything onto a single line: the items shrink as far as their content allows, and `overflowXAuto` scrolls the rest.

```tsx demo
<Col>
  <Text fontSemibold>flexWrap (default): items wrap when they overflow</Text>
  <Stack row border className="max-w-xs">
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
    <Card xs>Item 4</Card>
    <Card xs>Item 5</Card>
  </Stack>
  <Text fontSemibold>flexNowrap: items shrink to fit one line</Text>
  <Stack row flexNowrap overflowXAuto tabIndex={0} role="region" aria-label="Items on one line" border className="max-w-xs">
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
    <Card xs>Item 4</Card>
    <Card xs>Item 5</Card>
  </Stack>
</Col>
```

## Variants

Use `filled` or `outline` with appearance props for styled containers. Stack defaults to `sharp`: pair with `rounded` or `pill` for curved corners.

```tsx demo
<Row itemsStart flexWrap>
  <Stack filled primary rounded flex1 className="min-w-40">
    <Card sm>Filled primary</Card>
    <Card sm>Item 2</Card>
  </Stack>
  <Stack border success rounded flex1 className="min-w-40">
    <Card sm success>Outline success</Card>
    <Card sm success>Item 2</Card>
  </Stack>
</Row>
```

## Text alignment

A Text sets its own alignment, so `textCenter` on the Stack does not reach it. Use `itemsCenter` or `itemsEnd` on the Stack to move its children, and `textCenter` or `textRight` on each Text to align its lines when it wraps.

```tsx demo
<Row itemsStart flexWrap>
  <Stack flex1 border className="min-w-40">
    <Text fontSemibold>Start aligned</Text>
    <Text>Every line starts at the same edge, which is the default.</Text>
  </Stack>
  <Stack itemsCenter flex1 border className="min-w-40">
    <Text fontSemibold textCenter>Center aligned</Text>
    <Text textCenter>Every line sits in the middle of the stack, also when it wraps.</Text>
  </Stack>
  <Stack itemsEnd flex1 border className="min-w-40">
    <Text fontSemibold textRight>Right aligned</Text>
    <Text textRight>Every line ends at the right edge, also when it wraps.</Text>
  </Stack>
</Row>
```

## Responsive layout

Use `mobileStack` or `tabletStack` on a horizontal Stack to switch back to a column on narrower viewports.

```tsx demo
<Stack row tabletStack>
  <Card flex1>
    <Text fontSemibold>Column 1</Text>
    <Text>Horizontal on desktop, stacked on tablet and below.</Text>
  </Card>
  <Card flex1>
    <Text fontSemibold>Column 2</Text>
    <Text>Resize to see the responsive behavior.</Text>
  </Card>
</Stack>
```

## As a form container

Stack's built-in padding makes it a natural container for a form: each `Label` stacks its text above its input, and the Stack provides the vertical rhythm and outer breathing room without any extra wrapper.

```tsx demo
<Stack border rounded className="max-w-sm">
  <Title>Sign in</Title>
  <Label>
    Email
    <Input type="email" placeholder="you@example.com" />
  </Label>
  <Label>
    Password
    <Input type="password" placeholder="********" />
  </Label>
  <Label row itemsCenter>
    <Checkbox />
    Remember me
  </Label>
  <Button filled>Sign in</Button>
</Stack>
```

## As Link

Add `href` to render the Stack as an `<a>` tag, useful for hero cards and large clickable surfaces. A keyboard focus-visible outline auto-renders so the link is reachable via Tab; opt out with `noFocusVisible`. A button-styled label inside the link takes `as="span"`: a `<button>` inside an `<a>` is invalid HTML, and the inner control cannot be reached.

```tsx demo
<Stack href="/docs/getting-started/installation" border rounded itemsStart className="max-w-md">
  <Zap size={28} />
  <PageTitle>Get started in minutes</PageTitle>
  <Text>Install the package, drop in ThemeProvider, and start shipping.</Text>
  <Button as="span" filled>Read the guide</Button>
</Stack>
```

## Next.js Link integration

Use the `as` prop to render the Stack as a Next.js `Link` for client-side navigation.

```tsx
import Link from 'next/link';
import { Stack, PageTitle, Text, Button } from '@vaneui/ui';

<Stack href="/docs/getting-started/installation" as={Link} border rounded itemsStart>
  <PageTitle>Get started in minutes</PageTitle>
  <Text>Install the package, drop in ThemeProvider, and start shipping.</Text>
  <Button as="span" filled>Read the guide</Button>
</Stack>
```

## Lines between children with divided

`divided` draws a 1px line in the divider color between the children in place of the gap, and the children bring their own padding. Add `noPadding` to the Stack so only the lines separate the rows. A Stack wraps by default, and a wrapping Stack draws a line at the start of each new line, so give it `flexNowrap` when its items may wrap. Needs `@vaneui/ui` 1.9.0 or later, and `Row`, `Col` and the Grids take `divided` too.

```tsx demo
<Stack divided noPadding flexNowrap>
  <Row paddingY justifyBetween flexWrap>
    <Text>Invoices</Text>
    <Badge success>Paid</Badge>
  </Row>
  <Row paddingY justifyBetween flexWrap>
    <Text>Payment method</Text>
    <Text secondary>Visa ending 4242</Text>
  </Row>
  <Row paddingY justifyBetween flexWrap>
    <Text>Billing email</Text>
    <Text secondary>billing@northwind.example</Text>
  </Row>
</Stack>
```

## Scroll shadow and edge fade

`scrollShadow` fades a drop shadow in over the first 32px of page scroll, which suits a sticky Stack with a surface such as `primary`. `scrollFade` masks the edges of a scrolling Stack where more content is scrolled away. The Stack needs a height, `overflowYAuto` and `flexNowrap`, because a Stack wraps by default. Both use CSS scroll-driven animations (Chrome 115, Safari 26, Firefox 159); a browser without them renders the Stack as without the props. Both need `@vaneui/ui` 1.8.6 or later. A scroll box with no link or control inside takes `tabIndex={0}`, so a keyboard can scroll it, with `role="region"` and an `aria-label` that name it.

```tsx demo
<Stack scrollFade overflowYAuto flexNowrap noPadding tabIndex={0} role="region" aria-label="Items" className="h-40 w-56 max-w-full">
  <Text>Item 1</Text>
  <Text>Item 2</Text>
  <Text>Item 3</Text>
  <Text>Item 4</Text>
  <Text>Item 5</Text>
  <Text>Item 6</Text>
  <Text>Item 7</Text>
  <Text>Item 8</Text>
</Stack>
```

## Stack do and don't

**Do:** use one Stack as the outer padded group and Cols inside it.

**Don't:** nest a Stack in a Stack or in a Card, because each level adds its padding and the content drifts away from the edge ([Spacing and layout](/docs/foundations/spacing-and-layout#one-inset-per-surface)).

**Do:** give every field in a Stack form a visible label through `Label` or `Field`, as in the [form example](#as-a-form-container).

**Don't:** use a placeholder as the only label, because it disappears as the user types ([Writing UI text](/docs/foundations/writing-ui-text#labels-help-text-and-placeholders)).

**Do:** add `flexNowrap` to a Stack with a fixed height, a scroll box or `divided` lines.

**Don't:** keep the default wrap there, because the items that do not fit move into a second column, and `divided` draws a line at the start of each new one.

## Stack keyboard and screen reader support

Stack renders a `<div>` with no role and handles no keys: Tab moves through the links and controls inside it in markup order. With `href`, the Stack renders an `<a>`: Tab reaches it, Enter follows it, a focus ring shows from the keyboard, and a screen reader reads all the text inside as the link's name, so keep a link Stack to a title and a line (see [As Link](#as-link)).

What you add:

- `as="form"` on a Stack that holds a form, so Enter in a field submits it, with `type="button"` on every Button that does not submit: a `Button` sets no `type`, so in a form it submits.
- `tabIndex={0}`, `role="region"` and an `aria-label` on a Stack that scrolls with nothing focusable inside, as under [Scroll shadow and edge fade](#scroll-shadow-and-edge-fade).
- Markup in reading order: `row` with `tabletStack` keeps the order of the children.

See [Accessibility](/docs/foundations/accessibility) for what every screen needs.

## Frequently asked questions

### Why does my Stack have less padding on a phone?

`responsiveSizing` is on by default, so a Stack scales its padding and gap down below 1024px and again below 768px, and nested Stacks do not use up a narrow screen. Pass `responsiveSizing={false}` to keep one value at every width, or a smaller size prop to tighten it everywhere. `Section`, `Card`, `Container` and `Modal` scale their padding the same way.

### Why do the items of my Stack sit in two columns?

`flexWrap` is a Stack default, so when the Stack has a fixed or maximum height and its children need more, the extra items wrap into a second column. Pass `flexNowrap` to keep one column, and add `overflowYAuto` to scroll the overflow instead. Without a height limit the Stack grows with its content and never wraps.

### How do I pad only the sides or only the top and bottom of a Stack?

Use `paddingX` for the left and right sides or `paddingY` for the top and bottom; both scale with the size prop like `padding`. For a single side, such as the top, a class like `pt-6` applies on desktop, and below 1024px the theme's own padding returns on that side. `noPadding` removes all of it.
