---
componentKey: badge
importPath: 'import { Badge } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/badge/Badge.tsx
since: 0.9.0
---

Badge adds a short label, such as an unread count, "Live" or "Pro", next to a title or inside a [NavLink](/docs/basic-components/navlink). It renders a `<span>` whose text stays on one line, and switches to `<a>` when `href` is set.

## Basic usage

Badge highlights a short piece of information such as a count or status, next to the thing it describes. Badge defaults to `sm`, `secondary`, `outline`, `pill`, and `fontMedium` in normal case. A `secondary` outline Badge is ink text on a gray fill with no ring, and a status outline Badge is a tint with its text.

```tsx demo
<Row>
  <Text>Invoice 1042</Text>
  <Badge success>Paid</Badge>
</Row>
```

## When a Badge fits and when a Chip does

Use Badge for a short status or count that the reader reads and does not act on: "Paid", "Past due", "Beta", "12". Choose another component when:

- The token is one of a set of values the reader scans or filters by, such as the tags on an article: use a [Chip](/docs/basic-components/chip).
- A click on it runs an action: use a [Button](/docs/basic-components/button), or a [clickable Chip](/docs/basic-components/chip#clickable-chips).
- The message needs a sentence, or asks the reader to act: use an [Alert](/docs/basic-components/alert).
- The words are a match or a change inside running text: use [Mark](/docs/basic-components/mark).

## Sizes

Badges come in five sizes: `xs`, `sm` (default), `md`, `lg`, `xl`. The heights are 16, 20, 24, 28 and 32px from `xs` to `xl`, so the default has 12px text and is 20px tall. The text is 11, 12, 14, 16 and 18px, the same as a Chip of each height. At every size the text is centered by the height of its capital letters. It sits in a `<span class="vane-text-run">`, which [How Button centers its label](/docs/basic-components/button#how-button-centers-its-label) explains.

```tsx demo
<Row flexWrap>
  <Badge xs>xs</Badge>
  <Badge>sm</Badge>
  <Badge md>md</Badge>
  <Badge lg>lg</Badge>
  <Badge xl>xl</Badge>
</Row>
```

## Appearances

Each `appearance` prop maps to a semantic color from the active theme. `secondary` is the default.

```tsx demo
<Row flexWrap>
  <Badge primary>primary</Badge>
  <Badge accent>accent</Badge>
  <Badge>secondary</Badge>
  <Badge tertiary>tertiary</Badge>
  <Badge success>success</Badge>
  <Badge danger>danger</Badge>
  <Badge warning>warning</Badge>
  <Badge info>info</Badge>
  <Badge inheritAppearance>inheritAppearance</Badge>
</Row>
```

## Variants

Badges can be styled as `filled`, `outline` (default), or `ghost`.

```tsx demo
<Col>
  <Row flexWrap>
    <Badge filled primary>primary</Badge>
    <Badge filled accent>accent</Badge>
    <Badge filled secondary>secondary</Badge>
  </Row>
  <Row flexWrap>
    <Badge outline primary>primary</Badge>
    <Badge outline accent>accent</Badge>
    <Badge outline secondary>secondary</Badge>
  </Row>
  <Row flexWrap>
    <Badge ghost primary>primary</Badge>
    <Badge ghost accent>accent</Badge>
    <Badge ghost secondary>secondary</Badge>
  </Row>
</Col>
```

## Shapes

Badge supports four shapes: `squircle`, `rounded`, `pill` (default), and `sharp`.

```tsx demo
<Row flexWrap>
  <Badge pill>Pro</Badge>
  <Badge sharp>Pro</Badge>
  <Badge rounded>Pro</Badge>
  <Badge squircle>Pro</Badge>
</Row>
```

## Font weights

`fontMedium` is the default, and the other weight props override it.

```tsx demo
<Row flexWrap>
  <Badge fontNormal>Premium</Badge>
  <Badge fontMedium>Premium</Badge>
  <Badge fontSemibold>Premium</Badge>
  <Badge fontBold>Premium</Badge>
</Row>
```

## Status dot

`dot` draws a small dot before the text, in the text color, for a status such as online, away or failing. With no text, the badge itself becomes the dot: an outline or ghost dot takes the text color and a filled one keeps its fill. A dot without text gets `role="img"` when you give it an `aria-label`, so a screen reader reads the status, but on screen it still shows the status by color alone. Keep the word with the dot, as below. From `xs` to `xl` the dot is 6, 6, 7, 8 and 9px before the text, and 7, 8, 9, 10 and 11px on its own. `dot` needs `@vaneui/ui` 1.8.0 or later.

```tsx demo
<Row flexWrap>
  <Badge success dot>Online</Badge>
  <Badge warning dot>Away</Badge>
  <Badge danger filled dot>Failing</Badge>
</Row>
```

## Counts with tabularNums

`tabularNums` gives every digit the same width, so a count badge that updates in place keeps its size from one number to the next. Needs `@vaneui/ui` 1.9.0 or later.

```tsx demo
<Row flexWrap>
  <Badge tabularNums>1,111</Badge>
  <Badge tabularNums>8,888</Badge>
</Row>
```

## As Link

Pass `href` to render the badge as an `<a>`, useful for clickable status labels. When `href` is set, the badge gains a keyboard focus-visible outline by default (opt out with `noFocusVisible`).

```tsx demo
<Row flexWrap>
  <Badge href="#">Status</Badge>
  <Badge href="#" success filled>Live</Badge>
  <Badge href="#" warning>Pending</Badge>
</Row>
```

## Status badges in context

A status Badge can sit at the end of a Card's title row.

```tsx demo
<Card>
  <Row justifyBetween>
    <Title>Production deploy</Title>
    <Badge success filled>Live</Badge>
  </Row>
  <Text>Build #1284 promoted to production 2 minutes ago.</Text>
</Card>
```

## Badge do and don't

**Do:** write one or two words in sentence case, and use the same word for the same state on every screen: "Past due" everywhere, not "Late" on one page.

**Don't:** set a status in capitals with `uppercase`, or write a sentence in a Badge. Capitals are slower to read, and a Badge keeps its text on one line, so a long label pushes past a narrow column.

**Do:** keep the neutral default for a label that is not a status, such as "Beta" or "Pro", and save `success`, `warning`, `danger` and `info` for a real status.

```tsx demo
<Row>
  <Title>Usage reports</Title>
  <Badge>Beta</Badge>
</Row>
```

**Don't:** color a label that has no status. A red "Beta" reads as an error.

```tsx
<Row>
  <Title>Usage reports</Title>
  <Badge danger filled>Beta</Badge>
</Row>
```

**Do:** pair a status color with its word: `<Badge danger dot>Overdue</Badge>`.

**Don't:** show a dot alone (`<Badge danger dot aria-label="Overdue" />`): the label names it for a screen reader, but a sighted reader still gets the status from its color alone (see [Color](/docs/foundations/color#status-needs-a-word-or-an-icon)).

## Badge keyboard and screen reader support

Badge renders a `<span>`, which has no role, takes no focus and handles no keys. A screen reader reads its text as part of the line around it and says nothing about its color, so the word carries the status.

- The `dot` is drawn in CSS and is not read. A dot-only Badge with an `aria-label` or `aria-labelledby` gets `role="img"`; without one it says nothing.
- With `href`, Badge renders an `<a>`: Tab reaches it, Enter follows it, and a focus ring shows on keyboard focus. At the default `sm` it is 20px tall, under the 24px target size, so keep space around it or use `md`.
- With only `onClick`, it stays a `<span>` that the keyboard cannot reach, as [Can I make a Badge clickable?](#can-i-make-a-badge-clickable) explains.

What you add: the status word; an `aria-label` on a dot-only Badge; and an announcement when a Badge changes while the reader is on the screen, such as a deploy that turns from "Building" to "Live". A Badge is not a live region, so say the change in a `polite` [Alert](/docs/basic-components/alert). The checklist for every component is on the [Accessibility](/docs/foundations/accessibility#accessibility-checklist-by-component) page.

## Customizing

Set app-wide Badge defaults with `ThemeProvider`'s `themeDefaults`:

```tsx demo
<ThemeProvider themeDefaults={{
  badge: { success: true, filled: true },
}}>
  <Badge>Live</Badge>
</ThemeProvider>
```

## Frequently asked questions

### Why is my Badge gray?

Badge defaults to the `secondary` appearance, a neutral gray, so a bare Badge reads as a plain label. Name the status with an appearance prop such as `success`, `warning` or `danger`, and add `filled` for a solid fill: `<Badge success filled>Live</Badge>`. To change the default across an app, set it once on `ThemeProvider`, as [Customizing](#customizing) shows.

### Can I make a Badge clickable?

Give it an `href`, and it renders an `<a>` with a keyboard focus outline. A Badge with only `onClick` stays a plain `<span>`: it gets no role, no tab stop and no keyboard activation, so keyboard users cannot reach it. For a token that runs an action, use a [Chip](/docs/basic-components/chip#clickable-chips), which takes button semantics from `onClick`, or a [Button](/docs/basic-components/button).

### Why doesn't a Badge take the color of the Card it sits in?

Badge paints its own colors. It emits its appearance and variant, so a default Badge stays secondary outline inside a filled or colored Card. Set an appearance on the Badge itself, or pass `inheritAppearance` to take the colors of its parent. [Variant inheritance](/docs/customization/variant-inheritance#which-components-set-vs-inherit) lists which components paint their own colors and which inherit them.
