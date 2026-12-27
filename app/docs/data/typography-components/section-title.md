---
componentKey: sectionTitle
importPath: 'import { SectionTitle } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/typography/sectionTitle/SectionTitle.tsx
since: 0.9.0
---

SectionTitle opens each major part of a page, such as features, pricing or FAQ. Like the other heading components, its font size steps down at tablet and mobile widths, and passing `href` renders an `<a>` in place of the `<h2>`. Keep [PageTitle](/docs/typography-components/page-title) for the `<h1>` that names the page, and use [Title](/docs/typography-components/title) for headings inside a section, such as card titles.

## Basic usage

SectionTitle renders an `<h2>` heading for major section headings. It defaults to `fontSemibold` weight, `fontHeading` font family, `inheritAppearance` appearance, and `textStart` (text starts at the reading start).

```tsx demo
<SectionTitle>Getting started</SectionTitle>
```

## SectionTitle, Title or PageTitle: choosing the heading level

SectionTitle is the `<h2>`: one per major part of a page, such as pricing, a settings group or a FAQ, usually at the top of a [Section](/docs/layout-components/section). For other headings:

- The heading that names the page is a [PageTitle](/docs/typography-components/page-title) (`<h1>`).
- The heading of a card, a dialog or a group inside a section is a [Title](/docs/typography-components/title) (`<h3>`), even when the design wants it large: give the Title a size prop instead.
- A short label above a heading (an eyebrow) is a [Text](/docs/typography-components/text) with `xs`, `uppercase` and `secondary`, which adds nothing to the outline.

## Sizes

Section titles come in five sizes: `xs`, `sm`, `md` (default), `lg`, `xl`. On desktop they run 16, 18, 20, 30 and 36px, so `md` is 20px and `lg` and `xl` are hero sizes.

```tsx demo
<Col>
  <SectionTitle xs>Extra small section title</SectionTitle>
  <SectionTitle sm>Small section title</SectionTitle>
  <SectionTitle>Medium section title (default)</SectionTitle>
  <SectionTitle lg>Large section title</SectionTitle>
  <SectionTitle xl>Extra large section title</SectionTitle>
</Col>
```

## Appearances

By default, SectionTitle uses the `inheritAppearance` appearance: it inherits color from its parent. Use explicit appearances like `primary`, `secondary`, `success`, `warning`, `danger`, `info` to override.

```tsx demo
<Col>
  <SectionTitle primary>Primary section title</SectionTitle>
  <SectionTitle secondary>Secondary section title</SectionTitle>
  <SectionTitle success>Success section title</SectionTitle>
  <SectionTitle warning>Warning section title</SectionTitle>
  <SectionTitle danger>Danger section title</SectionTitle>
  <SectionTitle info>Info section title</SectionTitle>
</Col>
```

## Variants

Headings never paint a background, so the variant only picks which colour of the appearance the heading is painted in. `outline`, the default, uses the appearance's own colour. `filled` uses the "on this fill" colour, for a heading sitting on a filled surface of the same appearance. From `@vaneui/ui` 1.14.0, inside any filled component (a filled Card, Section, Alert, Row, Col or any other) an outline heading takes the fill's text colour, so it reads there with no extra prop.

```tsx demo
<Col>
  <SectionTitle info>outline info, on the page surface</SectionTitle>
  <SectionTitle danger>outline danger, on the page surface</SectionTitle>
  <Card info filled>
    <SectionTitle info filled>filled info, on a matching filled Card</SectionTitle>
  </Card>
  <Card danger filled>
    <SectionTitle danger filled>filled danger, on a matching filled Card</SectionTitle>
  </Card>
</Col>
```

## PageTitle vs SectionTitle vs Title

Three heading components for a clean semantic hierarchy.

```tsx demo
<Col>
  <PageTitle>Page heading (h1)</PageTitle>
  <SectionTitle>Section heading (h2)</SectionTitle>
  <Title>Subsection heading (h3)</Title>
</Col>
```

## Font weights

SectionTitle is `fontSemibold` by default. Override with any weight prop: `fontThin`, `fontExtralight`, `fontLight`, `fontNormal`, `fontMedium`, `fontSemibold`, `fontBold`, `fontExtrabold`, `fontBlack`.

```tsx demo
<Col>
  <SectionTitle fontLight>Light section title</SectionTitle>
  <SectionTitle fontNormal>Normal section title</SectionTitle>
  <SectionTitle fontMedium>Medium section title</SectionTitle>
  <SectionTitle>Semibold section title (default)</SectionTitle>
  <SectionTitle fontBold>Bold section title</SectionTitle>
  <SectionTitle fontBlack>Black section title</SectionTitle>
</Col>
```

## Font families

Switch between `fontSans`, `fontSerif`, and `fontMono` font families.

```tsx demo
<Col>
  <SectionTitle fontSans>Sans-serif section title</SectionTitle>
  <SectionTitle fontSerif>Serif section title</SectionTitle>
  <SectionTitle fontMono>Monospace section title</SectionTitle>
</Col>
```

## Italic

Use the `italic` prop for italic emphasis.

```tsx demo
<SectionTitle italic>Italic section title</SectionTitle>
```

