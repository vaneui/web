---
componentKey: section
importPath: 'import { Section } from "@vaneui/ui"'
since: 1.0.0
---

A Section is one horizontal band of a page, such as the opening block, a feature list or a footer. Use one for each band. Put a [Container](/docs/layout-components/container) inside it to keep the content at page width. For a bordered box within the page, use [Card](/docs/layout-components/card).

## Basic usage

A Section is a full-width column with padding around its content and a gap between its children. Both get smaller on tablets and phones. An appearance such as `secondary` paints a background, and a Section without one paints nothing.

```tsx demo
<Section secondary>
  <SectionTitle>Talk to our team</SectionTitle>
  <Text>Ask a question and get an answer within one working day.</Text>
  <Button>Contact us</Button>
</Section>
```

## Section, Container or Card: building a page band

The Section sets the band's padding and background. Its padding also makes the space between one band and the next. Use another component when the job is different:

- Content that needs a maximum width inside the band: put a [Container](/docs/layout-components/container) in the Section.
- One item in its own bordered panel within the band: [Card](/docs/layout-components/card).
- A group inside the band: [Col](/docs/layout-components/col), or [Stack](/docs/layout-components/stack) when the group needs its own padding.
- A line between two parts of one surface: [Divider](/docs/layout-components/divider), not two Sections.

## Sizes

The size (`xs` to `xl`, `md` by default) sets the padding and the gap: `<Section lg>`. To change only the gap, use `gapXs` to `gapXl`, or `noGap` for none.

```tsx demo
<Col>
  <Section xs border>
    <Text fontSemibold>Extra small section</Text>
    <Text>Tightest padding</Text>
  </Section>
  <Section sm border>
    <Text fontSemibold>Small section</Text>
    <Text>Compact padding</Text>
  </Section>
  <Section border>
    <Text fontSemibold>Medium section (default)</Text>
    <Text>Standard padding</Text>
  </Section>
  <Section lg border>
    <Text fontSemibold>Large section</Text>
    <Text>Generous padding</Text>
  </Section>
  <Section xl border>
    <Text fontSemibold>Extra large section</Text>
    <Text>Widest padding</Text>
  </Section>
</Col>
```

## Appearances

Sections support color appearances: `primary`, `secondary`, `success`, `danger`, etc. Use a `secondary filled` band to set one band apart from the next.

```tsx demo
<Col>
  <Section secondary filled>
    <Text fontSemibold>Secondary band</Text>
    <Text>Solid background to break up a long page.</Text>
  </Section>
  <Section primary>
    <Text fontSemibold>Primary section</Text>
    <Text>Same color as the page, for a sticky header</Text>
  </Section>
  <Section success>
    <Text fontSemibold>Success section</Text>
    <Text>Positive feedback area</Text>
  </Section>
  <Section danger>
    <Text fontSemibold>Danger section</Text>
    <Text>Warning or error area</Text>
  </Section>
</Col>
```

## Variants

`outline` is the default. Add an appearance and `filled` for a solid background, such as `info filled`. Without an appearance, `filled` takes the color around it, which is `primary` on the page. `shadow` adds a drop shadow, which belongs on a band that sticks above the page, not on one in the page flow (see [Elevation](/docs/foundations/elevation)).

```tsx demo
<Col>
  <Section filled primary>
    <Title>Filled section</Title>
    <Text>Solid background with primary color</Text>
  </Section>
  <Section secondary border>
    <Title secondary>Outline section (default)</Title>
    <Text secondary>Faint background with a border</Text>
  </Section>
  <Section shadow>
    <Title>Shadow section</Title>
    <Text>For a band that sticks above the page</Text>
  </Section>
</Col>
```

## Shapes

A Section has square corners (`sharp`) by default, because a full-width band meets the edges of the screen. `rounded` suits a Section used as a panel inside the page.

```tsx demo
<Col>
  <Section border>Sharp, the default</Section>
  <Section rounded border>Rounded</Section>
  <Section pill border>Pill</Section>
</Col>
```

## Layout

Use `row` for horizontal layout. `gap` is already on by default; pair with `noPadding` only when a wrapper owns spacing.

```tsx demo
<Col>
  <Section row border flexWrap>
    <Text fontSemibold>Row layout</Text>
    <Text>Content flows horizontally</Text>
    <Text>With gap between items</Text>
  </Section>
  <Section border>
    <Text fontSemibold>Column layout (default)</Text>
    <Text>Content flows vertically</Text>
    <Text>With gap between items</Text>
  </Section>
</Col>
```

## Full-height pages with minHDvh

For a page that is one centered card, such as sign-in, use `<Section minHDvh itemsCenter justifyCenter>`. It fills the screen and grows if the content is taller. Use `hDvh` for an app whose panels scroll on their own. Both allow for the browser bars on a phone, while `hScreen` can put content under them. Row, Col, Stack, Card, Container and the Grids take these props too.

```tsx
<Section minHDvh itemsCenter justifyCenter>
  <Card>...</Card>
</Section>
```

## Responsive breakpoints

Use `mobileStack` or `tabletStack` to switch from row to column layout on smaller screens.

```tsx demo
<Section row tabletStack border>
  <Col>
    <Title>Left content</Title>
    <Text>Switches to stacked layout on tablets and below.</Text>
  </Col>
  <Col>
    <Title>Right content</Title>
    <Text>Resize your browser to see the responsive behavior.</Text>
  </Col>
</Section>
```

