---
componentKey: card
importPath: 'import { Card } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/card/Card.tsx
since: 1.0.0
propsTables: Card=card.main, CardHeader=card.header, CardBody=card.body, CardFooter=card.footer
---

Use a Card for one self-contained unit of content, such as a product, a profile or a group of settings, that should read as its own panel. A set of cards usually goes in a [Grid](/docs/layout-components/grid), so each card gets the same column width. When the content needs padding and spacing but no border, use [Stack](/docs/layout-components/stack); for a full-width band with its own background, use [Section](/docs/layout-components/section).

## Basic usage

`md`, `primary`, `outline`, `squircle`, `border`, `padding`, `gap`, `flex`, and `column` are all defaults, so a bare Card needs none of them. A `md` Card has a 16px gap between its children.

```tsx demo
<Card>
  <Title>Invite your team</Title>
  <Text>Team members can see every project and leave comments.</Text>
  <Button filled>Invite members</Button>
</Card>
```

## Anatomy

A Card built from parts stacks a header, a body and a footer on one bordered surface.

```anatomy
card
```

## Card, Alert or Accordion: when content needs its own surface

A Card is a surface for one object the reader treats as a unit: a product, a profile, a plan, a group of settings. Its border and padding set it apart from the page, and a Grid of Cards lines several up. Reach for another component when the job is different:

