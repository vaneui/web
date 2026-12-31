---
componentKey: row
importPath: 'import { Row } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/row/Row.tsx
since: 1.0.0
---

A Row puts its children side by side, each at its own width. Use it for a toolbar, a set of tags or an icon beside its label. For columns of equal width, use a [Grid](/docs/layout-components/grid). For a vertical group, use [Col](/docs/layout-components/col), or [Stack](/docs/layout-components/stack) when the group needs padding.

## Basic usage

A Row centers its children vertically and leaves a gap between them. It has no padding or border. With `href` it becomes a [link](#as-link).

```tsx demo
<Row>
  <Avatar name="Maya Okafor" alt="" />
  <Col noGap>
    <Text fontSemibold>Maya Okafor</Text>
    <Text secondary>Product designer</Text>
  </Col>
  <Button>Message</Button>
</Row>
```

## Row, Grid or Table: choosing a horizontal layout

A Row also suits a title with its actions or a set of Badges. Use another component when the job is different:

- Cells that should share equal widths, such as a set of cards: [Grid](/docs/layout-components/grid).
- Values compared across rows and down columns, with headers: [Table](/docs/layout-components/table).
- One choice out of a few options shown side by side: [SegmentedControl](/docs/form-components/segmented-control), which is a radio group to the keyboard and a screen reader.
- Links that mark the current page, such as a tab bar: [NavLink](/docs/basic-components/navlink)s in a `Row` with `as="nav"`.

## Spacing

The size sets the gap: `<Row lg>`. To change only the gap, use `gapXs` to `gapXl`, or `noGap` for none. [Common Props](/docs/reference/common-props) lists each step.

```tsx demo
<Col>
  <Text fontSemibold>xs</Text>
  <Row xs flexWrap>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Row>
  <Text fontSemibold>sm</Text>
  <Row sm flexWrap>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Row>
  <Text fontSemibold>md (default)</Text>
  <Row flexWrap>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Row>
  <Text fontSemibold>lg</Text>
  <Row lg flexWrap>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Row>
  <Text fontSemibold>xl</Text>
  <Row xl flexWrap>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Row>
  <Text fontSemibold>noGap</Text>
  <Row noGap flexWrap>
    <Card xs>Item 1</Card>
    <Card xs>Item 2</Card>
    <Card xs>Item 3</Card>
  </Row>
</Col>
```

## Justify (main axis)

The main axis of a Row runs from left to right. Place the children along it with `justifyStart`, `justifyEnd`, `justifyCenter`, `justifyBetween`, `justifyAround` or `justifyEvenly`.

```tsx demo
<Col>
  <Text fontSemibold>justifyStart</Text>
  <Row justifyStart border padding>
    <Card xs>A</Card>
    <Card xs>B</Card>
    <Card xs>C</Card>
  </Row>
  <Text fontSemibold>justifyEnd</Text>
  <Row justifyEnd border padding>
    <Card xs>A</Card>
    <Card xs>B</Card>
    <Card xs>C</Card>
  </Row>
  <Text fontSemibold>justifyCenter</Text>
  <Row justifyCenter border padding>
    <Card xs>A</Card>
    <Card xs>B</Card>
    <Card xs>C</Card>
  </Row>
  <Text fontSemibold>justifyBetween</Text>
  <Row justifyBetween border padding>
    <Card xs>A</Card>
    <Card xs>B</Card>
    <Card xs>C</Card>
  </Row>
  <Text fontSemibold>justifyAround</Text>
  <Row justifyAround border padding>
    <Card xs>A</Card>
    <Card xs>B</Card>
    <Card xs>C</Card>
  </Row>
  <Text fontSemibold>justifyEvenly</Text>
  <Row justifyEvenly border padding>
    <Card xs>A</Card>
    <Card xs>B</Card>
    <Card xs>C</Card>
  </Row>
</Col>
```

## Items (cross axis)

The cross axis of a Row runs from top to bottom. Align the children on it with `itemsStart`, `itemsEnd`, `itemsCenter` (default), `itemsBaseline` or `itemsStretch`. A clamped Text (`lineClamp2` to `lineClamp5`) has no baseline, so with `itemsBaseline` it lines up by its bottom edge.

```tsx demo
<Col>
  <Text fontSemibold>itemsStart</Text>
  <Row itemsStart border padding>
    <Card xs>Small</Card>
    <Card><Text>Tall</Text><Text>Two lines</Text></Card>
    <Card xs>Small</Card>
  </Row>
  <Text fontSemibold>itemsEnd</Text>
  <Row itemsEnd border padding>
    <Card xs>Small</Card>
    <Card><Text>Tall</Text><Text>Two lines</Text></Card>
    <Card xs>Small</Card>
  </Row>
  <Text fontSemibold>itemsCenter (default)</Text>
  <Row border padding>
    <Card xs>Small</Card>
    <Card><Text>Tall</Text><Text>Two lines</Text></Card>
    <Card xs>Small</Card>
  </Row>
  <Text fontSemibold>itemsBaseline</Text>
  <Row itemsBaseline border padding>
    <Text sm>Small text</Text>
    <Text xl>Large text</Text>
    <Text>Default</Text>
  </Row>
  <Text fontSemibold>itemsStretch</Text>
  <Row itemsStretch border padding>
    <Card xs>A</Card>
    <Card xs><Text>B</Text><Text>Two lines</Text></Card>
    <Card xs>C</Card>
  </Row>
</Col>
```

## Wrap

Use `flexWrap` to allow items to wrap to the next line when they overflow.

```tsx demo
<Grid2>
  <Row flexWrap border padding>
    <Card sm>Item 1</Card>
    <Card sm>Item 2</Card>
    <Card sm>Item 3</Card>
    <Card sm>Item 4</Card>
    <Card sm>Item 5</Card>
  </Row>
</Grid2>
```

## Reverse order

Use `rowReverse` to reverse the visual order of children.

```tsx demo
<Row rowReverse flexWrap border padding>
  <Card sm>First in DOM</Card>
  <Card sm>Second</Card>
  <Card sm>Last in DOM</Card>
</Row>
```

## Responsive layout

Use `mobileStack` to stack on mobile, or `tabletStack` to stack on tablet and below.

```tsx demo
<Col>
  <Text fontSemibold>tabletStack (stacks below 1024px)</Text>
  <Row tabletStack>
    <Card flex1>
      <Text fontSemibold>Column 1</Text>
      <Text>Horizontal on desktop, stacked on tablet and below.</Text>
    </Card>
    <Card flex1>
      <Text fontSemibold>Column 2</Text>
      <Text>Resize to see the responsive behavior.</Text>
    </Card>
  </Row>
  <Text fontSemibold>mobileStack (stacks below 768px)</Text>
  <Row mobileStack>
    <Card flex1>
      <Text fontSemibold>Column 1</Text>
      <Text>Horizontal until mobile.</Text>
    </Card>
    <Card flex1>
      <Text fontSemibold>Column 2</Text>
      <Text>Stacks only on narrow viewports.</Text>
    </Card>
  </Row>
</Col>
```

`mobileStack` stacks a Row below 768px, `tabletStack` below 1024px and `laptopStack` below 1280px. If you combine them, the widest one applies. They change only a row: a `Col` or a `Stack` is a column already.

A stacked `Row` still centers its children, so they are only as wide as their content. Add `itemsStretch` for full-width stacked cards.

## Variants

Add an appearance and `filled` for a solid background, or `border` for a visible outline. A Row has square corners by default: add `rounded` or `pill` to round them.

```tsx demo
<Col>
  <Row filled primary padding rounded flexWrap>
    <Card sm>Filled primary</Card>
    <Card sm>Item 2</Card>
  </Row>
  <Row border success padding rounded flexWrap>
    <Card sm success>Outline success</Card>
    <Card sm success>Item 2</Card>
  </Row>
</Col>
```

## Text alignment

A Text in a Row is as wide as its words and sets its own alignment, so `textCenter` on the Row does not move it. Give the Text `wFull`, so it fills the Row, and put `textCenter`, `textRight` or `textJustify` on the Text itself. To move the whole group of children, use `justifyCenter` or `justifyEnd` on the Row, as in [Justify](#justify-main-axis).

```tsx demo
<Col>
  <Row border padding>
    <Text>Start aligned (default)</Text>
  </Row>
  <Row border padding>
    <Text wFull textCenter>Center aligned</Text>
  </Row>
  <Row border padding>
    <Text wFull textRight>Right aligned</Text>
  </Row>
</Col>
```

## Inside a Card

A Row inside a Card lays out header actions, button groups or any horizontal group.

```tsx demo
<Card>
  <Row justifyBetween>
    <Title>Settings</Title>
    <Badge success>Active</Badge>
  </Row>
  <Text>Configure your preferences below.</Text>
  <Row justifyEnd>
    <Button secondary>Cancel</Button>
    <Button filled>Save</Button>
  </Row>
</Card>
```

## Lines between children with divided

`divided` puts a thin line between the children, in place of the gap. The children then need padding of their own. With `mobileStack`, `tabletStack` or `laptopStack` the lines turn horizontal when the Row stacks. Do not combine `divided` with `flexWrap` or with a first child that hides on a phone: both leave a stray line.

```tsx demo
<Row divided mobileStack itemsStretch tabularNums>
  <Col flex1 padding noGap>
    <Text sm secondary>MRR</Text>
    <Title>$128,430</Title>
  </Col>
  <Col flex1 padding noGap>
    <Text sm secondary>Customers</Text>
    <Title>1,284</Title>
  </Col>
  <Col flex1 padding noGap>
    <Text sm secondary>Net revenue retention</Text>
    <Title>112%</Title>
  </Col>
</Row>
```

## Shrinking a flex item with minW0

A `Col` with a long line of text can push its Row wider than the screen. `minW0` lets the Col shrink, and a `truncate` Text inside it then ends in an ellipsis. Here `flex1` also gives the Col the free width, so the time stays at the end. `Col`, `Stack`, `Card`, the Grids, `Section` and `Container` take `minW0` too.

```tsx demo
<Card sm>
  <Row>
    <Avatar name="Maya Okafor" alt="" />
    <Col flex1 noGap minW0>
      <Text fontSemibold truncate>Maya Okafor</Text>
      <Text sm secondary truncate>The October invoice is ready. I split the storage costs by team, so please check your part before Friday.</Text>
    </Col>
    <Text sm secondary>9:41</Text>
  </Row>
</Card>
```

## Sliding pill with glide

With `glide`, one highlight slides between the links as you point at them or Tab to them. Then it goes back to the current link (`active`, or `aria-selected="true"`). Put the [NavLink](/docs/basic-components/navlink)s directly in the Row. With reduced motion the highlight moves at once. In an older browser each link shows its own highlight ([Browser support](/docs/reference/browser-support)). `Col` takes `glide` too.

```tsx demo
<Row as="nav" aria-label="Sections" glide flexWrap>
  <NavLink href="#sliding-pill-with-glide" active wFit>Overview</NavLink>
  <NavLink href="#sliding-pill-with-glide" wFit>Reviews</NavLink>
  <NavLink href="#sliding-pill-with-glide" wFit>Shipping</NavLink>
</Row>
```

## Shadow when the page scrolls

`scrollShadow` adds a drop shadow as the page starts to scroll, so a sticky header stands out from the content under it. Give the header an appearance such as `primary`, so content does not show through. The `--scroll-shadow` CSS variable changes the shadow. Where the browser cannot do the effect, no shadow shows.

```tsx demo
<Row sticky primary scrollShadow padding justifyBetween style={{ zIndex: 10 }}>
  <Text fontSemibold>Header</Text>
  <Button>Action</Button>
</Row>
```

## Fading the edges of a scrolling row

`scrollFade` fades the edges of a scrolling row where more content is hidden. The Row needs `overflowXAuto` and less width than its content. A Row that fits does not fade. The `--scroll-fade-size` CSS variable sets the length of the fade (1.5rem by default).

If there is no link or button inside, add `tabIndex={0}`, `role="region"` and an `aria-label` yourself, so that people can scroll it with the keyboard.

```tsx demo
<Grid2>
  <Card>
    <Row scrollFade overflowXAuto tabIndex={0} role="region" aria-label="Teams">
      <Badge noShrink>Design</Badge>
      <Badge noShrink>Engineering</Badge>
      <Badge noShrink>Marketing</Badge>
      <Badge noShrink>Support</Badge>
      <Badge noShrink>Finance</Badge>
      <Badge noShrink>Legal</Badge>
      <Badge noShrink>Operations</Badge>
    </Row>
  </Card>
</Grid2>
```

## As link

Add `href` to make the whole Row a link, such as a row in a list. It renders as an `<a>` and shows a focus ring from the keyboard. `noFocusVisible` removes the ring.

```tsx demo
<Col tabularNums>
  <Row href="#as-link" justifyBetween padding border rounded>
    <Text fontSemibold>Inbox</Text>
    <Badge primary filled>12</Badge>
  </Row>
  <Row href="#as-link" justifyBetween padding border rounded>
    <Text fontSemibold>Drafts</Text>
    <Badge>3</Badge>
  </Row>
  <Row href="https://github.com" target="_blank" rel="noopener noreferrer" justifyBetween padding border rounded>
    <Text fontSemibold>GitHub</Text>
    <Text sm secondary>External</Text>
  </Row>
</Col>
```

## Next.js Link integration

Use the `as` prop to render the Row as a Next.js `Link` for client-side navigation.

```tsx
import Link from 'next/link';
import { Row, Text, Badge } from '@vaneui/ui';

<Row href="/inbox" as={Link} justifyBetween padding border rounded>
  <Text fontSemibold>Inbox</Text>
  <Badge primary filled>12</Badge>
</Row>
```

In a Server Component, see [Client-side links with next/link](/docs/getting-started/nextjs#client-side-links-with-next-link).

## Row do and don't

**Do:** add `flexWrap` or `mobileStack` to a Row whose children can need more width than a phone has.

**Don't:** leave a Row of fixed-width items with neither, because at 320px it runs past the screen and the page scrolls sideways.

**Do:** keep one size on every control in a Row, such as `<Input md>` next to `<Button md>`.

**Don't:** mix control sizes in one Row, because the heights and corners stop lining up ([Spacing and layout](/docs/foundations/spacing-and-layout#target-size-and-density)).

**Do:** write the children in the order people read them, and let `mobileStack` stack them in that order.

**Don't:** use `rowReverse` to move an action to the end, because Tab and screen readers still follow the markup, so focus runs against the direction the reader sees.

## Row keyboard and screen reader support

Row renders a `<div>` with no role and handles no keys: Tab moves through the links and controls inside it in markup order, and a screen reader reads its content as if the Row were not there. With `href`, the Row renders an `<a>`: Tab reaches it, Enter follows it, a focus ring shows from the keyboard, and a screen reader reads all the text inside as the link's name (see [As Link](#as-link)).

What you add:

- `as="nav"` and an `aria-label` for a Row of navigation links, as in the [glide example](#sliding-pill-with-glide), or `as="header"` for the top bar of a page.
- Short text in a link Row: a label and one value, with no Button or field inside, so the link's name stays short.
- `tabIndex={0}`, `role="region"` and an `aria-label` on a Row that scrolls sideways with nothing focusable inside, as under [Fading the edges of a scrolling row](#fading-the-edges-of-a-scrolling-row).

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### Why does `mobileStack` do nothing in my app?

With your own Tailwind build, the responsive props need the `@vaneui/ui/tokens` import. It registers the `mobile`, `tablet` and `desktop` breakpoints, and without it Tailwind emits no CSS for `mobileStack`, `tabletStack` or the hide and show props, with no build error. Add it next to `@vaneui/ui/vars` as shown in [CSS setup](/docs/getting-started/installation#css-setup). The prebuilt `@vaneui/ui/css` already contains it.

### How do I push one item to the end of a Row?

Give the item before it `flex1`, so that item takes the free width and everything after it moves to the end edge. For two groups, such as a title on the left and buttons on the right, use `justifyBetween` on a Row with two children, and wrap each group in its own `Row`. `justifyEnd` moves every child to the end.

### Why do the items in my Row overflow on a phone?

A Row keeps its children on one line, so when they need more width than the screen has, they run past its edge. Add `flexWrap` to let them wrap onto a new line, or `mobileStack` to stack them below 768px. Some browsers do not wrap a long email or URL inside the Row: add `breakAll` to that `Text`.
