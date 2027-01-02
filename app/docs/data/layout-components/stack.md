---
componentKey: stack
importPath: 'import { Stack } from "@vaneui/ui"'
since: 1.0.0
---

A Stack is a column of items with padding around them. Use it for a form, a sidebar or a panel that sits on the page with no border.

## Basic usage

A Stack leaves a gap between its children. It also wraps by default: with a fixed height, extra items move into a second column (see [the question below](#why-do-the-items-of-my-stack-sit-in-two-columns)). With `href` it becomes a [link](#as-link).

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

A Stack has no background of its own either. Use another component when the job is different:

- A group inside a box that already has padding, such as a Card or a Section: [Col](/docs/layout-components/col), so the paddings do not add up.
- A group that reads as one object, with a border and rounded corners: [Card](/docs/layout-components/card).
- One line of items that should not wrap: [Row](/docs/layout-components/row).
- Tiles of equal width: [Grid](/docs/layout-components/grid).

A Stack pads its content and a Col does not:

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

A Stack is a column by default. Add `row` to place the items side by side.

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

The size sets the gap and the padding: `<Stack lg>`. To change only the gap, use `gapXs` to `gapXl`, or `noGap` for none.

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

A Stack has padding by default, and the size sets how much. Use `noPadding` to remove it. The examples use classes such as `min-w-40` and `h-56`, which need [your own Tailwind build](/docs/getting-started/installation#css-setup).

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

The cross axis of a column Stack runs from left to right. Children stretch to the full width unless you add `itemsStart`, `itemsCenter`, `itemsEnd` or `itemsBaseline`. `itemsStretch` stretches them again.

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

The main axis of a column Stack runs from top to bottom. Place the children along it with `justifyStart`, `justifyEnd`, `justifyCenter`, `justifyBetween`, `justifyAround` or `justifyEvenly`. These work only when the Stack is taller than its content. Add `flexNowrap` too, or a child that does not fit moves into a second column.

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

With `row`, items that do not fit go to the next line. To keep them on one line and scroll sideways, use `flexNowrap overflowXAuto`.

```tsx demo
<Grid2>
  <Col>
    <Text fontSemibold>flexWrap (default): items wrap when they overflow</Text>
    <Stack row border>
      <Card xs>Item 1</Card>
      <Card xs>Item 2</Card>
      <Card xs>Item 3</Card>
      <Card xs>Item 4</Card>
      <Card xs>Item 5</Card>
    </Stack>
    <Text fontSemibold>flexNowrap: items stay on one line</Text>
    <Stack row flexNowrap overflowXAuto tabIndex={0} role="region" aria-label="Items on one line" border>
      <Card xs noShrink>Item 1</Card>
      <Card xs noShrink>Item 2</Card>
      <Card xs noShrink>Item 3</Card>
      <Card xs noShrink>Item 4</Card>
      <Card xs noShrink>Item 5</Card>
    </Stack>
  </Col>
</Grid2>
```

## Variants

Add an appearance and `filled` for a solid background, or `border` for a visible outline. A Stack has square corners by default: add `rounded` or `pill` to round them.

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

Use `mobileStack` or `tabletStack` on a horizontal Stack to switch back to a column on tablets and phones.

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

A Stack with `as="form"` spaces and pads a form with no extra wrapper. Enter in a field then submits it. Each `Label` puts its text above its input.

```tsx demo
<Grid2>
  <Stack as="form" border rounded onSubmit={(event) => event.preventDefault()}>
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
    <Button type="submit" filled>Sign in</Button>
  </Stack>
</Grid2>
```

## As link

Add `href` to make the whole Stack a link. It renders as an `<a>` and shows a focus ring from the keyboard. `noFocusVisible` leaves the browser's own focus ring instead. Keep the content to a title and a line, with no button or link inside.

```tsx demo
<Stack href="/docs/getting-started/installation" border rounded>
  <Title>Installation</Title>
  <Text>Add the package and one stylesheet.</Text>
</Stack>
```

## Next.js Link integration

Use the `as` prop to render the Stack as a Next.js `Link` for client-side navigation.

```tsx
import Link from 'next/link';
import { Stack, Title, Text } from '@vaneui/ui';

<Stack href="/docs/getting-started/installation" as={Link} border rounded>
  <Title>Installation</Title>
  <Text>Add the package and one stylesheet.</Text>
</Stack>
```

In a Server Component, see [Client-side links with next/link](/docs/getting-started/nextjs#client-side-links-with-next-link).

## Lines between children with divided

`divided` puts a thin line between the children, in place of the gap. The children then need padding of their own. Add `noPadding` to the Stack, so the lines reach its edges. Add `flexNowrap` too: a Stack that wraps leaves a stray line at the start of each new column or row.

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

`scrollShadow` adds a drop shadow as the page starts to scroll, for a sticky Stack with an appearance such as `primary`. `scrollFade` fades the edges of a scrolling Stack where more content is hidden. It needs a height, `overflowYAuto` and `flexNowrap`. Where the browser cannot do these effects, the Stack looks as it does without them ([Browser support](/docs/reference/browser-support)).

If there is no link or button inside a scrolling Stack, add `tabIndex={0}`, `role="region"` and an `aria-label` yourself, so that people can scroll it with the keyboard.

```tsx demo
<Grid2>
  <Stack scrollFade overflowYAuto flexNowrap noPadding tabIndex={0} role="region" aria-label="Items" className="h-40">
    <Text>Item 1</Text>
    <Text>Item 2</Text>
    <Text>Item 3</Text>
    <Text>Item 4</Text>
    <Text>Item 5</Text>
    <Text>Item 6</Text>
    <Text>Item 7</Text>
    <Text>Item 8</Text>
  </Stack>
</Grid2>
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

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### Why does my Stack have less padding on a phone?

`responsiveSizing` is on by default, so a Stack has less padding below 1024px and less again below 768px. The gap stays the same. Pass `responsiveSizing={false}` to keep the desktop padding, or a smaller size prop to tighten it everywhere. `Section`, `Card`, `Container` and `Modal` reduce their padding the same way.

### Why do the items of my Stack sit in two columns?

`flexWrap` is a Stack default, so when the Stack has a fixed or maximum height and its children need more, the extra items wrap into a second column. Pass `flexNowrap` to keep one column, and add `overflowYAuto` to scroll the overflow instead. Without a height limit the Stack grows with its content and never wraps.

### How do I pad only the sides or only the top and bottom of a Stack?

Use `paddingX` for the left and right sides or `paddingY` for the top and bottom. For a single side, use `paddingT`, `paddingB`, `paddingStart` or `paddingEnd`, and combine them for two: `<Stack paddingT paddingStart>`. All of them follow the size prop and get smaller on tablets and phones, like `padding`. `noPadding` removes all of it.
