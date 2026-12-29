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
<Col>
  <Title>Notifications</Title>
  <Text>Choose which updates we send to your email.</Text>
</Col>
```

## Title, another heading level or bold Text: choosing the right one

Title is the `<h3>`: the heading of a card, a dialog or a group of rows inside a section. Pick a heading by the level it takes in the outline, then set its look with a size prop.

- The name of the whole page is a [PageTitle](/docs/typography-components/page-title) (`<h1>`), and a heading that opens a major part of the page is a [SectionTitle](/docs/typography-components/section-title) (`<h2>`).
- A bold lead-in or a label that opens no section is a [Text](/docs/typography-components/text) with `fontSemibold`, so the outline gets no heading with nothing under it.
- The name of a form control is a [Label](/docs/form-components/label) or a [Field](/docs/form-components/field) `label`.

## Sizes

Titles come in five sizes: `xs`, `sm`, `md` (default), `lg`, `xl`. On the page they run 14, 16, 18, 20 and 24px on desktop (18px at `md`), and from `md` up they step down on phones (`xl` on tablets too). Inside a Card, a Modal, a Popup or an Accordion's content a Title runs 14, 16, 18, 20 and 24px at every width (see [type sizes inside a Card](/docs/layout-components/card#type-sizes-inside-a-card)).

```tsx demo
<Col>
  <Title xs>Extra small title</Title>
  <Title sm>Small title</Title>
  <Title>Medium title (default)</Title>
  <Title lg>Large title</Title>
  <Title xl>Extra large title</Title>
</Col>
```

## Appearances

By default, Title uses the `inheritAppearance` appearance: it inherits color from its parent. Use explicit appearances like `primary`, `secondary`, `success`, `danger`, `warning`, `info` to override.

```tsx demo
<Col>
  <Title primary>Primary title</Title>
  <Title secondary>Secondary title</Title>
  <Title success>Success title</Title>
  <Title warning>Warning title</Title>
  <Title danger>Danger title</Title>
  <Title info>Info title</Title>
</Col>
```

## Variants

Headings never paint a background, so the variant only picks which colour of the appearance the heading is painted in. `outline`, the default, uses the appearance's own colour. `filled` uses the "on this fill" colour, for a heading sitting on a filled surface of the same appearance. From `@vaneui/ui` 1.14.0, inside any filled component (a filled Card, Section, Alert, Row, Col or any other) an outline heading takes the fill's text colour, so it reads there with no extra prop.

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
  <PageTitle>Page heading (h1)</PageTitle>
  <SectionTitle>Section heading (h2)</SectionTitle>
  <Title>Subsection heading (h3)</Title>
</Col>
```

## Font weights

Title is `fontSemibold` by default. Override with any weight prop: `fontThin`, `fontExtralight`, `fontLight`, `fontNormal`, `fontMedium`, `fontSemibold`, `fontBold`, `fontExtrabold`, `fontBlack`.

```tsx demo
<Col>
  <Title fontLight>Light title</Title>
  <Title fontNormal>Normal title</Title>
  <Title fontMedium>Medium title</Title>
  <Title>Semibold title (default)</Title>
  <Title fontBold>Bold title</Title>
  <Title fontBlack>Black title</Title>
</Col>
```

## Font families

Switch between `fontSans`, `fontSerif`, and `fontMono` font families.

```tsx demo
<Col>
  <Title fontSans>Sans-serif title</Title>
  <Title fontSerif>Serif title</Title>
  <Title fontMono>Monospace title</Title>
</Col>
```

## Italic

Use the `italic` prop for italic emphasis.

```tsx demo
<Title italic>Italic title</Title>
```

## Uppercase

Use the `uppercase` prop to render the title in all caps. Capitals are slower to read, so keep `uppercase` for a short eyebrow above a heading and type the text itself in sentence case, as [Writing UI text](/docs/foundations/writing-ui-text) describes.

```tsx demo
<Title uppercase>Uppercase title</Title>
```

## Text alignment

Title is left-aligned by default. Use `textCenter`, `textRight`, or `textJustify` to change alignment.

