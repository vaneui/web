---
componentKey: row
importPath: 'import { Row } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/row/Row.tsx
since: 1.0.0
---

Row suits content that sits side by side at its natural width: a toolbar, a set of tags, an icon beside its label. When the children should share equal column widths instead, a [Grid](/docs/layout-components/grid) component such as Grid3 sizes them. For a vertical group, use [Col](/docs/layout-components/col), or [Stack](/docs/layout-components/stack) when the group also needs its own padding.

## Basic usage

A horizontal flex container. `Row` defaults to `gap`, `itemsCenter`, `noPadding`, `noBorder`, `noInsetRing`, `outline`, and `sharp`: you don't need to pass these explicitly. Pass `href` to render `Row` as `<a>` instead of `<div>`. A focus-visible outline auto-enables when `href` is set.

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

Row puts its children side by side at their own width and centers them on the cross axis: a toolbar, a title with its actions, a set of Badges, an icon beside its label. Reach for another component when the job is different:

- Cells that should share equal widths, such as a set of cards: [Grid](/docs/layout-components/grid).
- Values compared across rows and down columns, with headers: [Table](/docs/layout-components/table).
- One choice out of a few options shown side by side: [SegmentedControl](/docs/form-components/segmented-control), which is a radio group to the keyboard and a screen reader.
- Links that mark the current page, such as a tab bar: [NavLink](/docs/basic-components/navlink)s in a `Row` with `as="nav"`.

## Spacing

Use size props (`xs`, `sm`, `md`, `lg`, `xl`) to control the gap amount, or `noGap` to disable. `gapXs` to `gapXl` fix the gap at one step for every size and screen width: `<Row gapSm>` always has a 12px gap. [Common Props](/docs/reference/common-props) lists each step.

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

Control horizontal distribution with `justifyStart`, `justifyEnd`, `justifyCenter`, `justifyBetween`, `justifyAround`, or `justifyEvenly`.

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

Control vertical alignment with `itemsStart`, `itemsEnd`, `itemsCenter` (default), `itemsBaseline`, or `itemsStretch`. A clamped Text (`lineClamp2` to `lineClamp5`) has no baseline, so with `itemsBaseline` it lines up by its bottom edge (from `@vaneui/ui` 1.20.0).

```tsx demo
<Col>
  <Text fontSemibold>itemsStart</Text>
  <Row itemsStart border padding className="h-28">
    <Card xs>Small</Card>
    <Card>Tall</Card>
    <Card xs>Small</Card>
  </Row>
  <Text fontSemibold>itemsEnd</Text>
  <Row itemsEnd border padding className="h-28">
    <Card xs>Small</Card>
    <Card>Tall</Card>
    <Card xs>Small</Card>
  </Row>
  <Text fontSemibold>itemsCenter (default)</Text>
  <Row border padding className="h-28">
    <Card xs>Small</Card>
    <Card>Tall</Card>
    <Card xs>Small</Card>
  </Row>
  <Text fontSemibold>itemsBaseline</Text>
  <Row itemsBaseline border padding className="h-28">
    <Text sm>Small text</Text>
    <Text xl>Large text</Text>
    <Text>Default</Text>
  </Row>
  <Text fontSemibold>itemsStretch</Text>
  <Row itemsStretch border padding className="h-28">
    <Card xs>A</Card>
    <Card xs>B</Card>
    <Card xs>C</Card>
  </Row>
</Col>
```

## Wrap

Use `flexWrap` to allow items to wrap to the next line when they overflow.

