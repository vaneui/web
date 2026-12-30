---
componentKey: icon
importPath: 'import { Icon } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/icon/Icon.tsx
since: 1.0.0
---

Icon displays an SVG glyph that is not itself clickable; an icon the user clicks belongs in an [IconButton](/docs/basic-components/icon-button), or inside a [Button](/docs/basic-components/button) next to its label. It wraps the SVG in an inline-flex `<span>` that centers the glyph and keeps it from shrinking in a flex row. Without an accessible name the wrapper gets `aria-hidden`, so screen readers skip it; with `aria-label`, `aria-labelledby` or `title` it gets `role="img"` and is announced.

## Basic usage

Wrap an SVG in `Icon` to give it a size and a color. The color reaches the parts of the SVG drawn in `currentColor`, as every `lucide-react` icon is.

```tsx demo
<Row>
  <Icon success><CircleCheck /></Icon>
  <Text>Your email address is confirmed.</Text>
</Row>
```

## Icon, IconButton or Img: choosing the right one

Icon is for a glyph the reader looks at but does not press: a mark beside a line of text, a check in a feature table, or a padded icon tile next to a summary. Other cases take another component:

- **The user clicks it:** an [IconButton](/docs/basic-components/icon-button) with an `aria-label`. Icon takes no focus and handles no keys.
- **It sits inside a Button, NavLink or Alert:** pass the SVG straight in, as on [Button](/docs/basic-components/button). Those components size it from their own size prop.
- **It is a picture file, a logo or an illustration:** [Img](/docs/layout-components/img), which takes `alt`.
- **It stands for a person or a team:** [Avatar](/docs/basic-components/avatar), which falls back to initials.

## Sizes

Icons support five sizes: `xs`, `sm`, `md` (default), `lg`, `xl`. The glyph is 12, 16, 20, 24 and 32px, so the default sits next to body text. For a larger glyph, give the SVG a `size-*` class.

```tsx demo
<Row flexWrap itemsEnd>
  <Col itemsCenter>
    <Icon xs><Star /></Icon>
    <Text sm secondary>xs</Text>
  </Col>
  <Col itemsCenter>
    <Icon sm><Star /></Icon>
    <Text sm secondary>sm</Text>
  </Col>
  <Col itemsCenter>
    <Icon md><Star /></Icon>
    <Text sm secondary>md</Text>
  </Col>
  <Col itemsCenter>
    <Icon lg><Star /></Icon>
    <Text sm secondary>lg</Text>
  </Col>
  <Col itemsCenter>
    <Icon xl><Star /></Icon>
    <Text sm secondary>xl</Text>
  </Col>
</Row>
```

## Appearances

By default, Icon inherits `currentColor` from the parent. Use appearance props to apply themed colors.

```tsx demo
<Row flexWrap>
  <Col itemsCenter>
    <Icon primary><Star /></Icon>
    <Text xs secondary>primary</Text>
  </Col>
  <Col itemsCenter>
    <Icon accent><Star /></Icon>
    <Text xs secondary>accent</Text>
  </Col>
  <Col itemsCenter>
    <Icon secondary><Star /></Icon>
    <Text xs secondary>secondary</Text>
  </Col>
  <Col itemsCenter>
    <Icon tertiary><Star /></Icon>
    <Text xs secondary>tertiary</Text>
  </Col>
  <Col itemsCenter>
    <Icon success><Star /></Icon>
    <Text xs secondary>success</Text>
  </Col>
  <Col itemsCenter>
    <Icon danger><Star /></Icon>
    <Text xs secondary>danger</Text>
  </Col>
  <Col itemsCenter>
    <Icon warning><Star /></Icon>
    <Text xs secondary>warning</Text>
  </Col>
  <Col itemsCenter>
    <Icon info><Star /></Icon>
    <Text xs secondary>info</Text>
  </Col>
</Row>
```

## Variants

Icons support `outline` (default, text color only) and `filled` (background fill) variants.

```tsx demo
<Row flexWrap>
  <Col itemsCenter>
    <Icon primary><Star /></Icon>
    <Text xs secondary>outline</Text>
  </Col>
  <Col itemsCenter>
    <Icon primary filled><Star /></Icon>
    <Text xs secondary>filled</Text>
  </Col>
  <Col itemsCenter>
    <Icon danger><CircleExclamationPoint /></Icon>
    <Text xs secondary>outline</Text>
  </Col>
  <Col itemsCenter>
    <Icon danger filled><CircleExclamationPoint /></Icon>
    <Text xs secondary>filled</Text>
  </Col>
</Row>
```

## Shapes

Shape props apply once the icon enters container mode (any of `padding`, `border`, `insetRing`, `shadow`, `filled`). Without a container, the SVG has no visible box for the radius to act on.

```tsx demo
<Row flexWrap>
  <Col itemsCenter>
    <Icon padding primary filled sharp><Star /></Icon>
    <Text xs secondary>sharp</Text>
  </Col>
  <Col itemsCenter>
    <Icon padding primary filled><Star /></Icon>
    <Text xs secondary>squircle (default)</Text>
  </Col>
  <Col itemsCenter>
    <Icon padding primary filled pill><Star /></Icon>
    <Text xs secondary>pill</Text>
  </Col>
</Row>
```

## Container mode

Add `padding` to give the icon a sized box, then combine `filled`, `border`, `insetRing`, or `shadow` to style the container. Padding and radius scale with the size prop.

