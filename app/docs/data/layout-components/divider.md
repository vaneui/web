---
componentKey: divider
importPath: 'import { Divider } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/divider/Divider.tsx
since: 1.0.0
---

Use Divider between items that share one surface, such as groups of controls or the rows of a card. It renders a `<div>` with `role="separator"` and an `aria-orientation` that follows the `vertical` prop, so assistive technology reads the line as a separator. Inside a [Menu](/docs/overlay-components/menu), a Divider takes its size and spacing from the menu; to split a page into bands with different backgrounds, use [Section](/docs/layout-components/section) instead.

## Basic usage

A 1px horizontal line between two groups, such as the items of an order and their total.

```tsx demo
<Col tabularNums>
  <Row justifyBetween>
    <Text>Subtotal</Text>
    <Text>$48.00</Text>
  </Row>
  <Row justifyBetween>
    <Text>Shipping</Text>
    <Text>$6.00</Text>
  </Row>
  <Divider />
  <Row justifyBetween>
    <Text fontSemibold>Total</Text>
    <Text fontSemibold>$54.00</Text>
  </Row>
</Col>
```

## Divider, divided or a border: choosing a separator

A Divider is one line between two groups on one surface: the groups of a menu, the summary and the details in a Card, two blocks of a settings page. Space often groups well enough on its own, and a line marks the step to a new group. Reach for something else when the job is different:

