---
componentKey: title
importPath: 'import { Title } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/typography/title/Title.tsx
since: 0.9.0
---

Title is the third level of the heading set, used for card headings, dialog titles and subsection headings. A [Modal](/docs/overlay-components/modal) given a plain-text `title` renders it as a Title. Passing `href` swaps the `<h3>` for an `<a>` and drops the heading semantics, so to link a heading, nest a Link inside it instead. The levels above are [SectionTitle](/docs/typography-components/section-title) (`<h2>`) and [PageTitle](/docs/typography-components/page-title) (`<h1>`).

## Basic usage

Title renders an `<h3>` heading for subsection headings. It defaults to `fontSemibold` weight, `fontHeading` font family, and left-aligned text.

```tsx demo
<Title>Subsection Heading</Title>
```

## Sizes

Titles come in five sizes: `xs`, `sm`, `md` (default), `lg`, `xl`. On the page they run 14, 16, 18, 20 and 24px on desktop (18px at `md`), and from `md` up they step down on phones (`xl` on tablets too). Inside a Card or a Modal a Title runs 14, 16, 18, 20 and 24px at every width (see [type sizes inside a Card](/docs/layout-components/card#type-sizes-inside-a-card)).

```tsx demo
<Col>
  <Title xs>Extra Small Title</Title>
  <Title sm>Small Title</Title>
  <Title>Medium Title (default)</Title>
  <Title lg>Large Title</Title>
  <Title xl>Extra Large Title</Title>
</Col>
```

## Appearances

By default, Title uses the `inheritAppearance` appearance: it inherits color from its parent. Use explicit appearances like `primary`, `secondary`, `success`, `danger`, `warning`, `info` to override.

```tsx demo
<Col>
  <Title primary>Primary Title</Title>
  <Title secondary>Secondary Title</Title>
  <Title success>Success Title</Title>
  <Title warning>Warning Title</Title>
  <Title danger>Danger Title</Title>
  <Title info>Info Title</Title>
</Col>
```

## Variants

Headings never paint a background, so the variant only picks which colour of the appearance the heading is painted in. `outline`, the default, uses the appearance's own colour. `filled` uses the "on this fill" colour, for a heading sitting on a filled surface of the same appearance. From `@vaneui/ui` 1.14.0, inside a filled Card, Section or Alert an outline heading takes the fill's text colour, so it reads there with no extra prop.

```tsx demo
<Col>
  <Title info>outline info, on the page surface</Title>
  <Title danger>outline danger, on the page surface</Title>
  <Card info filled>
    <Title info filled>filled info, on a matching filled Card</Title>
  </Card>
  <Card danger filled>
    <Title danger filled>filled danger, on a matching filled Card</Title>
  </Card>
</Col>
```

## Title vs PageTitle vs SectionTitle

Three heading components for a clean semantic hierarchy. Use them together so the document outline matches the visual hierarchy.

```tsx demo
<Col>
  <PageTitle>Page Heading (h1)</PageTitle>
  <SectionTitle>Section Heading (h2)</SectionTitle>
  <Title>Subsection Heading (h3)</Title>
</Col>
```

## Font weights

Title is `fontSemibold` by default. Override with any weight prop: `fontThin`, `fontExtralight`, `fontLight`, `fontNormal`, `fontMedium`, `fontSemibold`, `fontBold`, `fontExtrabold`, `fontBlack`.

```tsx demo
<Col>
  <Title fontLight>Light Title</Title>
  <Title fontNormal>Normal Title</Title>
  <Title fontMedium>Medium Title</Title>
  <Title>Semibold Title (default)</Title>
  <Title fontBold>Bold Title</Title>
  <Title fontBlack>Black Title</Title>
</Col>
```

## Font families

Switch between `fontSans`, `fontSerif`, and `fontMono` font families.

```tsx demo
<Col>
  <Title fontSans>Sans-serif Title</Title>
  <Title fontSerif>Serif Title</Title>
  <Title fontMono>Monospace Title</Title>
</Col>
```

## Italic

Use the `italic` prop for italic emphasis.

```tsx demo
<Title italic>Italic Title</Title>
```

## Uppercase

Use the `uppercase` prop to render the title in all caps.

```tsx demo
<Title uppercase>Uppercase Title</Title>
```

## Text alignment

Title is left-aligned by default. Use `textCenter`, `textRight`, or `textJustify` to change alignment.

```tsx demo
<Card>
  <Title wFull>Left Aligned (default)</Title>
  <Title wFull textCenter>Center Aligned</Title>
  <Title wFull textRight>Right Aligned</Title>
</Card>
```

## Custom HTML tag

Override the rendered tag with the `tag` prop when the visual style of Title is wanted but a different semantic level is required. Keep one `<h1>` per page, the one [PageTitle](/docs/typography-components/page-title) renders.

```tsx demo
<Col>
  <Title tag="h2">Rendered as h2</Title>
  <Title>Rendered as h3 (default)</Title>
  <Title tag="h4">Rendered as h4</Title>
</Col>
```

## Title with Badge context

Titles pair naturally with badges, chips, and other inline components.

```tsx demo
<Col>
  <Row>
    <Title>Release Notes</Title>
    <Badge success>New</Badge>
  </Row>
  <Row>
    <Title>Deprecated API</Title>
    <Badge danger>Removed</Badge>
  </Row>
</Col>
```

## Title in context

Titles work well with other typography components in cards and sections.

```tsx demo
<Card>
  <Title lg primary fontBold>Product Features</Title>
  <Text secondary>Everything you need to build modern applications.</Text>
  <Title sm>Performance</Title>
  <Text>Optimized for speed and efficiency.</Text>
  <Title sm>Accessibility</Title>
  <Text>Built with ARIA best practices.</Text>
</Card>
```

## Frequently asked questions

### How do I change the font of every heading?

Re-declare the `--font-heading` token, which `Title`, `SectionTitle` and `PageTitle` read through their default `fontHeading` prop. It points at the sans font, so headings match the body text until you set it, for example with `:root { --font-heading: Georgia, serif; }` after the VaneUI stylesheet. A web font has to be loaded before the token can name it.

### Why does my page outline jump from h1 to h3?

Title renders an `<h3>`, so a page with a PageTitle and Titles but no SectionTitle skips the second level, which screen reader users notice when they move from heading to heading. Use a SectionTitle for the `<h2>` level, or keep the look of a Title and pass `tag="h2"`, as under [Custom HTML tag](#custom-html-tag). Each heading should be one level below the heading of its section.

### How do I change every Title at once?

Set the defaults on the flat `title` node, for example `themeDefaults={{ title: { fontBold: true } }}`. A Modal renders its plain-text `title` as a Title, so dialog titles follow the same node. `SectionTitle` and `PageTitle` have their own nodes, `sectionTitle` and `pageTitle`, so a change to `title` leaves them as they are.
