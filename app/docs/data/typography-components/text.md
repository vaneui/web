---
componentKey: text
importPath: 'import { Text } from "@vaneui/ui"'
since: 1.0.0
---

Use Text for paragraphs, captions and helper copy. It renders a `<p>` element, or an `<a>` when `href` is set. For headings, use [Title](/docs/typography-components/title) and its siblings, which render `<h1>` to `<h3>`. For a link inside a sentence, nest a [Link](/docs/typography-components/link) in the Text: it keeps the link color and takes the size of the text around it.

## Basic usage

Put a line or a paragraph of body text in a Text.

```tsx demo
<Text>We send your invoice on the first day of each month. It lists every charge since the last one.</Text>
```

## Text, a heading, a Label or an Alert: choosing the right one

Text is for copy the reader reads in place: paragraphs, descriptions, captions and the lines of a Card or a list row. Some text needs a component that tells assistive technology what it is:

- A line that names a section, a card or a dialog is a heading: use [Title](/docs/typography-components/title), [SectionTitle](/docs/typography-components/section-title) or [PageTitle](/docs/typography-components/page-title).
- The name of a form control goes in [Field](/docs/form-components/field) or [Label](/docs/form-components/label), which connect it to the control.
- A message about something that just happened, such as "Changes saved", goes in an [Alert](/docs/basic-components/alert), which a screen reader announces.

## Sizes

Text comes in five sizes: `xs`, `sm`, `md` (default), `lg`, `xl`.

| Size | Font size | Line height |
|------|-----------|-------------|
| `xs` | 12px | 16px |
| `sm` | 14px | 20px |
| `md` | 16px | 24px |
| `lg` | 18px | 28px |
| `xl` | 20px | 28px |