## Responsive sizing

A Section has less padding and a smaller gap on tablets and phones. Pass `responsiveSizing={false}` to keep the desktop sizes on every screen.

```tsx demo
<Col>
  <Section lg border>
    <Text fontSemibold>responsiveSizing (default)</Text>
    <Text>Padding shrinks at tablet and mobile.</Text>
  </Section>
  <Section lg responsiveSizing={false} border>
    <Text fontSemibold>responsiveSizing=&#123;false&#125;</Text>
    <Text>Padding stays fixed at the lg size on every viewport.</Text>
  </Section>
</Col>
```

## Semantic tag

Section renders a `<div>`. Pass `as="header"`, `as="footer"` or `as="aside"` for a landmark, a region screen reader users can jump to. `as="section"` is one only when `aria-labelledby` names it.

```tsx demo
<Col>
  <Section as="section" aria-labelledby="semantic-section-title" border>
    <Title id="semantic-section-title">Semantic section</Title>
    <Text>Renders as &lt;section&gt; in the DOM.</Text>
  </Section>
  <Section as="header" secondary filled>
    <Title>Page header</Title>
    <Text>Renders as &lt;header&gt;.</Text>
  </Section>
</Col>
```

## Page layout pattern

Most page bands are a `Container` in a Section. The Section draws the full-width background and adds padding, and the Container limits the content width.

```tsx demo
<Section secondary filled>
  <Container>
    <PageTitle>Getting started</PageTitle>
    <Text>The Section handles the full-bleed background and outer padding. The Container keeps the inner content at page width.</Text>
  </Container>
</Section>
```

## Shadow when the page scrolls

`scrollShadow` adds a drop shadow as the page starts to scroll, so a sticky Section stands out from the content under it. Give the Section an appearance such as `primary`, so content does not show through. The `--scroll-shadow` CSS variable changes the shadow. Where the browser cannot do the effect, no shadow shows ([Browser support](/docs/reference/browser-support)).

```tsx demo
<Section sticky primary scrollShadow style={{ zIndex: 10 }}>
  <Text fontSemibold>Sticky band</Text>
</Section>
```

## Numbers and narrow sections

`tabularNums` gives every digit inside the Section the same width. `minW0` lets a Section in a flex row shrink below its content.

## Section do and don't

**Do:** alternate plain bands with a `secondary filled` band to break up a long page.

**Don't:** color bands with `success`, `danger` or another status appearance for variety, because a status color tells the reader something happened ([Color](/docs/foundations/color#pick-an-appearance-for-what-it-means)).

**Do:** change a band's padding with a size prop (`<Section lg>`), which keeps the steps for tablet and phone.

**Don't:** set one side with a class such as `pt-16`, because below 1024px the theme's padding returns on that side. Name the sides to pad with props instead: `paddingX paddingB` leaves out the top ([Padding](/docs/reference/common-props#padding)).

**Do:** open each band with a heading (`SectionTitle`), in order under the page's one `PageTitle`.

**Don't:** use `as="section"` on bands that hold only layout, because a `<section>` with no heading to name it adds nothing for a screen reader.

## Section keyboard and screen reader support

Section renders a `<div>` and handles no keys: Tab moves through the links and controls inside it in markup order. A band becomes a landmark through `as`, as [Should a Section render as a `<section>` element?](#should-a-section-render-as-a-section-element) explains: `as="section"` with `aria-labelledby` pointing at the band's heading, or `as="header"` and `as="footer"` outside `<main>`.

What you add:

- An `id` on the band's heading for `aria-labelledby` to point at, as below.
- `scroll-padding-top` on the page for a `sticky` band, so a control that takes focus is not hidden under it ([WCAG 2.4.11](/docs/foundations/accessibility#wcag-2-2-criteria-for-sticky-headers-targets-and-sign-in-forms)).
- Markup in reading order: `row` with `tabletStack` keeps the order of the children, and Tab follows the markup whatever the layout.

```tsx
<Section as="section" aria-labelledby="pricing-title">
  <SectionTitle id="pricing-title">Pricing</SectionTitle>
</Section>
```

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### Why doesn't my Section paint a background?

A Section has no appearance by default, so it paints nothing and shows whatever is behind it. Give it one: `<Section primary>` paints the page's background color, so a `data-theme="dark"` wrapper needs it. `<Section secondary>` paints a faint gray band like the [first example](#basic-usage), and `<Section secondary filled>` a strong gray one like the band under [Appearances](#appearances). Add `border` when the band also needs a line around it.

### How do I change a Section's padding with a class?

With your own Tailwind build, pass a class that sets the whole value, such as `py-16`, `px-8` or `p-12`. The theme repeats its padding for tablet and mobile, and a class like these replaces it at every width, phones included. A one-sided class such as `pt-16` wins only on desktop and gives way to the theme's padding below 1024px. `paddingT`, `paddingB`, `paddingStart` and `paddingEnd` pad only the sides you name, at every width, and the other sides have no padding. A size prop such as `lg` keeps the scaling for smaller screens.

### Should a Section render as a `<section>` element?

Use `as="section"` when the band has its own heading, and point `aria-labelledby` at that heading's `id`: a `<section>` with an accessible name is exposed as a region landmark, while one without a name is no different from a `<div>`. Bands that only hold layout can stay `<div>`. For the site header and footer outside `<main>`, `as="header"` and `as="footer"` give the banner and contentinfo landmarks.