```tsx demo
<Row flexWrap>
  <Col itemsCenter>
    <Icon padding pill primary filled><Heart /></Icon>
    <Text xs secondary>filled</Text>
  </Col>
  <Col itemsCenter>
    <Icon padding pill primary border><Heart /></Icon>
    <Text xs secondary>border</Text>
  </Col>
  <Col itemsCenter>
    <Icon padding pill primary insetRing><Heart /></Icon>
    <Text xs secondary>ring</Text>
  </Col>
  <Col itemsCenter>
    <Icon padding pill primary filled shadow><Heart /></Icon>
    <Text xs secondary>filled + shadow</Text>
  </Col>
  <Col itemsCenter>
    <Icon padding pill success filled insetRing><Check /></Icon>
    <Text xs secondary>filled + ring</Text>
  </Col>
  <Col itemsCenter>
    <Icon lg padding pill danger filled><CircleExclamationPoint /></Icon>
    <Text xs secondary>lg</Text>
  </Col>
</Row>
```

## Transparent

`transparent` drops the container's background and changes nothing else. It only has an effect on `filled`, since every other variant is already background-less.

That leaves the glyph in the "on this fill" color with no fill of its own, so it belongs on a filled surface of the same appearance, where that color is the readable one. On a plain surface, use the default `outline` variant instead.

```tsx demo
<Row flexWrap>
  <Col itemsCenter>
    <Icon padding pill danger filled><CircleExclamationPoint /></Icon>
    <Text xs secondary>filled: paints its own surface</Text>
  </Col>
  <Card danger filled wFit>
    <Col itemsCenter>
      <Icon padding pill danger filled transparent><CircleExclamationPoint /></Icon>
      <Text xs>transparent: blends into a matching fill</Text>
    </Col>
  </Card>
</Row>
```

Note that `border` and `insetRing` have nothing to show on a `filled` icon: the filled variant resolves both to transparent so the edge disappears into the fill. Pair them with `outline` instead.

## In context

Icons work naturally alongside text and inside buttons.

```tsx demo
<Col>
  <Row flexWrap>
    <Button><Search /> Search</Button>
    <Button success filled><Check /> Saved</Button>
    <Button danger><CircleExclamationPoint /> Delete</Button>
  </Row>
  <Text><Icon xs info><Info /></Icon> Icon sizes are fixed per size prop; in body text use <Code>xs</Code> so the line keeps its height.</Text>
  <Row>
    <Icon padding pill primary filled><Star /></Icon>
    <Col>
      <Text fontBold>Container-mode icons</Text>
      <Text sm secondary>Pair a padded icon with adjacent text for compact summaries.</Text>
    </Col>
  </Row>
</Col>
```

## Icon do and don't

**Do:** give an icon that carries meaning on its own an `aria-label`, such as a check in a feature table, because an Icon with no name is hidden from screen readers.

```tsx demo
<Table alignMiddle>
  <Thead><Tr><Th>Feature</Th><Th>Team plan</Th></Tr></Thead>
  <Tbody>
    <Tr><Td>Audit log</Td><Td><Icon success aria-label="Included"><Check /></Icon></Td></Tr>
    <Tr><Td>Single sign-on</Td><Td><Icon secondary aria-label="Not included"><X /></Icon></Td></Tr>
  </Tbody>
</Table>
```

**Don't:** leave that icon unnamed, because a screen reader then reads the row as "Audit log" with no answer.

```tsx
<Td><Icon success><Check /></Icon></Td>
```

**Do:** leave an icon unnamed when the word beside it says the same thing, as with an alert icon before "Payment failed".

**Don't:** add an `aria-label` that repeats the word next to it, because the screen reader then reads it twice.

**Do:** keep a decorative icon in the color of its text, which it inherits by default.

**Don't:** give a decorative icon `accent` or a status color, because color marks state and status (see [Color](/docs/foundations/color)).

## Icon keyboard and screen reader support

Icon renders a `<span>` around the SVG. It takes no focus and handles no keys, so it is never a control on its own.

- **No name** (no `aria-label`, `aria-labelledby` or `title`): the span gets `aria-hidden="true"`, and a screen reader skips it and its SVG. Inside a Button with a text label, that is what you want.
- **A name:** the span gets `role="img"` and is read as one image with that name.
- **Your own `role` or `aria-hidden`** replaces both defaults.

What you add: a name on any icon that carries meaning with no word beside it, and an [IconButton](/docs/basic-components/icon-button) instead of an `onClick` on Icon, which a keyboard cannot reach. See [Accessibility](/docs/foundations/accessibility).

## Frequently asked questions

### Do I need to wrap icons in Icon inside a Button?

No. `Button`, `IconButton`, `NavLink` and `Alert` [size an SVG child from their own size prop](/docs/foundations/icons#controls-size-their-own-icons), so `<Button><Download/> Download</Button>` needs no wrapper. Use Icon for a glyph that stands on its own, such as an icon beside a line of `Text`: it sets the size, centers the glyph, keeps it from shrinking in a flex row and hides it from screen readers when it has no name.

### How do I make an icon larger than `xl`?

Give the SVG a `size-*` class, such as `size-10` for 40px. Icon's own sizing skips an SVG that carries a `size-*` class, so the class sets the size instead. The prebuilt `@vaneui/ui/css` stylesheet contains only the utilities VaneUI uses, so in that setup an SVG whose class is missing from the bundle falls back to its own `width` and `height` attributes. Your own Tailwind v4 build generates the class.

### Can I use any icon set with Icon?

Yes, as long as the icon renders an inline `<svg>`. Icon wraps whatever SVG element you pass, so icon components from any package work, and so does an `<svg>` written by hand. An icon loaded as an image file (`<img src="icon.svg">`) is not inline: Icon cannot size it or color it with `currentColor`, so render it with [Img](/docs/layout-components/img) instead.