Inside a Card, a Modal, a Popup or an Accordion, a Text without a size prop is as small as `sm` (see [type sizes inside a Card](/docs/layout-components/card#type-sizes-inside-a-card)).

```tsx demo
<Col>
  <Text xs>Extra small text</Text>
  <Text sm>Small text for captions</Text>
  <Text>Medium text (default)</Text>
  <Text lg>Large text for emphasis</Text>
  <Text xl>Extra large text</Text>
</Col>
```

## Text roles

A role is one prop for a common use of body text. It stands for the props in the second column.

| Role | Same as | For |
|------|---------|-----|
| `lead` | `lg secondary` | The paragraph that opens a page or section |
| `label` | `sm fontMedium` | The name above a value, a small heading in a panel |
| `caption` | `xs secondary` | A timestamp, a note under a figure |
| `metric` | `xl fontSemibold tabularNums` | A KPI figure |

```tsx demo
<Card>
  <Text label>Monthly revenue</Text>
  <Text metric>$48,210.00</Text>
  <Text caption>Updated 3 minutes ago</Text>
</Card>
```

A prop of the same kind wins over the role: `<Text caption danger>` is red, and `<Text metric fontBold>` is bold. Pass one role per Text. With two, only one applies, and a development warning names both.

To give every Text a role, use `themeDefaults={{ text: { caption: true } }}` on a ThemeProvider. To add classes to a role, use `extraClasses={{ text: { lead: '...' } }}`.

## Appearances

A Text takes the color of the text around it. Add a color prop to change it: `primary`, `accent`, `secondary`, `tertiary`, `success`, `danger`, `warning` or `info`.

```tsx demo
<Col>
  <Text primary>Primary text for important content</Text>
  <Text accent>Accent text for highlights</Text>
  <Text secondary>Secondary text for supporting content</Text>
  <Text tertiary>Tertiary text for muted content</Text>
  <Text success>Success text for positive feedback</Text>
  <Text danger>Danger text for errors or warnings</Text>
  <Text warning>Warning text for cautionary messages</Text>
  <Text info>Info text for informational content</Text>
</Col>
```

## Variants

`filled` with a color prop, such as `info filled`, paints a block of color behind the text. On a filled Card, leave it off: the text takes the right color by itself.

```tsx demo
<Col>
  <Text info filled>filled info, on the page</Text>
  <Card info filled>
    <Text>no prop, in a filled info Card</Text>
  </Card>
</Col>
```

## Color taken from the parent

Without a color prop, a Text takes its color from its parent, such as a Card.

```tsx demo
<Row flexWrap itemsStretch>
  <Card primary filled>
    <Text fontBold>Inherited primary</Text>
    <Text>This text inherits primary from the Card.</Text>
  </Card>
  <Card success filled>
    <Text fontBold>Inherited success</Text>
    <Text>Inherits success color automatically.</Text>
  </Card>
  <Card border secondary>
    <Text fontBold>On a plain surface</Text>
    <Text>Inherits the Card's own color.</Text>
    <Text danger>Explicit danger overrides inherit.</Text>
  </Card>
</Row>
```

Text in a filled Card always takes the readable color of that Card, so `<Text danger>` shows no red there. Put colored text on the page or in a plain Card.

## Font weights

Set the weight with `fontThin`, `fontExtralight`, `fontLight`, `fontNormal`, `fontMedium`, `fontSemibold`, `fontBold`, `fontExtrabold` or `fontBlack`.

```tsx demo
<Col>
  <Text fontThin>Thin weight</Text>
  <Text fontLight>Light weight</Text>
  <Text fontNormal>Normal weight</Text>
  <Text fontMedium>Medium weight</Text>
  <Text fontSemibold>Semibold weight</Text>
  <Text fontBold>Bold weight</Text>
  <Text fontExtrabold>Extra bold weight</Text>
  <Text fontBlack>Black weight</Text>
</Col>
```

## Font families

Change the font family with `fontSans` (default), `fontSerif` or `fontMono`.

```tsx demo
<Col>
  <Text fontSans>Sans-serif font (default)</Text>
  <Text fontSerif>Serif font for editorial content</Text>
  <Text fontMono>Monospace for code or technical content</Text>
</Col>
```

## Italic, underline, line-through

```tsx demo
<Col>
  <Text italic>Italic text for quotes or terms</Text>
  <Text underline>Underlined text for emphasis</Text>
  <Text lineThrough>Line-through for deleted content</Text>
</Col>
```

## Text transform

Change the case with `uppercase`, `lowercase` or `capitalize`.

```tsx demo
<Col>
  <Text uppercase>Uppercase for labels</Text>
  <Text lowercase>LOWERCASE NORMALIZED</Text>
  <Text capitalize>capitalized words example</Text>
</Col>
```

## Text alignment

Text lines up at the reading start (`textStart`): the left, or the right under `dir="rtl"`. Use `textCenter`, `textRight` or `textJustify` to change it. `textLeft` and `textRight` always mean that side. A Text is only as wide as its words, so add `wFull` to align it across its container.

```tsx demo
<Col>
  <Text wFull>Start aligned (default)</Text>
  <Text wFull textCenter>Center aligned</Text>
  <Text wFull textRight>Right aligned</Text>
  <Text wFull textJustify>Justified text spreads to fill the line, distributing extra space between words across the full container width.</Text>
</Col>
```

## Truncate and line clamp

`truncate` cuts a text to one line with an ellipsis. `lineClamp2` to `lineClamp5` cut it to that many lines. In a `Row`, add `minW0` to the item that holds the text, as in the [Row example](/docs/layout-components/row#shrinking-a-flex-item-with-minw0). Also in a Row, `flex1` makes a Text take the free space, and `noShrink` keeps a short label from shrinking.

```tsx demo
<Col>
  <Text truncate>Truncated single line of text that will be cut off with an ellipsis when it exceeds the container width.</Text>
  <Text wFull lineClamp2>Clamped to two lines. This release note covers the new size props, the revised default appearances, and the spacing changes that now scale with the size prop across every typography component in the library.</Text>
  <Text wFull lineClamp3>Clamped to three lines. The migration guide walks through each change in detail, from the renamed appearance props to the updated default margins, and explains how to update your existing components step by step so nothing renders differently after you upgrade to the latest version.</Text>
</Col>
```

## Even line lengths with textBalance

`textBalance` gives a heading or a short centered text lines of even length. `textPretty` keeps a single word off the last line of a paragraph. A browser that cannot do this wraps the text as usual. The titles, Link, Blockquote and ListItem take both props too.

```tsx demo
<Col maxWSm>
  <Text textCenter>Connect a data source and the first report is ready in a few minutes.</Text>
  <Text textCenter textBalance>Connect a data source and the first report is ready in a few minutes.</Text>
</Col>
```

For long text, `maxWProse` keeps the lines short enough to read with comfort ([line length](/docs/foundations/typography#line-length-for-reading-text)).

## Word break

Text already wraps a long URL or key inside its box, so you need no prop. `breakNormal` turns that off, and `breakAll` breaks anywhere to fill each line. `breakKeep` stops line breaks inside Chinese, Japanese and Korean words. The `w-48` class in the example needs your own Tailwind build (see [Installation](/docs/getting-started/installation)).

```tsx demo
<Col>
  <Card sm className="w-48">
    <Text>
      No prop: https://vaneui.com/docs/typography-components/text wraps.
    </Text>
  </Card>
  <Card sm className="w-48">
    <Text breakNormal>
      breakNormal: https://vaneui.com/docs/typography-components/text overflows.
    </Text>
  </Card>
  <Card sm className="w-48">
    <Text breakAll>
      breakAll: https://vaneui.com/docs/typography-components/text wraps.
    </Text>
  </Card>
</Col>
```

## Letter spacing

Set letter spacing with `trackingTighter`, `trackingTight`, `trackingNormal`, `trackingWide`, `trackingWider` or `trackingWidest`. Text has no extra spacing by default.

```tsx demo
<Col>
  <Text trackingTighter>Tighter letter spacing</Text>
  <Text trackingTight>Tight letter spacing</Text>
  <Text trackingNormal>Normal letter spacing</Text>
  <Text trackingWide>Wide letter spacing</Text>
  <Text trackingWider>Wider letter spacing</Text>
  <Text trackingWidest>Widest letter spacing</Text>
</Col>
```

## Equal-width digits with tabularNums

`tabularNums` gives every digit the same width, so a counter or a price does not shift as it changes. The setting is inherited. `proportionalNums` turns it off again for one element.

```tsx demo
<Col>
  <Text tabularNums>1,111.11</Text>
  <Text tabularNums>8,888.88</Text>
  <Text proportionalNums>1,111.11</Text>
</Col>
```

## Hidden text for screen readers

`srOnly` hides text from view and keeps it for screen readers. Use it for a name that sighted readers get from an icon or a position. The other typography components and [Label](/docs/form-components/label) take it too.

```tsx demo
<Button secondary>
  <Star/>
  <Text as="span" srOnly>Add to favorites</Text>
</Button>
```

## Margins

`margin`, `marginX`, `marginY`, `marginT` and `marginB` add space around a Text, and the space grows with the size prop. Text has no margin by default. Add one where a layout's `gap` does not do the spacing. `marginT marginB` applies both, and `noMargin` removes them all. The titles and Blockquote take these props too.

```tsx demo
<Col noGap>
  <Text>No margin (default), sits flush.</Text>
  <Text marginT marginB>Margin above and below, scales with size.</Text>
  <Text>Another flush line.</Text>
</Col>
```

## Text in context

A product summary uses a Title for its name and Text for the rest.

```tsx demo
<Card>
  <Title>Dashboard template</Title>
  <Text secondary>Templates, rated 4.5 out of 5 in 128 reviews</Text>
  <Text>Sixteen screens built with VaneUI components, ready to adapt for a React and TypeScript project.</Text>
  <Text sm primary fontSemibold tabularNums>$99.00</Text>
</Card>
```

## Text do and don't

**Do:** mark help text and descriptions with `secondary` and keep their default size, so they stay readable.

```tsx demo
<Col noGap>
  <Text fontMedium>Billing email</Text>
  <Text secondary>Invoices are sent to this address.</Text>
  <Text xs secondary>Changed 2 days ago</Text>
</Col>
```

**Don't:** shrink help text to `xs`. That size suits a timestamp or a count, not a line the reader needs in order to act.

```tsx
<Col noGap>
  <Text fontMedium>Billing email</Text>
  <Text xs>Invoices are sent to this address.</Text>
</Col>
```

**Do:** give a Text a status color only when it reports a status, and say the status in words: `<Text danger>Payment failed</Text>`.

**Don't:** color a sentence `success` or `accent` for emphasis, because readers look for a meaning the color does not have. Use `fontSemibold` on the words that matter.

**Do:** write in sentence case and keep one idea per paragraph, with `textPretty` to keep a single word off the last line.

**Don't:** set a whole paragraph in `uppercase` or `fontBold`. Capitals slow reading, and when everything is bold, nothing stands out. See [Writing UI text](/docs/foundations/writing-ui-text).

## Text keyboard and screen reader support

Text renders a `<p>`, or the element `as` names (`span` inside a Button or a Label). It takes no focus and handles no keys. A screen reader reads it in document order as plain text.

A Text with `srOnly` is read but not shown (see [Hidden text for screen readers](#hidden-text-for-screen-readers)). A `skeleton` placeholder is hidden from screen readers (`aria-busy` and `inert`).

What you add:

- For a message that changes in place, such as a result count or "Saved", keep a `<Text role="status">` on the page and change its text. A screen reader announces the new text without moving focus. A status element that is added with its text already in it is often not announced.
- Do not give Text an `onClick`: a `<p>` takes no focus, so a keyboard cannot reach it. Use a [Button](/docs/basic-components/button) for an action and a [Link](/docs/typography-components/link) to go somewhere.

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### Why does React warn about a `<p>` inside a `<p>`?

Text renders a `<p>`, and a paragraph cannot hold another paragraph or a block element such as a `<div>`. So a Text inside a Text, or a Col inside a Text, is invalid HTML. The browser closes the outer paragraph early, and React reports a hydration error on a server-rendered page. Give the inner Text `as="span"`, as you would for a Text inside a Button or a Label.

### Why doesn't `truncate` cut off my text?

`truncate` cuts a Text at the width of its parent, unless the Text has `wScreen`. When nothing is cut, the parent has usually grown to fit the text:

- **In a Row:** add `minW0` to the item that holds the Text, such as a Col, because a flex item does not shrink below its content otherwise.
- **In a Stack:** a Stack wraps its children by default, which makes each child as wide as its text. Use a Col, or add `flexNowrap` to the Stack.

### Should I give Text an `href` or use Link?

Use [Link](/docs/typography-components/link). Text with `href` renders an `<a>` that looks like body text, with no link color and no underline, so readers cannot tell that it is a link. Link adds both, a focus outline, the new-tab handling of `external` and the size of the text around it. To make a whole block clickable, use a Card or a Col with `href`.
