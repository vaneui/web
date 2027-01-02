---
componentKey: card
importPath: 'import { Card } from "@vaneui/ui"'
since: 1.0.0
propsTables: Card=card.main, CardHeader=card.header, CardBody=card.body, CardFooter=card.footer
---

A Card is a bordered box for one thing, such as a product, a profile or a group of settings. Put a set of cards in a [Grid](/docs/layout-components/grid), so they all get the same width. For padding and spacing without a border, use [Stack](/docs/layout-components/stack). For a band across the whole page, use [Section](/docs/layout-components/section).

## Basic usage

A Card already has a border, rounded corners, padding and a gap between its children. Put a title, text and actions straight inside it.

```tsx demo
<Card>
  <Title>Invite your team</Title>
  <Text>Team members can see every project and leave comments.</Text>
  <Button filled>Invite members</Button>
</Card>
```

## Anatomy

There are two ways to build a Card:

- Put the content straight inside it, as above. The Card adds the padding and the gap. Use this for most cards.
- Split it into `CardHeader`, `CardBody` and `CardFooter`. Use this for a line under the title, a photo on top, or footers that line up across cards. Each part brings its own padding (see [Card with sub-components](#card-with-sub-components)).

```anatomy
card
```

## Card, Alert or Accordion: when content needs its own box

Use a Card for one object the reader sees as a unit. Use another component when the job is different:

- Rows inside one card that need a line between them: `divided` on a [Col](/docs/layout-components/col), or a [Divider](/docs/layout-components/divider). Do not put a Card around each row (see [Cards inside a Card](#cards-inside-a-card-app-frames-and-option-cards)).
- A message such as an error or a saved state: [Alert](/docs/basic-components/alert), which screen readers announce.
- Content the reader opens on demand: [Accordion](/docs/layout-components/accordion).
- A task the reader must finish or dismiss before going on: [Modal](/docs/overlay-components/modal).

## Sizes

Card has five sizes: `xs`, `sm`, `md` (default), `lg` and `xl`. The size sets the padding, the gap and the corners together. On tablets and phones the padding gets smaller by itself. To change only the gap, use `gapXs` to `gapXl`, or `noGap` for none.

```tsx demo
<Row flexWrap itemsStart>
  <Card xs>
    <Title xs>Extra small</Title>
    <Text xs>Tight content</Text>
  </Card>
  <Card sm>
    <Title sm>Small card</Title>
    <Text sm>Compact content</Text>
  </Card>
  <Card>
    <Title>Medium card</Title>
    <Text>Default size</Text>
  </Card>
  <Card lg>
    <Title lg>Large card</Title>
    <Text lg>More spacious</Text>
  </Card>
  <Card xl>
    <Title xl>Extra large</Title>
    <Text xl>Maximum room</Text>
  </Card>
</Row>
```

### Type sizes inside a Card

Text in a card is one step smaller than on the page: a `Title` is 18px and a `Text` is 14px. To make a number stand out, give it a size, such as `<Title xl>`. A `Modal`, a `Popup` and the content of an `Accordion` use the same sizes.

| Element in a Card | `xs` | `sm` | `md` (default) | `lg` | `xl` |
|---|---|---|---|---|---|
| `Title` | 14px | 16px | 18px | 20px | 24px |
| `Text`, `List`, `Blockquote` | 12px | 14px | 14px | 18px | 20px |

The smaller sizes also apply inside a `Col`, `Row`, `Stack` or `Grid` in the card. Some older browsers show page sizes there instead ([Browser support](/docs/reference/browser-support)).

## Appearances

The appearance prop sets the color: `primary` (default), `accent`, `secondary`, `tertiary`, `success`, `danger`, `warning` or `info`.

```tsx demo
<Row flexWrap>
  <Card>
    <Title>Primary</Title>
    <Text>Default</Text>
  </Card>
  <Card accent>
    <Title>Accent</Title>
    <Text>Highlight</Text>
  </Card>
  <Card secondary>
    <Title>Secondary</Title>
    <Text>Subtle styling</Text>
  </Card>
  <Card tertiary>
    <Title>Tertiary</Title>
    <Text>Quiet emphasis</Text>
  </Card>
  <Card success>
    <Title>Success</Title>
    <Text>Positive status</Text>
  </Card>
  <Card danger>
    <Title>Danger</Title>
    <Text>Error or alert</Text>
  </Card>
  <Card warning>
    <Title>Warning</Title>
    <Text>Caution</Text>
  </Card>
  <Card info>
    <Title>Info</Title>
    <Text>Informational</Text>
  </Card>
</Row>
```

## Variants

`outline` is the default. `filled` gives a solid background. `shadow` adds a drop shadow. Keep it for a card that floats or sticks above the page, such as one being dragged ([Elevation](/docs/foundations/elevation#keep-content-in-the-flow-flat)).

```tsx demo
<Row flexWrap>
  <Card>
    <Title>Outline</Title>
    <Text>Default: border only</Text>
  </Card>
  <Card filled>
    <Title>Filled</Title>
    <Text>Solid background</Text>
  </Card>
  <Card shadow>
    <Title>Shadow</Title>
    <Text>Only for a card above the page</Text>
  </Card>
</Row>
```

## Strong border for a selected card

`strongBorder` draws a strong border: blue on a default, `secondary` or `tertiary` Card, and a stronger shade of the card's color on the others. Use it to mark the selected option or the highlighted plan in a set of cards. It also shows on a `filled` Card.

```tsx demo
<Grid2>
  <Card>
    <Title>Starter</Title>
    <Text secondary>Default border</Text>
  </Card>
  <Card strongBorder>
    <Title>Team</Title>
    <Text secondary>strongBorder</Text>
  </Card>
  <Card accent strongBorder>
    <Title>Business</Title>
    <Text secondary>accent strongBorder</Text>
  </Card>
  <Card info filled strongBorder>
    <Title>Enterprise</Title>
    <Text>info filled strongBorder</Text>
  </Card>
</Grid2>
```

The prop changes only the border color. `Row`, `Col`, `Stack`, the Grids, `Container` and `Section` take it too. They have no border until you add `border` or a side prop such as `borderB`.

## Shadow sizes

`shadow` grows with the card's size. To pick the shadow yourself, use `shadowXs`, `shadowSm`, `shadowMd`, `shadowLg` or `shadowXl`. Set only one shadow prop at a time. A Card casts a deeper shadow than a Button with the same prop.

```tsx demo
<Row flexWrap>
  <Card sm shadowXs><Text sm>shadowXs</Text></Card>
  <Card sm shadowSm><Text sm>shadowSm</Text></Card>
  <Card sm shadowMd><Text sm>shadowMd</Text></Card>
  <Card sm shadowLg><Text sm>shadowLg</Text></Card>
  <Card sm shadowXl><Text sm>shadowXl</Text></Card>
</Row>
```

## Shapes

`squircle`, a soft and smooth corner, is the default. Use `rounded` for plain round corners, `pill` for fully rounded corners or `sharp` for none.

```tsx demo
<Row flexWrap>
  <Card>
    <Title>Squircle</Title>
    <Text>Default style</Text>
  </Card>
  <Card pill>
    <Title>Pill</Title>
    <Text>Fully rounded</Text>
  </Card>
  <Card sharp>
    <Title>Sharp</Title>
    <Text>No radius</Text>
  </Card>
</Row>
```

## Card with sub-components

Use `CardHeader`, `CardBody` and `CardFooter` to split a card into regions. With one of these parts inside, the Card has no padding of its own: each part brings it. For a dividing line, add `borderB` to the header or `borderT` to the footer.

```tsx demo
<Card>
  <CardHeader>
    <Title>Settings</Title>
    <Badge success filled>Active</Badge>
  </CardHeader>
  <CardBody>
    <Text>Configure your preferences below. The body grows to fill available space.</Text>
  </CardBody>
  <CardFooter>
    <Button secondary>Cancel</Button>
    <Button filled>Save</Button>
  </CardFooter>
</Card>
```

The parts must be direct children of the Card. A fragment or your own component that returns a part is fine. A part inside another element does not count, and the Card keeps its padding. `padding`, or a side such as `paddingY` or `paddingT`, set on the Card also gives it padding of its own.

## Responsive layout

A Card is a column. Add `row` to place its content side by side, and `tabletStack` or `mobileStack` to stack it again on smaller screens.

```tsx demo
<Card row tabletStack>
  <Col>
    <Title>Product image</Title>
    <Text secondary>Visual content area</Text>
  </Col>
  <Col>
    <Title>Product details</Title>
    <Text>This layout switches to column on tablets and below. Resize to see the effect.</Text>
  </Col>
</Card>
```

## Cards inside a Card: app frames and option cards

Do not wrap each row of a card in another Card. Each level adds a border and padding the reader does not need. Separate the rows with `divided` on a `Col`, a [Divider](/docs/layout-components/divider) or a heading:

```tsx demo
<Card>
  <Title>Account</Title>
  <Text>Manage the resources tied to your workspace.</Text>
  <Col divided tabularNums>
    <Row paddingY justifyBetween>
      <Text>Storage</Text>
      <Text secondary>4.2GB of 10GB used</Text>
    </Row>
    <Row paddingY justifyBetween>
      <Text>Members</Text>
      <Text secondary>3 active collaborators</Text>
    </Row>
  </Col>
</Card>
```

Cards inside a Card make sense in two cases:

- An app frame: one outer `<Card as="main">` that holds all the cards of the screen.
- A set of things the reader picks or opens, such as the plans under [Strong border for a selected card](#strong-border-for-a-selected-card).

A `Row` or `Col` of cards inside a Card keeps the same gap as on the page. See [Spacing and layout](/docs/foundations/spacing-and-layout#grouping-without-nesting-cards).

## As link

Add `href` to make the whole card a link. It renders as an `<a>`, changes color on hover and shows a focus ring from the keyboard. `noFocusVisible` leaves the browser's own focus ring instead.

Do not put a `Button`, `Link` or field inside a link card: one click would trigger both. For a card with its own actions, leave out `href`, put a `Link` in the title and place the `Button` beside it.

```tsx demo
<Row flexWrap>
  <Card href="#as-link" filled>
    <Title>Services</Title>
    <Text>What the team builds for clients</Text>
  </Card>
  <Card href="#as-link" secondary filled>
    <Title>Pricing</Title>
    <Text>View our plans</Text>
  </Card>
  <Card href="https://github.com" target="_blank" rel="noopener noreferrer">
    <Title>Source on GitHub</Title>
    <Text>Opens in a new tab</Text>
  </Card>
</Row>
```

## Next.js Link integration

Use the `as` prop to render the card as a Next.js `Link` for client-side navigation.

```tsx
import Link from 'next/link';
import { Card, Title, Text } from '@vaneui/ui';

<Card href="/docs" as={Link}>
  <Title>Documentation</Title>
  <Text>Browse component guides and API reference.</Text>
</Card>
```

In a Server Component, see [Client-side links with next/link](/docs/getting-started/nextjs#client-side-links-with-next-link).

## Scroll shadow and edge fade

`scrollShadow` adds a drop shadow as the page starts to scroll, so a sticky Card stands out from the content under it. `scrollFade` fades the edge of a scrolling Card where more content is hidden. It needs a height and `overflowYAuto`. Where the browser cannot do these effects, the Card looks as it does without them ([Browser support](/docs/reference/browser-support)).

If there is no link or button inside a scrolling Card, add `tabIndex={0}`, `role="region"` and an `aria-label` yourself, so that people can scroll it with the keyboard. The `h-40` class below needs [your own Tailwind build](/docs/getting-started/installation#css-setup).

```tsx demo
<Grid2>
  <Card scrollFade overflowYAuto tabIndex={0} role="region" aria-label="Lines" className="h-40">
    <Text>Line 1</Text>
    <Text>Line 2</Text>
    <Text>Line 3</Text>
    <Text>Line 4</Text>
    <Text>Line 5</Text>
    <Text>Line 6</Text>
    <Text>Line 7</Text>
    <Text>Line 8</Text>
  </Card>
</Grid2>
```

## Equal-width digits and narrow cards

`tabularNums` gives every digit in the card the same width, so figures line up and a live counter does not shift. `minW0` lets a Card in a flex row shrink below its content instead of pushing the row wider.

```tsx demo
<Card tabularNums>
  <Text sm secondary>Open tickets</Text>
  <Title>1,284</Title>
</Card>
```

## Card do and don't

**Do:** pass `href` when the whole card goes to one place.

**Don't:** put `onClick` on a Card to navigate. A `<div>` takes no keyboard focus, does nothing on Enter and is not announced as a link.

**Do:** keep cards on the page flat, set apart by their border and the gap.

**Don't:** add `shadow` to every card in a grid. A shadow says that a card floats above the others.

**Do:** use a `Col` to group content inside a Card, and at most one `filled` Button per Card.

**Don't:** put a `Stack` in a Card, which doubles the padding. Don't put two `filled` Buttons in one footer ([Principles](/docs/foundations/principles#one-focal-point-per-region)).

## Card keyboard and screen reader support

A Card renders a `<div>` with no role and handles no keys. Tab moves through the links and controls inside it in markup order.

With `href` it renders an `<a>`: Tab reaches it, Enter follows it, and a screen reader reads all the text inside as the link's name. In development, VaneUI warns when a link card holds a button, a link or a field.

What you add:

- A heading in each Card (`Title`), so screen reader users can move from card to card.
- Short text in a link card: a title and one line, since every word becomes part of the link's name.
- `as="article"` for a card that stands on its own, such as a post, and `as="main"` for an app frame card.
- `tabIndex={0}`, `role="region"` and an `aria-label` on a Card that scrolls with nothing focusable inside, as under [Scroll shadow and edge fade](#scroll-shadow-and-edge-fade).

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

Set app-wide Card defaults with `ThemeProvider`'s `themeDefaults`:

```tsx demo
<ThemeProvider themeDefaults={{
  card: { main: { sm: true } },
}}>
  <Card>Every Card in this provider is sm</Card>
</ThemeProvider>
```

## Frequently asked questions

### Why are the cards in my Row different heights?

A Row centers its children vertically, so each Card is as tall as its own content. Put the cards in a [Grid](/docs/layout-components/grid) such as `Grid3`, which makes the cards in a row the same height and width. Or add `itemsStretch` to the Row.

### How do I line up the footers of cards with different content?

Build each card from `CardBody` and `CardFooter`, and put the cards in a Grid. The Grid makes the cards in a row equally tall, and `CardBody` grows to fill the spare height. Each footer then sits at the bottom edge. See [Card with sub-components](#card-with-sub-components).

### Why does a Button in a filled Card keep its own colors?

An outline or `filled` Button keeps its own colors on any Card, while `Text`, `Title` and a `ghost` Button take the text color of the Card. Give the Button an appearance and variant that read well on the fill, such as `<Button secondary filled>` on a `filled` Card. [Which components set vs. inherit](/docs/customization/variant-inheritance#which-components-set-vs-inherit) lists both groups.