```tsx demo
<Card>
  <Title wFull>Left aligned (default)</Title>
  <Title wFull textCenter>Center aligned</Title>
  <Title wFull textRight>Right aligned</Title>
</Card>
```

## Custom HTML tag

Override the rendered tag with the `as` prop when the visual style of Title is wanted but a different semantic level is required. Keep one `<h1>` per page, the one [PageTitle](/docs/typography-components/page-title) renders.

```tsx demo
<Col>
  <Title as="h2">Rendered as h2</Title>
  <Title>Rendered as h3 (default)</Title>
  <Title as="h4">Rendered as h4</Title>
</Col>
```

## Title with Badge context

Titles pair naturally with badges, chips, and other inline components.

```tsx demo
<Col>
  <Row>
    <Title>Release notes</Title>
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
  <Title lg primary fontBold>Product features</Title>
  <Text secondary>Everything you need to build modern applications.</Text>
  <Title sm>Performance</Title>
  <Text>Optimized for speed and efficiency.</Text>
  <Title sm>Accessibility</Title>
  <Text>Built with ARIA best practices.</Text>
</Card>
```

## Title do and don't

**Do:** put each Title one level below the heading of its section, so the outline reads h2, then h3.

```tsx demo
<Col>
  <SectionTitle>Billing</SectionTitle>
  <Title>Payment method</Title>
  <Text>Visa ending in 4242</Text>
  <Title>Invoices</Title>
  <Text>Sent on the first day of each month.</Text>
</Col>
```

**Don't:** place a Title right under a PageTitle, because the outline then jumps from h1 to h3 and screen reader users wonder what they missed. Add a SectionTitle, or pass `as="h2"` as the [FAQ](#why-does-my-page-outline-jump-from-h1-to-h3) shows.

```tsx
<Col>
  <PageTitle>Billing</PageTitle>
  <Title>Payment method</Title>
</Col>
```

**Do:** write a short title in sentence case that names what follows ("Payment method"), with no period at the end.

**Don't:** write "Payment Method" or set a heading in `uppercase`, because Title Case and capitals are slower to read and make every heading look equally loud.

**Do:** use `<Text fontSemibold>` for a bold word or label that opens no section.

**Don't:** use a Title to make a word stand out, because it adds a heading with no content to the list of headings screen reader users jump through.

## Title keyboard and screen reader support

Title renders an `<h3>`; `as` changes the level, and `href` turns it into an `<a>` that is no longer a heading. It is not focusable and handles no keys. Screen reader users list the headings of a page and jump between them, most screen readers by level as well, so the level is how they find a card or a group.

VaneUI renders a real heading element, and a Modal names its dialog after the Title in its `ModalHeader` or its `title` prop (`aria-labelledby`). What you add:

- Keep the levels in order under one PageTitle, as above.
- To link a heading, nest a [Link](/docs/typography-components/link) in the Title instead of passing `href`, so the heading stays in the outline.

The [Accessibility](/docs/foundations/accessibility) page has the full heading rules.

## Frequently asked questions

### How do I change the font of every heading?

Re-declare the `--font-heading` token, which `Title`, `SectionTitle` and `PageTitle` read through their default `fontHeading` prop. It points at the sans font, so headings match the body text until you set it, for example with `:root { --font-heading: Georgia, serif; }` after the VaneUI stylesheet. A web font has to be loaded before the token can name it.

### Why does my page outline jump from h1 to h3?

Title renders an `<h3>`, so a page with a PageTitle and Titles but no SectionTitle skips the second level, which screen reader users notice when they move from heading to heading. Use a SectionTitle for the `<h2>` level, or keep the look of a Title and pass `as="h2"`, as under [Custom HTML tag](#custom-html-tag). Each heading should be one level below the heading of its section.

### How do I change every Title at once?

Set the defaults on the flat `title` node, for example `themeDefaults={{ title: { fontBold: true } }}`. A Modal renders its plain-text `title` as a Title, so dialog titles follow the same node. `SectionTitle` and `PageTitle` have their own nodes, `sectionTitle` and `pageTitle`, so a change to `title` leaves them as they are.
