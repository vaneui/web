---
componentKey: pageTitle
importPath: 'import { PageTitle } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/typography/pageTitle/PageTitle.tsx
since: 0.9.0
---

PageTitle is the heading that names the whole screen, such as an article title, a dashboard name or a hero headline. Long titles wrap into lines of similar length (`text-wrap: balance`), and the font size steps down at tablet and mobile widths. Headings below it belong in [SectionTitle](/docs/typography-components/section-title), which renders `<h2>`, and [Title](/docs/typography-components/title), which renders `<h3>`.

## Basic usage

PageTitle renders a large `<h1>` heading for page titles. It defaults to `fontSemibold` weight, `fontHeading` font family, `trackingTight` letter spacing, and `inheritAppearance` appearance.

```tsx demo
<PageTitle>Welcome to VaneUI</PageTitle>
```

## PageTitle, SectionTitle or the logo: choosing the right one

PageTitle is the one `<h1>` of a page and names what this page is ("Billing", "Release notes", a product's headline). Other large text takes another component:

- A second large heading further down, such as a pricing band on a landing page, is a [SectionTitle](/docs/typography-components/section-title) with `xl`, so the page keeps one `<h1>`.
- The title of a dialog is the `title` of a [Modal](/docs/overlay-components/modal), which renders a Title and names the dialog.
- The product name or logo in the header is a [Link](/docs/typography-components/link) to the home page, not a heading: an `<h1>` that repeats on every page names none of them.

## Sizes

Page titles come in five sizes: `xs`, `sm`, `md` (default), `lg`, `xl`. On desktop they run 20, 24, 30, 48 and 60px, so `md` is a 30px page heading and `lg` and `xl` are hero sizes.

```tsx demo
<Col>
  <PageTitle xs>Extra small page title</PageTitle>
  <PageTitle sm>Small page title</PageTitle>
  <PageTitle>Medium page title (default)</PageTitle>
  <PageTitle lg>Large page title</PageTitle>
  <PageTitle xl>Extra large page title</PageTitle>
</Col>
```

## Appearances

By default, PageTitle uses the `inheritAppearance` appearance: it inherits color from its parent. Use explicit appearances like `primary`, `secondary`, `success`, `warning`, `danger`, `info` to override.

```tsx demo
<Col>
  <PageTitle primary>Primary page title</PageTitle>
  <PageTitle secondary>Secondary page title</PageTitle>
  <PageTitle success>Success page title</PageTitle>
  <PageTitle warning>Warning page title</PageTitle>
  <PageTitle danger>Danger page title</PageTitle>
  <PageTitle info>Info page title</PageTitle>
</Col>
```

## Variants

Headings never paint a background, so the variant only picks which colour of the appearance the heading is painted in. `outline`, the default, uses the appearance's own colour. `filled` uses the "on this fill" colour, for a heading sitting on a filled surface of the same appearance. From `@vaneui/ui` 1.14.0, inside any filled component (a filled Card, Section, Alert, Row, Col or any other) an outline heading takes the fill's text colour, so it reads there with no extra prop.

```tsx demo
<Col>
  <PageTitle info>outline info, on the page surface</PageTitle>
  <PageTitle danger>outline danger, on the page surface</PageTitle>
  <Card info filled>
    <PageTitle info filled>filled info, on a matching filled Card</PageTitle>
  </Card>
  <Card danger filled>
    <PageTitle danger filled>filled danger, on a matching filled Card</PageTitle>
  </Card>
</Col>
```

## PageTitle vs SectionTitle vs Title

Three heading components for a clean semantic hierarchy. Use them together so the document outline matches the visual hierarchy.

```tsx demo
<Col>
  <PageTitle>Page heading (h1)</PageTitle>
  <SectionTitle>Section heading (h2)</SectionTitle>
  <Title>Subsection heading (h3)</Title>
</Col>
```

## Font weights

PageTitle is `fontSemibold` by default. Override with any weight prop: `fontThin`, `fontExtralight`, `fontLight`, `fontNormal`, `fontMedium`, `fontSemibold`, `fontBold`, `fontExtrabold`, `fontBlack`.

```tsx demo
<Col>
  <PageTitle fontLight>Light page title</PageTitle>
  <PageTitle fontNormal>Normal page title</PageTitle>
  <PageTitle fontMedium>Medium page title</PageTitle>
  <PageTitle>Semibold page title (default)</PageTitle>
  <PageTitle fontBold>Bold page title</PageTitle>
  <PageTitle fontBlack>Black page title</PageTitle>
</Col>
```

## Font families

Switch between `fontSans`, `fontSerif`, and `fontMono` font families.

```tsx demo
<Col>
  <PageTitle fontSans>Sans-serif page title</PageTitle>
  <PageTitle fontSerif>Serif page title</PageTitle>
  <PageTitle fontMono>Monospace page title</PageTitle>
</Col>
```

## Italic

Use the `italic` prop for italic emphasis.

```tsx demo
<PageTitle italic>Italic page title</PageTitle>
```

## Text alignment

PageTitle starts at the reading start (`textStart`) by default. Use `textCenter`, `textRight`, or `textJustify` to change alignment.

```tsx demo
<Card>
  <PageTitle wFull>Start aligned (default)</PageTitle>
  <PageTitle wFull textCenter>Center aligned</PageTitle>
  <PageTitle wFull textRight>Right aligned</PageTitle>
</Card>
```

## Custom HTML tag

Override the rendered tag with the `as` prop when the visual style of PageTitle is wanted but a different semantic level is required.

```tsx demo
<Col>
  <PageTitle>Rendered as h1 (default)</PageTitle>
  <PageTitle as="h2">Rendered as h2</PageTitle>
  <PageTitle as="h3">Rendered as h3</PageTitle>
  <PageTitle as="div">Rendered as div</PageTitle>
</Col>
```

## PageTitle in context

Page titles work well as the main heading of a page, paired with a subtitle.

```tsx demo
<Card>
  <PageTitle primary>Product documentation</PageTitle>
  <Text secondary>Learn how to use VaneUI components in your projects.</Text>
  <Text>Get started with our comprehensive guides and examples.</Text>
</Card>
```

## Page header pattern

Combine PageTitle with Text and Divider for a complete page header.

```tsx demo
<Col>
  <PageTitle>Dashboard</PageTitle>
  <Text secondary>Welcome back. Here is an overview of your projects.</Text>
  <Divider />
  <Text>Content goes here...</Text>
</Col>
```

## Hero page header

Combine an `xl` PageTitle with a large subtitle and a call to action for a marketing-style hero.

```tsx demo
<Stack itemsCenter>
  <PageTitle xl textCenter>Build faster with VaneUI</PageTitle>
  <Text lg secondary textCenter>A boolean-props React component library powered by Tailwind CSS v4.</Text>
  <Row flexWrap justifyCenter>
    <Button filled>Get started</Button>
    <Button>View on GitHub</Button>
  </Row>
</Stack>
```

## PageTitle do and don't

**Do:** keep the PageTitle of an app screen at `md` (30px on desktop), with a line of `secondary` Text under it.

```tsx demo
<Col>
  <PageTitle>Settings</PageTitle>
  <Text secondary>Manage your profile and notifications.</Text>
</Col>
```

**Don't:** use a 48px `lg` title on a screen people work in all day, because it pushes the controls down. Keep `lg` and `xl` for marketing pages, as [Typography](/docs/foundations/typography#product-screens-and-marketing-pages) explains.

```tsx
<Col>
  <PageTitle lg>Settings</PageTitle>
  <Text secondary>Manage your profile and notifications.</Text>
</Col>
```

**Do:** write the page name in sentence case and keep it close to the browser tab title, so both say where the reader is.

**Don't:** write a Title Case headline ("Build Faster with VaneUI") or a greeting that does not name the page, such as "Welcome back" on a billing screen.

## PageTitle keyboard and screen reader support

PageTitle renders an `<h1>`; `as` changes the level, and `href` turns it into an `<a>` that is no longer a heading. It is not focusable and handles no keys. Screen reader users often jump to the `<h1>` first to learn which page they are on, which is why a page has exactly one.

What you add:

- One PageTitle per page, then SectionTitles and Titles in order.
- On client-side navigation, keep the document `<title>` and the PageTitle in step: the Next.js route announcer reads the new page's `<title>`, and falls back to its `<h1>`.

The [Accessibility](/docs/foundations/accessibility) page has the full heading rules.

## Frequently asked questions

### Can a page have more than one PageTitle?

Use one. PageTitle renders an `<h1>`, and a page reads best with a single top-level heading that names it, which screen reader users often jump to first. For a large heading further down, use a SectionTitle with a size prop such as `xl`, or `<PageTitle as="h2">`, which keeps the look and renders an `<h2>`.

### Does PageTitle set the title in the browser tab?

No. PageTitle renders an `<h1>` in the page, and the document `<title>` comes from your framework, such as the `metadata` export of a Next.js page or layout. Set both, and keep their wording close: the tab title can add the site name, while the PageTitle names the page itself.

### How do I keep a PageTitle the same size on a phone?

Pass `responsiveSizing={false}`. `responsiveSizing` is on by default for the headings, so a PageTitle steps its font size down below 1024px and again below 768px. Turned off, it keeps the size of its size prop at every width, so pick a size whose longest title still fits a narrow screen in a few lines.
