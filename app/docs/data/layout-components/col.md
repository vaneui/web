---
componentKey: col
importPath: 'import { Col } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/col/Col.tsx
since: 1.0.0
---

Col stacks content inside a surface that already supplies spacing, such as a Card or a Section, and forms the columns of a [Row](/docs/layout-components/row). It is a vertical flex column with a gap between its children and no padding or border. When the column needs padding of its own, use [Stack](/docs/layout-components/stack). For cells that should all share one column width, a [Grid](/docs/layout-components/grid) component such as Grid3 lays them out without a Col around each one.

## Basic usage

`Col` defaults to `column`, `flex`, `gap`, `md`, `noPadding`, `noBorder`, `noInsetRing`, `outline`, and `sharp`: you don't need to pass any of these. Pass `href` to render `Col` as `<a>` instead of `<div>`. A focus-visible outline auto-enables when `href` is set.

```tsx demo
<Col>
  <Field label="Street and number">
    <Input autoComplete="address-line1" />
  </Field>
  <Field label="City">
    <Input autoComplete="address-level2" />
  </Field>
  <Button filled>Save address</Button>
</Col>
```

## Col, Stack or List: choosing a vertical layout

Col stacks its children with a gap between them and adds no padding, border or background, so it fits inside a surface that already pads, such as a Card, a Section or a Modal. Reach for another component when the job is different:

