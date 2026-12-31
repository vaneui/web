---
componentKey: icon
importPath: 'import { Icon } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/icon/Icon.tsx
since: 1.0.0
---

Icon shows an SVG drawing that the user does not click. An icon the user clicks belongs in an [IconButton](/docs/basic-components/icon-button), or inside a [Button](/docs/basic-components/button) next to its label. Icon wraps the SVG in a `<span>` that centers it and keeps it from shrinking in a row. Screen readers skip an Icon that has no name. With `aria-label`, `aria-labelledby` or `title`, they announce it as an image.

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

Icons come in five sizes: `xs`, `sm`, `md` (default), `lg`, `xl`. The default suits body text. For a larger icon, give the SVG a `size-*` class.

| Size | `xs` | `sm` | `md` | `lg` | `xl` |
|------|------|------|------|------|------|
| Icon | 12px | 16px | 20px | 24px | 32px |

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

By default, an Icon takes the text color around it. An appearance prop such as `success` colors it.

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

An `outline` icon (the default) is only colored. A `filled` one paints a background, so add `padding` to give the icon room inside it.

```tsx demo
<Row flexWrap>
  <Col itemsCenter>
    <Icon primary><Star /></Icon>
    <Text xs secondary>outline</Text>
  </Col>
  <Col itemsCenter>
    <Icon padding primary filled><Star /></Icon>
    <Text xs secondary>filled</Text>
  </Col>
  <Col itemsCenter>
    <Icon danger><CircleExclamationPoint /></Icon>
    <Text xs secondary>outline</Text>
  </Col>
  <Col itemsCenter>
    <Icon padding danger filled><CircleExclamationPoint /></Icon>
    <Text xs secondary>filled</Text>
  </Col>
</Row>
```

## Shapes

The shape props (`pill`, `rounded`, `squircle`, `sharp`) round the [box around an icon](#an-icon-in-a-box), so they do nothing on a plain icon.

```tsx demo
<Row flexWrap>
  <Col itemsCenter>
    <Icon padding primary filled sharp><Star /></Icon>
    <Text xs secondary>sharp</Text>
  </Col>
  <Col itemsCenter>
    <Icon padding primary filled rounded><Star /></Icon>
    <Text xs secondary>rounded</Text>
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

## An icon in a box

To put an icon in a box, add `padding` and then `filled`, `border`, `insetRing` or `shadow`. Padding and corners grow with the size prop. `border` and `insetRing` do not show on a `filled` icon, so use them without it.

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
    <Icon lg padding pill danger filled><CircleExclamationPoint /></Icon>
    <Text xs secondary>lg</Text>
  </Col>
</Row>
```

## Icons beside text and in buttons

Icons sit beside text, and a Button takes the SVG without an `Icon` around it.

```tsx demo
<Col>
  <Row flexWrap>
    <Button><Search /> Search</Button>
    <Button success filled><Check /> Saved</Button>
    <Button danger><CircleExclamationPoint /> Delete</Button>
  </Row>
  <Text><Icon sm info><Info /></Icon> Changes are saved as you type.</Text>
  <Row>
    <Icon padding pill primary filled><Star /></Icon>
    <Col>
      <Text fontBold>Icons in a box</Text>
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

What you add: a name on any icon that carries meaning with no word beside it. Use an [IconButton](/docs/basic-components/icon-button) instead of an `onClick` on Icon, which a keyboard cannot reach. The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### Do I need to wrap icons in Icon inside a Button?

No. `Button`, `IconButton`, `NavLink` and `Alert` [size an SVG child from their own size prop](/docs/foundations/icons#controls-size-their-own-icons), so `<Button><Download/> Download</Button>` needs no wrapper. Use Icon for an icon that stands on its own, such as one beside a line of `Text`. It sets the size, centers the icon and keeps it from shrinking in a row. It also hides an icon with no name from screen readers.

### How do I make an icon larger than `xl`?

Give the SVG a `size-*` class, such as `size-10` for 40px. Icon's own sizing skips an SVG that carries a `size-*` class, so the class sets the size instead. The prebuilt `@vaneui/ui/css` stylesheet contains only the utilities VaneUI uses, so in that setup an SVG whose class is missing from the bundle falls back to its own `width` and `height` attributes. Your own Tailwind v4 build generates the class.

### Can I use any icon set with Icon?

Yes, as long as the icon renders an inline `<svg>`. Icon wraps whatever SVG element you pass, so icon components from any package work, and so does an `<svg>` written by hand. An icon loaded as an image file (`<img src="icon.svg">`) is not inline: Icon cannot size it or color it with `currentColor`, so render it with [Img](/docs/layout-components/img) instead.