```tsx demo
<Row flexWrap border padding className="max-w-md">
  <Card sm>Item 1</Card>
  <Card sm>Item 2</Card>
  <Card sm>Item 3</Card>
  <Card sm>Item 4</Card>
  <Card sm>Item 5</Card>
</Row>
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

Breakpoints are desktop-first and exclusive: `mobileStack` collapses to a column below 768px, `tabletStack` below 1024px, `laptopStack` below 1280px. The boundary pixel itself stays in the row layout. Combining several stack props resolves to the widest, so `mobileStack tabletStack` stacks below 1024px. `*Stack` only affects row-direction components: it emits `flex-col`, so it is a no-op on `Col`, `Stack`, `Container`, and `Section`, which are already columns.

A stacked `Row` keeps its default `itemsCenter`, so stacked children shrink to content width. Add `itemsStretch` for full-width stacked cards.

## Variants

Use `filled` or `outline` with appearance props for styled rows. Row uses `sharp` (no border-radius) by default: pair with `rounded` or `pill` for curved corners.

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

`divided` draws a 1px line in the divider color between the children, on the inline start of every child after the first, in place of the gap. The children bring their own padding. With `mobileStack`, `tabletStack` or `laptopStack` the lines turn horizontal below that width. The line goes on every child after the first in the markup, so a hidden first child leaves a line at the top, and a wrapping Row draws one at the start of each new line. `tabularNums` keeps the figures the same width. Needs `@vaneui/ui` 1.9.0 or later, and `Col`, `Stack` and the Grids take `divided` too.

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

A flex item does not shrink below its content's width, so a `Col` holding a long line in a Row pushes the row wider. `minW0` lets the Col shrink, and a `truncate` Text inside it ends in an ellipsis. In this message row, `flex1` also gives the Col the free width, so the time stays at the end. `Col`, `Stack`, `Card`, the Grids, `Section` and `Container` take `minW0` too. Needs `@vaneui/ui` 1.9.0 or later.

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

`glide` draws one pill for the [NavLink](/docs/basic-components/navlink)s that are direct children of the Row. The pill slides to the link under the pointer or keyboard focus and rests on the current one (`active`, or `aria-selected="true"`), in the tint each link would paint itself. With reduced motion it moves at once. A browser without CSS anchor positioning (before Safari 26 and Firefox 147) shows each link's own tint, as without `glide`. `glide` needs `@vaneui/ui` 1.8.6 or later, and `Col` takes it too.

```tsx demo
<Row as="nav" aria-label="Sections" glide flexWrap>
  <NavLink href="#sliding-pill-with-glide" active wFit>Overview</NavLink>
  <NavLink href="#sliding-pill-with-glide" wFit>Reviews</NavLink>
  <NavLink href="#sliding-pill-with-glide" wFit>Shipping</NavLink>
</Row>
```

## Shadow when the page scrolls

`scrollShadow` fades a drop shadow in over the first 32px of page scroll, so a sticky header lifts off the content under it. Give the header a surface such as `primary`, so content does not show through. `--scroll-shadow` sets the shadow. It uses CSS scroll-driven animations (Chrome 115, Safari 26, Firefox 159); a browser without them draws no scroll shadow. Needs `@vaneui/ui` 1.8.6 or later.

```tsx demo
<Row sticky primary scrollShadow padding justifyBetween className="z-10">
  <Text fontSemibold>Header</Text>
  <Button>Action</Button>
</Row>
```

## Fading the edges of a scrolling row

`scrollFade` masks the edges of a scroll box where more content is scrolled away, over `--scroll-fade-size` (1.5rem). A Row fades along the inline axis, so it needs a width limit and `overflowXAuto`. A Row that does not overflow does not fade, and a browser without scroll-driven animations shows no fade. Needs `@vaneui/ui` 1.8.6 or later. A scroll box with no link or control inside takes `tabIndex={0}`, so a keyboard can scroll it, with `role="region"` and an `aria-label` that name it.

```tsx demo
<Row scrollFade overflowXAuto tabIndex={0} role="region" aria-label="Teams" className="max-w-sm">
  <Badge noShrink>Design</Badge>
  <Badge noShrink>Engineering</Badge>
  <Badge noShrink>Marketing</Badge>
  <Badge noShrink>Support</Badge>
  <Badge noShrink>Finance</Badge>
  <Badge noShrink>Legal</Badge>
  <Badge noShrink>Operations</Badge>
</Row>
```

## As Link

Add `href` to render the Row as an `<a>` tag, useful for clickable list rows. A keyboard focus-visible outline auto-renders so the link is reachable via Tab; opt out with `noFocusVisible`.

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

See [Accessibility](/docs/foundations/accessibility) for what every screen needs.

## Frequently asked questions

### Why does `mobileStack` do nothing in my app?

With your own Tailwind build, the responsive props need the `@vaneui/ui/tokens` import. It registers the `mobile`, `tablet` and `desktop` breakpoints, and without it Tailwind emits no CSS for `mobileStack`, `tabletStack` or the hide and show props, with no build error. Add it next to `@vaneui/ui/vars` as shown in [CSS setup](/docs/getting-started/installation#css-setup). The prebuilt `@vaneui/ui/css` already contains it.

### How do I push one item to the end of a Row?

Give the item before it `flex1`, so that item takes the free width and everything after it moves to the end edge. For two groups, such as a title on the left and buttons on the right, use `justifyBetween` on a Row with two children, and wrap each group in its own `Row`. `justifyEnd` moves every child to the end.

### Why do the items in my Row overflow on a phone?

A Row keeps its children on one line, so when they need more width than the screen has, they run past its edge. Add `flexWrap` to let them wrap onto a new line, or `mobileStack` to stack them below 768px. A long token in a child `Text` (an email, a URL) wraps inside the row in browsers with `calc-size()` (Chrome 129, from `@vaneui/ui` 1.13.0); elsewhere add `breakAll` to that `Text`.
