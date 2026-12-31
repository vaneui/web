---
componentKey: col
importPath: 'import { Col } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/col/Col.tsx
since: 1.0.0
---

A Col places its children from top to bottom with a gap between them. It adds no padding or border, so use it inside a box that already has padding, such as a Card or a Section. It also makes the columns of a [Row](/docs/layout-components/row). When a column needs padding of its own, use [Stack](/docs/layout-components/stack).

## Basic usage

The children of a Col stretch to its width. With `href` the Col becomes a [link](#as-link).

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

A Col also has no background, so it fits inside a Card, a Section or a Modal. Use another component when the job is different:

- A column that needs its own padding: [Stack](/docs/layout-components/stack).
- Cells of equal width across several columns: [Grid](/docs/layout-components/grid), with no Col around each cell.
- Items that read as a list, with bullets or numbers: [List](/docs/typography-components/list), which a screen reader announces with its length.
- Rows that need a line between them: keep the Col and add `divided` (see [Lines between children with divided](#lines-between-children-with-divided)), not a Card around each row.

## Spacing

The size sets the gap: `<Col lg>`. To change only the gap, use `gapXs` to `gapXl`, or `noGap` for none.

Some examples on this page use classes such as `min-w-40` and `h-48`, which need [your own Tailwind build](/docs/getting-started/installation#css-setup).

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

The cross axis of a Col runs from left to right. Children stretch to the full width unless you add `itemsStart`, `itemsCenter`, `itemsEnd` or `itemsBaseline`. `itemsStretch` stretches them again.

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

The main axis of a Col runs from top to bottom. Place the children along it with `justifyStart`, `justifyEnd`, `justifyCenter`, `justifyBetween`, `justifyAround` or `justifyEvenly`. These work only when the Col is taller than its content.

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

Add an appearance and `filled` for a solid background, or `border` for a visible outline. Add `padding` too, so the content does not touch the edge. A Col has square corners by default: add `rounded` or `pill` to round them.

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

Col is a natural container for a vertical stack of `NavLink`s in a sidebar. Give it `noGap`, since each NavLink carries its own padding, and `as="nav"` with an `aria-label`, so screen reader users can jump to it.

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

`divided` puts a thin line between the children, in place of the gap. The children then need padding of their own, so give each row `paddingY`. `tabularNums` lines up the figures.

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

Do not hide the first child on a phone, because a stray line then shows at the top.

## Shrinking inside a Row with minW0

A Col that holds a long name, inside a [Row](/docs/layout-components/row), does not shrink below its content and pushes the row wider. `minW0` lets it shrink, and a `truncate` Text inside it ends in an ellipsis. `flex1` gives the Col the free width, so the Button stays at the end. See the [Row example](/docs/layout-components/row#shrinking-a-flex-item-with-minw0).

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

With `glide`, one highlight slides between the links of a list as you point at them or Tab to them. Then it goes back to the current link (`active`, or `aria-selected="true"`). Put the [NavLink](/docs/basic-components/navlink)s directly in the Col. With reduced motion the highlight moves at once. In an older browser each link shows its own highlight ([Browser support](/docs/reference/browser-support)). `Row` takes `glide` too.

```tsx demo
<Col as="nav" aria-label="Settings" noGap glide className="w-56 max-w-full">
  <NavLink href="#sliding-pill-with-glide" active>Profile</NavLink>
  <NavLink href="#sliding-pill-with-glide">Billing</NavLink>
  <NavLink href="#sliding-pill-with-glide">Notifications</NavLink>
</Col>
```

## Shadow when the page scrolls

`scrollShadow` adds a drop shadow as the page starts to scroll, which suits a sticky sidebar or header. Give the Col an appearance such as `primary`, so content does not show through. The `--scroll-shadow` CSS variable changes the shadow. Where the browser cannot do the effect, no shadow shows.

```tsx demo
<Col sticky primary scrollShadow padding style={{ zIndex: 10 }}>
  <Text fontSemibold>Sticky column</Text>
  <Text secondary>The shadow grows as the page scrolls.</Text>
</Col>
```

## Fading the edges of a scrolling column

`scrollFade` fades the edges of a scrolling column where more content is hidden. The Col needs a height and `overflowYAuto`. A Col that fits does not fade. The `--scroll-fade-size` CSS variable sets the length of the fade (1.5rem by default).

If there is no link or button inside, add `tabIndex={0}`, `role="region"` and an `aria-label` yourself, so that people can scroll it with the keyboard.

```tsx demo
<Grid2>
  <Col scrollFade overflowYAuto tabIndex={0} role="region" aria-label="Items" className="h-40">
    <Text>Item 1</Text>
    <Text>Item 2</Text>
    <Text>Item 3</Text>
    <Text>Item 4</Text>
    <Text>Item 5</Text>
    <Text>Item 6</Text>
    <Text>Item 7</Text>
    <Text>Item 8</Text>
  </Col>
</Grid2>
```

## As link

Add `href` to make the whole Col a link, such as a feature tile. It renders as an `<a>` and shows a focus ring from the keyboard. `noFocusVisible` removes the ring.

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

In a Server Component, see [Client-side links with next/link](/docs/getting-started/nextjs#client-side-links-with-next-link).

## Col do and don't

**Do:** use a Col inside a Card, which already pads its content.

**Don't:** put a Stack inside a Card, because the two paddings add up and the content sits twice as far from the edge ([Spacing and layout](/docs/foundations/spacing-and-layout#one-inset-per-surface)).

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

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### How do I make a Col scroll?

Give it a height limit and `overflowYAuto`. Without a limit the Col grows with its content and there is nothing to scroll. The limit can be a class such as `max-h-96` in your own Tailwind build, or `style={{ maxHeight: 400 }}`. In a full-height sidebar the sidebar sets the height, and `overflowYAuto` is enough.

### How do I keep a sidebar Col in view while the page scrolls?

Add `sticky`, which sticks the Col at the top edge of the scroll area. Set the `--sticky-top` CSS variable on it to stop it lower, below a fixed header. Give the Row that holds the sidebar `itemsStart`: a Col stretched to the full height of the row has no room to move, so it scrolls away with the page.

### Why does `mobileStack` do nothing on my Col?

A Col is already a column, and `mobileStack` only turns a row into a column, so on a Col it changes nothing. Put `mobileStack` on the `Row` that holds the Cols, as under [Responsive layout](/docs/layout-components/row#responsive-layout) on the Row page, and add `itemsStretch` to that Row if the stacked Cols should fill its width.