- Rows inside one card that need separating: `divided` on a [Col](/docs/layout-components/col), or a [Divider](/docs/layout-components/divider), not a Card around each row (see [Cards inside a Card](#cards-inside-a-card-app-frames-and-option-cards)).
- A message about the page or a task, such as an error or a saved state: [Alert](/docs/basic-components/alert), which is a live region a screen reader announces.
- Content the reader opens on demand: [Accordion](/docs/layout-components/accordion).
- A task that must be finished or dismissed before the page goes on: [Modal](/docs/overlay-components/modal).

## Sizes

Cards come in different sizes: `xs`, `sm`, `md` (default), `lg`, `xl`. Size also scales padding, gap, and border-radius. From `xs` to `xl` a Card pads 12, 16, 24, 32 and 40px on a desktop, 12, 16, 20, 24 and 32px below 1024px and 8, 12, 16, 20 and 24px below 768px, and its corners are 8, 10, 12, 14 and 16px at the `rounded` radius. The default squircle is drawn at [2.4 times it](/docs/customization/css-variables#corner-radius-for-the-whole-library) where the browser supports `corner-shape`, so there it is 28.8px at `md`. A `Modal` and the parts of both (`CardHeader`, `CardBody`, `CardFooter` and the Modal versions) pad on the same curve.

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

A card reads one step smaller than the page (a `Modal`, a `Popup` and an `Accordion`'s content use the same scale). A `Title` placed in the Card, in one of its parts or in a `Col`, `Stack`, `Row` or `Grid` wrapper there, at any depth, runs 14, 16, 18, 20 and 24px from `xs` to `xl`, 18px by default, at every screen width. An unsized `Text`, `List` or `Blockquote` there is 14px, the size of `<Text sm>`. One with `xs`, `sm`, `lg` or `xl` keeps its size, so give a figure that should stand out a larger size (`<Title xl>` for a 24px stat). Text placed straight in the Card, without a `Text`, is 14px too, since 1.10 (it kept the page size before). Before `@vaneui/ui` 1.8.3 a Title in a Card was 24px and a Text 16px, the sizes of page headings and page copy. Before 1.8.6 the sizes reached only four wrappers deep, and a browser without `@scope` (before Safari 17.4 and Firefox 146) shows the page sizes inside wrappers.

| Element in a Card | `xs` | `sm` | `md` (default) | `lg` | `xl` |
|---|---|---|---|---|---|
| `Title` | 14px | 16px | 18px | 20px | 24px |
| `Text`, `List`, `Blockquote` | 12px | 14px | 14px | 18px | 20px |

## Appearances

Cards support color appearances: `primary` (default), `accent`, `secondary`, `tertiary`, `success`, `danger`, `warning`, `info`.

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

`outline` is the default. Use `filled` for solid backgrounds. `shadow` adds a drop shadow, which belongs on a card that floats or sticks above the page, such as one being dragged. A card in the page flow stays flat and keeps its border ([Elevation](/docs/foundations/elevation#keep-content-in-the-flow-flat)).

```tsx demo
<Row flexWrap>
  <Card>
    <Title>Outline</Title>
    <Text>Default: border only</Text>
  </Card>
  <Card filled>
    <Title filled>Filled</Title>
    <Text filled>Solid background</Text>
  </Card>
  <Card shadow>
    <Title>Shadow</Title>
    <Text>Only for a card above the page</Text>
  </Card>
</Row>
```

## Strong border for a selected card

`strongBorder` paints the border in the appearance's strong color, the one its focus ring uses, instead of the soft border tint. Use it to mark a selected option or a highlighted plan in a set of cards. A `filled` Card, whose border is otherwise transparent, shows the strong border too.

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
    <Title filled>Enterprise</Title>
    <Text filled>info filled strongBorder</Text>
  </Card>
</Grid2>
```

`strongBorder` changes the color only, so it shows wherever the component already draws a border. The same prop works on `Row`, `Col`, `Stack`, `Grid2` to `Grid6`, `Container` and `Section`, which draw no border until you add `border` or a side prop such as `borderB`. It needs `@vaneui/ui` 1.4.5 or later.

## Shadow sizes

`shadow` follows the card's size, so an `lg` Card casts a larger shadow than an `sm` one. `shadowXs`, `shadowSm`, `shadowMd`, `shadowLg` and `shadowXl` fix the shadow size whatever the card's size. Card uses the deeper layout shadow ramp; UI components such as Button take the same props on their compact ramp.

```tsx demo
<Row flexWrap>
  <Card sm shadowXs><Text sm>shadowXs</Text></Card>
  <Card sm shadowSm><Text sm>shadowSm</Text></Card>
  <Card sm shadowMd><Text sm>shadowMd</Text></Card>
  <Card sm shadowLg><Text sm>shadowLg</Text></Card>
  <Card sm shadowXl><Text sm>shadowXl</Text></Card>
</Row>
```

The shadow props share one category with `shadow` and `noShadow`, so set one of them at a time. The fixed sizes need `@vaneui/ui` 1.4.5 or later.

## Shapes

`squircle` is the default. Use `rounded` for plain round corners, `pill` for fully rounded corners or `sharp` for none.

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

Use `CardHeader`, `CardBody`, and `CardFooter` to give a card explicit structural regions. When any sub-component is present the parent Card switches to compound mode and the sub-components own padding. The parts meet one inset apart: the body keeps its padding, the header drops its bottom padding, the footer drops its top padding, and the Card puts no gap between them. For a divider, add `borderB` to the header or `borderT` to the footer. A part with a line, and a `filled` part, keeps its padding on that side.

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

A part counts when it renders as the Card's direct child: written in the Card's JSX, inside a fragment, behind `memo()`, returned by your own component or rendered from a Server Component. A part nested inside another element does not count, and the Card keeps its own padding. An explicit `padding`, `paddingX` or `paddingY` on the Card keeps its inset next to the parts. Before `@vaneui/ui` 1.6.0, only a part written directly in the Card's JSX switched the Card to compound mode.

## Responsive layout

Use `row` for horizontal layout and `mobileStack` or `tabletStack` to switch to column on smaller screens.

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

Do not put a bordered Card inside a Card to group rows. Each level adds a border, padding and a corner, and the inner card claims a layer of its own that the reader does not need. Separate the rows of one card with `divided` on a `Col`, a [Divider](/docs/layout-components/divider) or a heading:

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

A Card may hold Cards in two cases. The first is the app frame: a `<Card as="main">` that holds the page's cards. The second is a set of objects the reader picks or opens, such as option cards or a quoted message, where each inner Card is a thing of its own (the plans under [Strong border for a selected card](#strong-border-for-a-selected-card) show such a set). Inside a Card, a `Row` or `Col` that holds Cards keeps the page gap, so the cards of a frame sit as far apart as on a page. See [Spacing and layout](/docs/foundations/spacing-and-layout#grouping-without-nesting-cards).

## As Link

Add `href` to make the card a clickable link. The card automatically renders as an `<a>` tag when `href` is provided, ensuring valid HTML. When `href` is set, the card gains a keyboard focus-visible outline in its appearance's focus color and tints on hover. Opt out of the outline with `noFocusVisible`.

The whole card becomes one link, so don't put a `Button`, `Link` or field inside it: one click would trigger both, and the link's accessible name would swallow the card's text (a development build warns). For a card with its own actions, render the card without `href`, put a `Link` in its title, and keep the `Button` beside it.

```tsx demo
<Row flexWrap>
  <Card href="#as-link" filled>
    <Title filled>Services</Title>
    <Text filled>What the team builds for clients</Text>
  </Card>
  <Card href="#as-link" secondary filled>
    <Title secondary filled>Pricing</Title>
    <Text secondary filled>View our plans</Text>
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

## Scroll shadow and edge fade

`scrollShadow` fades a drop shadow in over the first 32px of page scroll, so a sticky Card lifts off the content under it; the Card keeps its own shadow at the top. `scrollFade` masks the edges of a scrolling Card where more content is scrolled away, and the Card needs a height and `overflowYAuto`. The fade masks the surface too, so the page shows through at a faded edge, while the border, shadow and focus outline stay. Both use CSS scroll-driven animations (Chrome 115, Safari 26, Firefox 159); a browser without them renders the Card as without the props. Both need `@vaneui/ui` 1.8.6 or later. A scroll box with no link or control inside takes `tabIndex={0}`, so a keyboard can scroll it, with `role="region"` and an `aria-label` that name it.

```tsx demo
<Card scrollFade overflowYAuto tabIndex={0} role="region" aria-label="Lines" className="h-40 w-64 max-w-full">
  <Text>Line 1</Text>
  <Text>Line 2</Text>
  <Text>Line 3</Text>
  <Text>Line 4</Text>
  <Text>Line 5</Text>
  <Text>Line 6</Text>
  <Text>Line 7</Text>
  <Text>Line 8</Text>
</Card>
```

## Equal-width digits and narrow cards

`tabularNums` gives every digit the same width, and the setting is inherited, so `<Card tabularNums>` keeps the figures inside it aligned and a counter that updates in place does not shift. `minW0` lets a Card in a flex row shrink below its content instead of pushing the row wider. Both need `@vaneui/ui` 1.9.0 or later.

```tsx demo
<Card tabularNums>
  <Text sm secondary>Open tickets</Text>
  <Title>1,284</Title>
</Card>
```

## Card do and don't

**Do:** pass `href` when the whole card goes to one place, so it renders an `<a>`.

**Don't:** put `onClick` on a Card to navigate, because a `<div>` takes no keyboard focus, does nothing on Enter and is not announced as a link.

**Do:** keep cards in the page flow flat, set apart by their border and the gap.

**Don't:** add `shadow` to every card in a grid, because a shadow says the card floats, and nothing is left to mean "above".

**Do:** use a `Col` around content inside a Card, and one `filled` Button per Card, since the Card is one region.

**Don't:** put a `Stack` in a Card, which doubles the inset, or two `filled` Buttons in one card footer, which gives the reader two starting points ([Principles](/docs/foundations/principles#one-focal-point-per-region)).

## Card keyboard and screen reader support

A Card renders a `<div>` with no role and handles no keys, so Tab moves through the links and controls inside it in markup order. With `href` it renders an `<a>`: Tab reaches it, Enter follows it, a focus ring shows from the keyboard, and a screen reader reads all the text inside as the link's name. In a development build, VaneUI warns when a Card with `href` holds a button, a link, a field or another focusable element.

What you add:

- A heading in each Card (`Title`), so screen reader users can move from card to card by heading.
- A short link card: a title and one line, since every word in it becomes part of the link's name.
- `as="article"` for a card that stands on its own, such as a post or a comment, and `as="main"` for an app frame card.
- `tabIndex={0}`, `role="region"` and an `aria-label` on a Card that scrolls with nothing focusable inside, as under [Scroll shadow and edge fade](#scroll-shadow-and-edge-fade).

See [Accessibility](/docs/foundations/accessibility) for what every screen needs.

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

A Row centers its children on the cross axis (`itemsCenter` is a default), so each Card is as tall as its own content. Put the cards in a [Grid](/docs/layout-components/grid) such as `Grid3`, whose cells stretch to the height of the tallest one in their row, or add `itemsStretch` to the Row. A Grid also gives every card the same width.

### How do I line up the footers of cards with different content?

Build each card from `CardBody` and `CardFooter`, and put the cards in a Grid. The Grid stretches every card in a row to the same height, and `CardBody` grows to fill the height the card has left, so each `CardFooter` sits at the bottom edge whatever the length of the text above it. The parts are described under [Card with sub-components](#card-with-sub-components).

### Why does a Button in a filled Card keep its own colors?

Button paints its own colors: its default `primary` `outline` palette stays the same on any surface, while `Text` and `Title` take the colors of the Card. Give the Button an appearance and variant that read on the fill, for example `<Button secondary filled>` on a `filled primary` Card. [Which components set vs. inherit](/docs/customization/variant-inheritance#which-components-set-vs-inherit) lists both groups.