- A line between every row of a list: `divided` on a [Col](/docs/layout-components/col#lines-between-children-with-divided), `Row` or `Stack`, which needs no element per line.
- A line under the header or above the footer of a Card: `borderB` on `CardHeader` or `borderT` on `CardFooter` ([Card with sub-components](/docs/layout-components/card#card-with-sub-components)).
- A break between page bands with different backgrounds: [Section](/docs/layout-components/section).

## Sizes

Sizes (`xs`, `sm`, `md`, `lg`, `xl`) drive the per-size vertical padding via `--py-unit`. The line itself stays one pixel; pass `padding` to make the surrounding spacing visible.

```tsx demo
<Col lg>
  <div>
    <Text fontSemibold>Divider xs</Text>
    <Divider xs padding />
    <Text>Content after xs divider</Text>
  </div>
  <div>
    <Text fontSemibold>Divider sm</Text>
    <Divider sm padding />
    <Text>Content after sm divider</Text>
  </div>
  <div>
    <Text fontSemibold>Divider md (default)</Text>
    <Divider padding />
    <Text>Content after md divider</Text>
  </div>
  <div>
    <Text fontSemibold>Divider lg</Text>
    <Divider lg padding />
    <Text>Content after lg divider</Text>
  </div>
  <div>
    <Text fontSemibold>Divider xl</Text>
    <Divider xl padding />
    <Text>Content after xl divider</Text>
  </div>
</Col>
```

## Appearances

Dividers use `inheritAppearance` by default. Pass an explicit appearance for a colored line.

```tsx demo
<Col lg>
  <div>
    <Text fontSemibold>Divider primary</Text>
    <Divider primary />
    <Text>Content after primary divider</Text>
  </div>
  <div>
    <Text fontSemibold>Divider accent</Text>
    <Divider accent />
    <Text>Content after accent divider</Text>
  </div>
  <div>
    <Text fontSemibold>Divider secondary</Text>
    <Divider secondary />
    <Text>Content after secondary divider</Text>
  </div>
  <div>
    <Text fontSemibold>Divider tertiary</Text>
    <Divider tertiary />
    <Text>Content after tertiary divider</Text>
  </div>
  <div>
    <Text fontSemibold>Divider success</Text>
    <Divider success />
    <Text>Content after success divider</Text>
  </div>
  <div>
    <Text fontSemibold>Divider danger</Text>
    <Divider danger />
    <Text>Content after danger divider</Text>
  </div>
  <div>
    <Text fontSemibold>Divider warning</Text>
    <Divider warning />
    <Text>Content after warning divider</Text>
  </div>
</Col>
```

## Variants

`filled` paints the line with a translucent light scrim (`--color-divider-filled`), the same for every appearance, so it reads on a filled surface.

```tsx demo
<Row flexWrap>
  <Card primary filled>
    <Text>Above</Text>
    <Divider filled />
    <Text>Below</Text>
  </Card>
  <Card success filled>
    <Text>Above</Text>
    <Divider filled />
    <Text>Below</Text>
  </Card>
</Row>
```

## Vertical divider

Pass `vertical` to render a vertical separator. Useful for inline navigation or toolbars; place it inside a `Row` so it can stretch to the row's height.

```tsx demo
<Row className="h-10">
  <Text>Home</Text>
  <Divider vertical />
  <Text>About</Text>
  <Divider vertical />
  <Text>Contact</Text>
</Row>
```

## A divider that fills a row

`flex1` makes a horizontal Divider take the free room in a `Row`, for a line after a date heading or between a label and its value (from `@vaneui/ui` 1.12.1). Give the label `noShrink` so the line never squeezes it.

```tsx demo
<Row>
  <Text sm secondary noShrink>12 December</Text>
  <Divider flex1 />
</Row>
```

## Separating list items

Use `Divider` between items in a `Stack` or `Col` to group related rows. For a line between every row, `divided` on the `Stack` or `Col` draws the same lines with no element per line (see [Col](/docs/layout-components/col#lines-between-children-with-divided)).

```tsx demo
<Stack tabularNums>
  <Row justifyBetween>
    <Text fontSemibold>Plan</Text>
    <Text>Pro</Text>
  </Row>
  <Divider />
  <Row justifyBetween>
    <Text fontSemibold>Seats</Text>
    <Text>12</Text>
  </Row>
  <Divider />
  <Row justifyBetween>
    <Text fontSemibold>Renews</Text>
    <Text>May 2026</Text>
  </Row>
</Stack>
```

## Separating content blocks

Dividers also work as section breaks between larger blocks of content.

```tsx demo
<Col lg>
  <div>
    <Text fontSemibold lg>Block 1</Text>
    <Text>The first block introduces the topic and sets context for the sections that follow.</Text>
  </div>
  <Divider />
  <div>
    <Text fontSemibold lg>Block 2</Text>
    <Text>The second block expands on the idea, with the divider providing a clear visual break.</Text>
  </div>
  <Divider />
  <div>
    <Text fontSemibold lg>Block 3</Text>
    <Text>The third block closes out the sequence, demonstrating consistent rhythm throughout.</Text>
  </div>
</Col>
```

## Divider do and don't

**Do:** put a Divider between groups, and space between the items of a group.

**Don't:** put a Divider after every row, because the lines stop marking groups and a screen reader can announce a separator for each one; use `divided` for row lines.

**Do:** add `aria-hidden="true"` to a vertical Divider between links or Badges that already sit in a named group, such as a `nav`.

**Don't:** leave the separator role on a purely visual line between links, because a screen reader can read "separator" between every link.

**Do:** use `filled` on a filled surface, and the inherited color elsewhere.

**Don't:** color a Divider with a status appearance for decoration, because a status color tells the reader something happened ([Color](/docs/foundations/color#pick-an-appearance-for-what-it-means)).

## Divider keyboard and screen reader support

A Divider renders `<div role="separator">` with `aria-orientation="horizontal"`, or `"vertical"` when you pass `vertical`. It takes no focus and handles no keys: a separator that cannot be focused is a static boundary, which a screen reader announces as it reads past it. Props you pass win over these attributes, so `aria-hidden="true"` hides a decorative line from assistive technology.

What you add: headings for structure a reader must find. A line marks where one group ends but names nothing, and screen reader users find the parts of a page by their headings. See [Accessibility](/docs/foundations/accessibility) for what every screen needs.

## Frequently asked questions

### Should every row of a list get its own Divider?

No. Set `divided` on the Col, Row or Stack that holds the rows. It draws the same lines in place of the gap, without an extra element or a separator role between items. Keep Divider for the step from one group to the next, such as between a summary and its details.

### Why does my vertical Divider not show?

A vertical Divider is as tall as its container, so it needs a parent with a height to fill. A Row centers its items by default and sizes itself to its content, which can leave the line with no height. Put the Divider in a Row and give that Row a height, as the toolbar example does.

### How do I keep a decorative line away from screen readers?

Add `aria-hidden="true"` to the Divider. By default it renders `role="separator"`, which assistive technology announces as it reads past. Hide the line when it only decorates, such as between links in a named `nav`, and keep the role when it marks a real boundary between groups of content.
