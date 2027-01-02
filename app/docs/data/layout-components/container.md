---
componentKey: container
importPath: 'import { Container } from "@vaneui/ui"'
since: 1.0.0
---

Container sets the width of a page's content column: it renders a `<div>` that fills its parent's width until it reaches the max-width set by its size. The full-width background behind it and the vertical spacing around it belong to a [Section](/docs/layout-components/section) wrapped around the Container. For a bordered box around a single piece of content, use [Card](/docs/layout-components/card).

## Basic usage

A Container places its children in a centered column with a gap between them. `textCenter` on a title or a text also centers its lines when it wraps.

```tsx demo
<Container>
  <SectionTitle textCenter>Get paid on time</SectionTitle>
  <Text textCenter>Send an invoice in a minute and see when your client opens it.</Text>
  <Button filled>Start free trial</Button>
</Container>
```

## Container, Section or Card: choosing the wrapper

A Container goes inside a page band and has no background by default. Use another component when the job is different:

- A band with a full-width background, padding or a border: wrap the Container in a [Section](/docs/layout-components/section), which owns those.
- One piece of content in its own bordered panel: [Card](/docs/layout-components/card).
- A padded group with no width cap: [Stack](/docs/layout-components/stack).
- Long text to read: a default Container is too wide for it. Give the text `maxWProse`, so its lines stay short ([line length](/docs/foundations/typography#line-length-for-reading-text)).

## Sizes

The size sets how wide the content can get. Use the same size on the whole page, so the edges line up.

| Size | Widest the content gets |
|------|-------------------------|
| `xs` | 768px |
| `sm` | 896px |
| `md` (default) | 1024px |
| `lg` | 1152px |
| `xl` | 1280px |

## Padding

A Container has no padding by default, because the Section around it usually pads. Pass `padding` to add it; the amount follows the size. Inside a padded Section it doubles the space at the edges.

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

Container takes the appearance props, such as `primary`, `secondary`, `success` and `danger`.

```tsx demo
<Col>
  <Container primary border>
    <Text fontSemibold>Primary container</Text>
    <Text>Same color as the page, for a sticky header</Text>
  </Container>
  <Container success border>
    <Text fontSemibold>Success container</Text>
    <Text>Positive feedback area</Text>
  </Container>
</Col>
```

## Variants

`outline` is the default. Add an appearance and `filled` for a solid background, such as `info filled`. `shadow` adds a drop shadow, which belongs on a Container that sticks or floats above the page, not on one in the page flow (see [Elevation](/docs/foundations/elevation)).

```tsx demo
<Col>
  <Container filled primary padding>
    <Title>Filled container</Title>
    <Text>Solid background with primary color</Text>
  </Container>
  <Container secondary border padding>
    <Title secondary>Outline container (default)</Title>
    <Text secondary>Faint background with a border</Text>
  </Container>
  <Container shadow padding>
    <Title>Shadow container</Title>
    <Text>For a container that sticks above the page</Text>
  </Container>
</Col>
```

## Shapes

A Container has square corners (`sharp`) by default. `rounded` and `pill` round them.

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
    <Title>Left content</Title>
    <Text>Switches to stacked layout on tablets and below.</Text>
  </Col>
  <Col>
    <Title>Right content</Title>
    <Text>Resize your browser to see the responsive behavior.</Text>
  </Col>
</Container>
```

## Page layout pattern

Most page bands are a Container in a Section. The Section draws the full-width background and adds padding, and the Container limits the content width.

```tsx demo
<Section secondary>
  <Container>
    <PageTitle>Getting started</PageTitle>
    <Text>The Section handles the full-bleed background and outer padding. The Container keeps the inner content at page width.</Text>
  </Container>
</Section>
```

## Shadow when the page scrolls

`scrollShadow` adds a drop shadow as the page starts to scroll, so a sticky Container stands out from the content under it. Give it an appearance such as `primary`, so content does not show through. The `--scroll-shadow` CSS variable changes the shadow. Where the browser cannot do the effect, no shadow shows ([Browser support](/docs/reference/browser-support)).

```tsx demo
<Container sticky primary scrollShadow padding style={{ zIndex: 10 }}>
  <Text fontSemibold>Sticky container</Text>
</Container>
```

## Numbers and narrow containers

`tabularNums` gives every digit inside the Container the same width. `minW0` lets a Container in a flex row shrink below its content.

## Container do and don't

**Do:** give every band the same Container size, so the content of the whole page lines up on one column as the reader scrolls.

**Don't:** pick a size per band without a reason, because the left edge of the content then jumps from band to band.

**Do:** keep a Container in the page flow flat, and lift it only while it sticks: `sticky primary scrollShadow`.

**Don't:** add `shadow` to a Container in the flow, because a shadow says it floats above the page ([Elevation](/docs/foundations/elevation#keep-content-in-the-flow-flat)).

## Container keyboard and screen reader support

Container renders a `<div>` with no role and handles no keys, so a screen reader reads straight through it and Tab moves to the links and controls inside it in markup order. VaneUI adds no landmark; the `as` prop adds one where the page needs it:

- `as="main"` on the Container, or on the Section around it, that holds the page's main content, once per page, so screen reader users can jump to it.
- `as="nav"` with an `aria-label` on a Container that holds navigation links. The label tells two navigations on one page apart, such as "Main" and "Footer".

Keep the markup in the order the content is read. A reversed direction or a class that reorders items changes only what is seen, so the Tab order and what a screen reader reads stop matching the screen. The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### Why are the children of my Container narrower than it is?

Container centers its children on the cross axis (`itemsCenter` is a default), so each child shrinks to its content width and sits in the middle. Add `itemsStretch` to the Container to make every child full width, or `wFull` to one child. Text alignment is separate: the lines inside a centered `Text` still start at the left unless it has `textCenter`.

### Why does my content touch the screen edges on a phone?

Container has no padding by default: it only limits the width. Put it in a [Section](/docs/layout-components/section), which pads and uses less padding on tablets and phones, as in the [page layout pattern](#page-layout-pattern). Without a Section, add `padding` to the Container. That padding also gets smaller on small screens.

### How do I set a max-width between two sizes?

Pass your own max-width class, such as `className="max-w-[68rem]"`: it replaces the `max-w-*` class of the size, because a class you pass wins over the theme's. The prebuilt `@vaneui/ui/css` has no arbitrary utilities, so with it use `style={{ maxWidth: '68rem' }}` instead. The size prop still sets the gap between the children. To narrow one child instead, such as a sign-in card, give it a [maximum width prop](/docs/reference/common-props#maximum-width): `<Card wFull maxWMd>`.