## Uppercase

Use the `uppercase` prop to render the title in all caps. Capitals are slower to read, so keep `uppercase` for a short eyebrow above a heading and type the text itself in sentence case, as [Writing UI text](/docs/foundations/writing-ui-text) describes.

```tsx demo
<SectionTitle uppercase>Uppercase section title</SectionTitle>
```

## Text alignment

SectionTitle starts at the reading start (`textStart`) by default. Use `textCenter`, `textRight`, or `textJustify` to change alignment.

```tsx demo
<Col>
  <SectionTitle wFull>Start aligned (default)</SectionTitle>
  <SectionTitle wFull textCenter>Center aligned</SectionTitle>
  <SectionTitle wFull textRight>Right aligned</SectionTitle>
</Col>
```

## Custom HTML tag

Override the rendered tag with the `as` prop when the visual style of SectionTitle is wanted but a different semantic level is required. Keep one `<h1>` per page, the one [PageTitle](/docs/typography-components/page-title) renders.

```tsx demo
<Col>
  <SectionTitle>Rendered as h2 (default)</SectionTitle>
  <SectionTitle as="h3">Rendered as h3</SectionTitle>
  <SectionTitle as="h4">Rendered as h4</SectionTitle>
</Col>
```

## SectionTitle in a Section

`SectionTitle` is designed to head a `<Section>`. Use them together so the visual structure matches the semantic outline.

```tsx demo
<Col>
  <Section>
    <SectionTitle>Installation</SectionTitle>
    <Text>Install VaneUI using npm or yarn.</Text>
  </Section>
  <Section>
    <SectionTitle>Usage</SectionTitle>
    <Text>Import components and start building.</Text>
  </Section>
</Col>
```

## SectionTitle in context

A SectionTitle can open a Card that stands for a whole part of the page. The headings inside it are Titles, one level below.

```tsx demo
<Card>
  <SectionTitle lg primary>Product features</SectionTitle>
  <Text secondary>Everything you need to build modern applications.</Text>
  <Title sm>Performance</Title>
  <Text>Optimized for speed and efficiency.</Text>
  <Title sm>Accessibility</Title>
  <Text>Built with ARIA best practices.</Text>
</Card>
```

## Section header pattern

Combine SectionTitle with Divider and content for a structured section.

```tsx demo
<Col>
  <SectionTitle primary>Getting started</SectionTitle>
  <Divider />
  <Text>Follow the steps below to set up your project.</Text>
  <SectionTitle primary>Configuration</SectionTitle>
  <Divider />
  <Text>Customize the settings to match your requirements.</Text>
</Col>
```

## SectionTitle do and don't

**Do:** name what the section holds in a few words of sentence case ("Payment history", "Team members"), so a reader who jumps from heading to heading knows where each one leads.

**Don't:** write a heading that fits any page, such as "Overview" or "More info", because in a list of headings it tells the reader nothing.

**Do:** keep SectionTitle at `md` on app screens and use `lg` or `xl` on marketing pages, where a heading opens a band of content.

**Don't:** give a dense app screen a 30px SectionTitle, because it pushes the controls down and competes with the PageTitle. See [Typography](/docs/foundations/typography#product-screens-and-marketing-pages).

**Do:** use a Title for the headings inside a section, such as card titles.

**Don't:** use a small SectionTitle as a card heading to get its look: the cards then sit at the same level as the section that holds them.

## SectionTitle keyboard and screen reader support

SectionTitle renders an `<h2>`; `as` changes the level, and `href` turns it into an `<a>` that is no longer a heading. It is not focusable and handles no keys. Screen reader users move through a page by its headings, and the h2s are the table of contents they hear.

What you add:

- One PageTitle above the SectionTitles, and Titles below them, with no level skipped.
- For an anchor link, nest a [Link](/docs/typography-components/link) in the heading, as the [FAQ](#how-do-i-add-an-anchor-link-to-a-sectiontitle) shows, so the heading stays in the outline.

The [Accessibility](/docs/foundations/accessibility) page has the full heading rules.

## Frequently asked questions

### Why doesn't `textCenter` center my SectionTitle?

SectionTitle is `wFit` by default, so its box is as wide as its text, and centering the text inside that box moves nothing. Add `wFull` so the box spans its parent and the text centers in it, as in [Text alignment](#text-alignment). To center the heading box itself, put `itemsCenter` on the parent; a heading that wraps onto several lines then also needs `textCenter`.

### How do I add an anchor link to a SectionTitle?

Give the SectionTitle an `id` and nest a [Link](/docs/typography-components/link) with `href` set to `#` and that id inside it. Do not pass `href` to the SectionTitle itself: it then renders an `<a>` in place of the `<h2>`, and the page loses the heading. Link takes the heading's size, but it is `fontSans` by default, so add `fontHeading` when your heading font differs.

### How do I put an action next to a SectionTitle?

Put both in `<Row justifyBetween>`: the SectionTitle keeps its fit width, and the Button or Link after it moves to the end edge. Add `itemsBaseline` to line the action up with the heading text rather than its box, and `flexWrap` so that on a narrow screen the action drops below a long heading instead of squeezing it.
