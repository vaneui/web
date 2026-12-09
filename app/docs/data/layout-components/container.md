---
componentKey: container
importPath: 'import { Container } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/container/Container.tsx
since: 0.9.0
---

Container sets the width of a page's content column: it renders a `<div>` that fills its parent's width until it reaches the max-width set by its size. The full-width background behind it and the vertical spacing around it belong to a [Section](/docs/layout-components/section) wrapped around the Container. For a bordered box around a single piece of content, use [Card](/docs/layout-components/card).

## Basic usage

A centered, full-width wrapper that caps content at a readable max-width. `md`, `wFull`, `flex`, `column`, `itemsCenter`, `gap`, `noPadding`, `outline`, and `sharp` are defaults.

```tsx demo
<Container border>
  <Title>Page Content</Title>
  <Text>Container centers content and constrains width for optimal readability.</Text>
</Container>
```

## Sizes

Sizes (`xs`, `sm`, `md` default, `lg`, `xl`) control the max-width: `max-w-3xl` through `max-w-7xl`. Resize the viewport to see narrower containers stop growing before wider ones do.

```tsx demo
<Col>
  <Container xs border>
    <Text fontSemibold>xs: max-w-3xl</Text>
  </Container>
  <Container sm border>
    <Text fontSemibold>sm: max-w-4xl</Text>
  </Container>
  <Container border>
    <Text fontSemibold>md (default): max-w-5xl</Text>
  </Container>
  <Container lg border>
    <Text fontSemibold>lg: max-w-6xl</Text>
  </Container>
  <Container xl border>
    <Text fontSemibold>xl: max-w-7xl</Text>
  </Container>
</Col>
```

## Padding

Container defaults to `noPadding`: the parent Section usually owns vertical rhythm. Pass `padding` to opt in to size-driven internal padding.

```tsx demo
<Col>
  <Container border>
    <Text fontSemibold>noPadding (default)</Text>
    <Text>Edges sit flush with the container box.</Text>
  </Container>
  <Container padding border>
    <Text fontSemibold>padding</Text>
    <Text>Internal padding scales with the size prop.</Text>
  </Container>
</Col>
```

## Appearances

Containers support color appearances: `primary`, `secondary`, `success`, `danger`, etc.

```tsx demo
<Col>
  <Container primary border>
    <Text fontSemibold>Primary Container</Text>
    <Text>Highlighted content area</Text>
  </Container>
  <Container success border>
    <Text fontSemibold>Success Container</Text>
    <Text>Positive feedback area</Text>
  </Container>
</Col>
```

## Variants

Use `filled` for solid backgrounds. `outline` is the default. Add `shadow` for elevation.

```tsx demo
<Col>
  <Container filled primary padding>
    <Title filled primary>Filled Container</Title>
    <Text filled primary>Solid background with primary color</Text>
  </Container>
  <Container secondary border padding>
    <Title secondary>Outline Container (default)</Title>
    <Text secondary>Border only styling</Text>
  </Container>
  <Container shadow padding>
    <Title>Shadow Container</Title>
    <Text>Elevated with drop shadow</Text>
  </Container>
</Col>
```

## Shapes

Containers support different border radius styles. `sharp` is the default (no radius).

```tsx demo
<Col>
  <Container border>
    <Text fontSemibold>Sharp (default)</Text>
  </Container>
  <Container rounded border>
    <Text fontSemibold>Rounded corners</Text>
  </Container>
  <Container pill border padding>
    <Text fontSemibold>Pill shape</Text>
  </Container>
</Col>
```

## Responsive breakpoints

Container is a flex column by default. Use `row` to flow horizontally on desktop and `mobileStack` / `tabletStack` to stack on smaller screens.

```tsx demo
<Container row tabletStack border padding>
  <Col>
    <Title>Left Content</Title>
    <Text>Switches to stacked layout on tablets and below.</Text>
  </Col>
  <Col>
    <Title>Right Content</Title>
    <Text>Resize your browser to see the responsive behavior.</Text>
  </Col>
</Container>
```

## Page layout pattern

The canonical page layout: a Section owns vertical padding and full-width background, the Container nested inside caps reading width and centers the content.

```tsx demo
<Section secondary>
  <Container>
    <PageTitle>Getting Started</PageTitle>
    <Text>The Section handles the full-bleed background and outer padding. The Container constrains the inner content to a comfortable reading width.</Text>
  </Container>
</Section>
```

## Shadow when the page scrolls

`scrollShadow` fades a drop shadow in over the first 32px of page scroll, so a sticky Container lifts off the content under it. Give it an appearance such as `primary`, so content does not show through. `--scroll-shadow` sets the shadow. It uses CSS scroll-driven animations (Chrome 115, Safari 26, Firefox 159); a browser without them draws no scroll shadow. Needs `@vaneui/ui` 1.8.6 or later.

```tsx demo
<Container sticky primary scrollShadow padding className="z-10">
  <Text fontSemibold>Sticky container</Text>
</Container>
```

## Numbers and narrow containers

`tabularNums` gives every digit the same width in the text inside the Container (the setting is inherited), and `minW0` lets a Container in a flex row shrink below its content. Both need `@vaneui/ui` 1.9.0 or later.

## Frequently asked questions

### Why are the children of my Container narrower than it is?

Container centers its children on the cross axis (`itemsCenter` is a default), so each child shrinks to its content width and sits in the middle. Add `itemsStretch` to the Container to make every child full width, or `wFull` to one child. Text alignment is separate: the lines inside a centered `Text` still start at the left unless it has `textCenter`.

### Why does my content touch the screen edges on a phone?

Container has no padding by default: it only caps the width. The [Section](/docs/layout-components/section) around it supplies the padding and scales it down on tablet and mobile, as in the [page layout pattern](#page-layout-pattern). Without a Section, add `padding` to the Container, which also shrinks on smaller screens because `responsiveSizing` is on by default.

### How do I set a max-width between two sizes?

Pass your own max-width class, such as `className="max-w-[68rem]"`: it replaces the `max-w-*` class of the size, because a class you pass wins over the theme's. The prebuilt `@vaneui/ui/css` has no arbitrary utilities, so with it use `style={{ maxWidth: '68rem' }}` instead. The size prop still sets the gap between the children.