- A column that needs its own padding: [Stack](/docs/layout-components/stack).
- Cells of equal width across several columns: [Grid](/docs/layout-components/grid), with no Col around each cell.
- Items that read as a list, with bullets or numbers: [List](/docs/typography-components/list), which a screen reader announces with its length.
- Rows that need a line between them: keep the Col and add `divided` (see [Lines between children with divided](#lines-between-children-with-divided)), not a Card around each row.

## Spacing

Use size props (`xs`, `sm`, `md`, `lg`, `xl`) to control the gap, or `noGap` to disable.

```tsx demo
<Row itemsStart flexWrap>
  <Col xs flex1 className="min-w-20">
    <Text fontSemibold>xs</Text>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Col>
  <Col sm flex1 className="min-w-20">
    <Text fontSemibold>sm</Text>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Col>
  <Col flex1 className="min-w-20">
    <Text fontSemibold>md (default)</Text>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Col>
  <Col lg flex1 className="min-w-20">
    <Text fontSemibold>lg</Text>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Col>
  <Col xl flex1 className="min-w-20">
    <Text fontSemibold>xl</Text>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Col>
  <Col noGap flex1 className="min-w-20">
    <Text fontSemibold>noGap</Text>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Col>
</Row>
```

## Items (cross axis)

Col has no `items` default, so children stretch to fill the width. Use `itemsStart`, `itemsCenter`, `itemsEnd`, `itemsBaseline`, or `itemsStretch` to override.

```tsx demo
<Row itemsStart flexWrap>
  <Col flex1 border padding className="min-w-28">
    <Text fontSemibold>default (stretch)</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Col>
  <Col itemsStart flex1 border padding className="min-w-28">
    <Text fontSemibold>itemsStart</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Col>
  <Col itemsCenter flex1 border padding className="min-w-28">
    <Text fontSemibold>itemsCenter</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Col>
  <Col itemsEnd flex1 border padding className="min-w-28">
    <Text fontSemibold>itemsEnd</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Col>
</Row>
```

## Justify (main axis)

Control vertical distribution with `justifyStart`, `justifyEnd`, `justifyCenter`, `justifyBetween`, `justifyAround`, or `justifyEvenly`. The Col needs a fixed height for these to have any effect.

```tsx demo
<Row itemsStart flexWrap>
  <Col justifyStart flex1 border padding className="min-w-36 h-48">
    <Text fontSemibold>justifyStart</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Col>
  <Col justifyCenter flex1 border padding className="min-w-36 h-48">
    <Text fontSemibold>justifyCenter</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Col>
  <Col justifyEnd flex1 border padding className="min-w-36 h-48">
    <Text fontSemibold>justifyEnd</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Col>
  <Col justifyBetween flex1 border padding className="min-w-36 h-48">
    <Text fontSemibold>justifyBetween</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Col>
  <Col justifyAround flex1 border padding className="min-w-36 h-48">
    <Text fontSemibold>justifyAround</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Col>
  <Col justifyEvenly flex1 border padding className="min-w-36 h-48">
    <Text fontSemibold>justifyEvenly</Text>
    <Card xs>A</Card>
    <Card xs>B</Card>
  </Col>
</Row>
```

## Reverse order

Use `columnReverse` to reverse the visual order of children.

```tsx demo
<Col columnReverse border padding>
  <Card xs>First in DOM</Card>
  <Card xs>Second</Card>
  <Card xs>Last in DOM</Card>
</Col>
```

## Variants

Use `filled` with an appearance prop for a filled background. Col defaults to `sharp`: pair with `rounded` or `pill` for curved corners, and add `padding` so the background has breathing room.

```tsx demo
<Row itemsStart flexWrap>
  <Col filled primary padding rounded flex1 className="min-w-40">
    <Card sm>Filled primary</Card>
    <Card sm>Item 2</Card>
  </Col>
  <Col border success padding rounded flex1 className="min-w-40">
    <Card sm success>Outline success</Card>
    <Card sm success>Item 2</Card>
  </Col>
</Row>
```

## Text alignment

A Text sets its own alignment, so `textCenter` on the Col does not reach it. Use `itemsCenter` or `itemsEnd` on the Col to move its children, and `textCenter` or `textRight` on each Text to align its lines when it wraps.

```tsx demo
<Row itemsStart flexWrap>
  <Col flex1 border padding className="min-w-40">
    <Text fontSemibold>Start aligned</Text>
    <Text>Every line starts at the same edge, which is the default.</Text>
  </Col>
  <Col itemsCenter flex1 border padding className="min-w-40">
    <Text fontSemibold textCenter>Center aligned</Text>
    <Text textCenter>Every line sits in the middle of the column, also when it wraps.</Text>
  </Col>
  <Col itemsEnd flex1 border padding className="min-w-40">
    <Text fontSemibold textRight>Right aligned</Text>
    <Text textRight>Every line ends at the right edge, also when it wraps.</Text>
  </Col>
</Row>
```

## Nested in Row

Cols inside a Row make a multi-column layout. Use `flex1` so each column shares the available width equally.

```tsx demo
<Row itemsStart flexWrap>
  <Col flex1 className="min-w-40">
    <Card>
      <Title>Column 1</Title>
      <Text sm secondary>First column content.</Text>
    </Card>
  </Col>
  <Col flex1 className="min-w-40">
    <Card>
      <Title>Column 2</Title>
      <Text sm secondary>Second column content.</Text>
    </Card>
  </Col>
  <Col flex1 className="min-w-40">
    <Card>
      <Title>Column 3</Title>
      <Text sm secondary>Third column content.</Text>
    </Card>
  </Col>
</Row>
```

## Inside a Card

A Col inside a Card lays out a vertical group: labelled fields, key/value pairs, or a list of actions.

```tsx demo
<Card>
  <Title>Account</Title>
  <Col tabularNums>
    <Row justifyBetween>
      <Text secondary>Plan</Text>
      <Badge success>Pro</Badge>
    </Row>
    <Row justifyBetween>
      <Text secondary>Seats</Text>
      <Text fontSemibold>12 / 25</Text>
    </Row>
    <Row justifyBetween>
      <Text secondary>Renews</Text>
      <Text fontSemibold>Jan 14, 2026</Text>
    </Row>
  </Col>
  <Row justifyEnd>
    <Button secondary>Manage</Button>
    <Button filled>Upgrade</Button>
  </Row>
</Card>
```

## As a navigation column

Col is a natural container for a vertical stack of `NavLink`s in a sidebar. Give it `noGap`, since each NavLink carries its own padding, and `as="nav"` with an `aria-label`, which makes the column a navigation landmark.

```tsx demo
<Col as="nav" aria-label="Workspace" noGap border padding className="w-56 max-w-full">
  <NavLink href="#as-a-navigation-column" active>Dashboard</NavLink>
  <NavLink href="#as-a-navigation-column">Projects</NavLink>
  <NavLink href="#as-a-navigation-column">Team</NavLink>
  <NavLink href="#as-a-navigation-column">Billing</NavLink>
  <NavLink href="#as-a-navigation-column">Settings</NavLink>
</Col>
```

## Lines between children with divided

`divided` draws a 1px line in the divider color above every child after the first, in place of the gap. The children bring their own padding, so give each row `paddingY`. `tabularNums` lines up the figures. Needs `@vaneui/ui` 1.9.0 or later, and `Row`, `Stack` and the Grids take `divided` too.

```tsx demo
<Card>
  <Col divided tabularNums>
    <Row sm justifyBetween paddingY>
      <Text>Enterprise</Text>
      <Text secondary>$59,070 · 46%</Text>
    </Row>
    <Row sm justifyBetween paddingY>
      <Text>Business</Text>
      <Text secondary>$39,810 · 31%</Text>
    </Row>
    <Row sm justifyBetween paddingY>
      <Text>Pro</Text>
      <Text secondary>$21,830 · 17%</Text>
    </Row>
    <Row sm justifyBetween paddingY>
      <Text>Starter</Text>
      <Text secondary>$7,720 · 6%</Text>
    </Row>
  </Col>
</Card>
```

The line goes on every child after the first in the markup, so a hidden first child leaves a line at the top.

## Shrinking inside a Row with minW0

A Col that holds a long name, inside a [Row](/docs/layout-components/row), does not shrink below its content and pushes the row wider. `minW0` lets it shrink, and a `truncate` Text inside it ends in an ellipsis. `flex1` gives the Col the free width, so the Button stays at the end. See the [Row example](/docs/layout-components/row#shrinking-a-flex-item-with-minw0). Needs `@vaneui/ui` 1.9.0 or later.

```tsx demo
<Card sm>
  <Row>
    <Icon secondary><FileText /></Icon>
    <Col flex1 noGap minW0>
      <Text truncate>Northwind Traders consolidated revenue report, October 2026, final version.pdf</Text>
      <Text sm secondary>2.4MB</Text>
    </Col>
    <Button>Download</Button>
  </Row>
</Card>
```

## Sliding pill with glide

`glide` draws one pill for the [NavLink](/docs/basic-components/navlink)s that are direct children of the Col. The pill slides to the link under the pointer or keyboard focus and rests on the current one (`active`, or `aria-selected="true"`), in the tint each link would paint itself. With reduced motion it moves at once. A browser without CSS anchor positioning (before Safari 26 and Firefox 147) shows each link's own tint, as without `glide`. `glide` needs `@vaneui/ui` 1.8.6 or later, and `Row` takes it too.

```tsx demo
<Col as="nav" aria-label="Settings" noGap glide className="w-56 max-w-full">
  <NavLink href="#sliding-pill-with-glide" active>Profile</NavLink>
  <NavLink href="#sliding-pill-with-glide">Billing</NavLink>
  <NavLink href="#sliding-pill-with-glide">Notifications</NavLink>
</Col>
```

## Shadow when the page scrolls

`scrollShadow` fades a drop shadow in over the first 32px of page scroll, which suits a sticky sidebar or header Col. Give it a surface such as `primary`, so content does not show through. `--scroll-shadow` sets the shadow. It uses CSS scroll-driven animations (Chrome 115, Safari 26, Firefox 159); a browser without them draws no scroll shadow. Needs `@vaneui/ui` 1.8.6 or later.

```tsx demo
<Col sticky primary scrollShadow padding className="z-10">
  <Text fontSemibold>Sticky column</Text>
  <Text secondary>The shadow grows as the page scrolls.</Text>
</Col>
```

## Fading the edges of a scrolling column

`scrollFade` masks the edges of a scroll box where more content is scrolled away, over `--scroll-fade-size` (1.5rem). The Col needs a height and `overflowYAuto`. A Col that does not overflow does not fade, and a browser without scroll-driven animations shows no fade. Needs `@vaneui/ui` 1.8.6 or later. A scroll box with no link or control inside takes `tabIndex={0}`, so a keyboard can scroll it, with `role="region"` and an `aria-label` that name it.

```tsx demo
<Col scrollFade overflowYAuto tabIndex={0} role="region" aria-label="Items" className="h-40 w-56 max-w-full">
  <Text>Item 1</Text>
  <Text>Item 2</Text>
  <Text>Item 3</Text>
  <Text>Item 4</Text>
  <Text>Item 5</Text>
  <Text>Item 6</Text>
  <Text>Item 7</Text>
  <Text>Item 8</Text>
</Col>
```

## As Link

Add `href` to render the Col as an `<a>` tag, useful for clickable feature tiles. A keyboard focus-visible outline auto-renders so the link is reachable via Tab; opt out with `noFocusVisible`.

```tsx demo
<Row itemsStart flexWrap>
  <Col href="/docs" flex1 padding border rounded className="min-w-44">
    <BookOpen size={20} />
    <Title>Documentation</Title>
    <Text secondary>Browse guides and API reference.</Text>
  </Col>
  <Col href="#as-link" flex1 padding border rounded className="min-w-44">
    <LayoutTemplate size={20} />
    <Title>Examples</Title>
    <Text secondary>Copy-ready component patterns.</Text>
  </Col>
  <Col href="https://github.com" target="_blank" rel="noopener noreferrer" flex1 padding border rounded className="min-w-44">
    <GitBranch size={20} />
    <Title>Source</Title>
    <Text secondary>View the project on GitHub.</Text>
  </Col>
</Row>
```

## Next.js Link integration

Use the `as` prop to render the Col as a Next.js `Link` for client-side navigation.

```tsx
import Link from 'next/link';
import { Col, Title, Text } from '@vaneui/ui';

<Col href="/docs" as={Link} padding border rounded>
  <Title>Documentation</Title>
  <Text secondary>Browse guides and API reference.</Text>
</Col>
```

## Col do and don't

**Do:** use a Col inside a Card, which already pads its content.

**Don't:** put a Stack inside a Card, because the two insets add up and the content sits twice as far from the edge ([Spacing and layout](/docs/foundations/spacing-and-layout#one-inset-per-surface)).

**Do:** give a column of NavLinks `noGap`.

**Don't:** keep the gap there, because each NavLink pads itself and the gap doubles the space between the links ([Spacing a column of NavLinks](/docs/foundations/spacing-and-layout#spacing-a-column-of-navlinks)).

**Do:** render a feed newest first in the markup when it should show newest first.

**Don't:** use `columnReverse` to put the newest item on top, because Tab and screen readers still start at the oldest item.

## Col keyboard and screen reader support

Col renders a `<div>` with no role and handles no keys: Tab moves through the links and controls inside it in markup order, and a screen reader reads its content as if the Col were not there. With `href`, the Col renders an `<a>`: Tab reaches it, Enter follows it, a focus ring shows from the keyboard, and a screen reader reads all the text inside as the link's name (see [As Link](#as-link)).

What you add:

- `as="nav"` and an `aria-label` for a sidebar of links, `as="aside"` for a column of related content beside the main one.
- `tabIndex={0}`, `role="region"` and an `aria-label` on a Col that scrolls with nothing focusable inside, as under [Fading the edges of a scrolling column](#fading-the-edges-of-a-scrolling-column).
- A heading at the top of a column that a reader should find on its own, such as a sidebar section.

See [Accessibility](/docs/foundations/accessibility) for what every screen needs.

## Frequently asked questions

### How do I make a Col scroll?

Give it a height limit and `overflowYAuto`. The limit can be a class such as `max-h-96` or `style={{ maxHeight: 400 }}`; without one the Col grows with its content and there is nothing to scroll. When a column flex parent sets the height instead, such as a full-height sidebar, the Col also needs `min-h-0`, because a flex item does not shrink below its content otherwise.

### How do I keep a sidebar Col in view while the page scrolls?

Add `sticky`, which sticks the Col at the top edge of the scroll area. Set the `--sticky-top` CSS variable on it to stop it lower, below a fixed header. Give the Row that holds the sidebar `itemsStart`: a Col stretched to the full height of the row has no room to move, so it scrolls away with the page.

### Why does `mobileStack` do nothing on my Col?

A Col is already a column, and `mobileStack` only turns a row into a column, so on a Col it changes nothing. Put `mobileStack` on the `Row` that holds the Cols, as under [Responsive layout](/docs/layout-components/row#responsive-layout) on the Row page, and add `itemsStretch` to that Row if the stacked Cols should fill its width.
