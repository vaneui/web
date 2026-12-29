---
componentKey: text
importPath: 'import { Text } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/typography/text/Text.tsx
since: 1.0.0
---

Use Text for paragraphs, captions and helper copy. It renders a `<p>` element, or an `<a>` when `href` is set. Headings belong in [Title](/docs/typography-components/title) and its siblings, which render `<h1>` to `<h3>` elements. For a link inside a sentence, nest a [Link](/docs/typography-components/link) in the Text: it keeps the link color and matches the size of the text around it.

## Basic usage

Text renders a `<p>` for a line or a paragraph of body text.

```tsx demo
<Text>We send your invoice on the first day of each month. It lists every charge since the last one.</Text>
```

## Text, a heading, a Label or an Alert: choosing the right one

Text holds copy the reader reads in place: paragraphs, descriptions, captions and the lines of a Card or a list row. Some text needs a component that tells assistive technology what it is:

- A line that names a section, a card or a dialog is a heading: [Title](/docs/typography-components/title), [SectionTitle](/docs/typography-components/section-title) or [PageTitle](/docs/typography-components/page-title), so it joins the page outline.
- The name of a form control goes in [Field](/docs/form-components/field) or [Label](/docs/form-components/label), which point it at the control.
- A message about something that just happened, such as an error or "Changes saved", goes in an [Alert](/docs/basic-components/alert), which a screen reader announces.

## Sizes

Text comes in different sizes: `xs`, `sm`, `md` (default), `lg`, `xl` (12, 14, 16, 18 and 20px). Inside a Card, a Modal, a Popup or an Accordion's content an unsized Text is 14px (see [type sizes inside a Card](/docs/layout-components/card#type-sizes-inside-a-card)).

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

From `@vaneui/ui` 1.15.0, Text takes a role for the four common uses of body text, in place of the props each stands for:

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

A role renders like the props it stands for, on the page and in a Card. A prop of the same kind next to a role wins with no warning: `<Text caption danger>` is `xs danger`, and `<Text metric fontBold>` is bold. Pass one role per Text: with two, the first of `lead`, `label`, `caption`, `metric` wins and a development warning names both. To set a role for every Text below a ThemeProvider, use `themeDefaults={{ text: { caption: true } }}`, and add classes per role with `extraClasses={{ text: { lead: '...' } }}`.

## Appearances

Text supports explicit color appearances: `primary`, `accent`, `secondary`, `tertiary`, `success`, `danger`, `warning`, `info`. Use these to override the default `inheritAppearance` behavior.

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

`outline`, the default, paints no background and draws the text in the appearance's own color, for a plain surface. An explicit `filled` paints the appearance's fill behind the text and draws it in the "on this fill" color. From `@vaneui/ui` 1.14.0, inside any filled component (a filled Card, Section, Alert, Row, Col or any other) an outline text takes the fill's text color, so it reads there with no extra prop.

```tsx demo
<Col>
  <Text info>outline info, on the page surface</Text>
  <Text danger>outline danger, on the page surface</Text>
  <Card info filled>
    <Text info filled>filled info, on a matching filled Card</Text>
  </Card>
  <Card danger filled>
    <Text danger filled>filled danger, on a matching filled Card</Text>
  </Card>
</Col>
```

For text on a surface that is already filled, leave `filled` off: the text takes the fill's text color by itself. For a padded surface behind the words, wrap the text in a filled `Card`.

## Inherit appearance (default)

Text defaults to the `inheritAppearance` appearance: it picks up its color from the parent via CSS cascade instead of applying its own. Set an explicit appearance to override.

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

Off a fill, an explicit appearance stops inheriting, so it has to read on the surface it lands on. From `@vaneui/ui` 1.14.0, inside any filled component (a filled Card, Section, Alert, Row, Col or any other), `<Text danger>` takes the fill's text color whatever its appearance, because Text paints no surface of its own. An outline Card or Alert inside the fill starts over, so the text in it keeps its own color, and a fill inside that hands its color on again. That holds two levels deep: a third fill below two outline surfaces (fill, outline Card, fill, outline Card, fill) does not hand its color on, so do not nest fills more than two deep inside outline surfaces.

## Font weights

Control weight with `fontThin`, `fontExtralight`, `fontLight`, `fontNormal`, `fontMedium`, `fontSemibold`, `fontBold`, `fontExtrabold`, `fontBlack`.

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

Switch font family with `fontSans` (default), `fontSerif`, `fontMono`.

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

Use `uppercase`, `lowercase`, `capitalize`.

```tsx demo
<Col>
  <Text uppercase>Uppercase for labels</Text>
  <Text lowercase>LOWERCASE NORMALIZED</Text>
  <Text capitalize>capitalized words example</Text>
</Col>
```

## Text alignment

Align text with `textStart` (the default from `@vaneui/ui` 1.14.0; before, `textLeft`), `textCenter`, `textRight`, `textJustify`. `textStart` is the left in left-to-right pages and the right under `dir="rtl"`, while `textLeft` always means the physical left. Text defaults to `wFit`, so set `wFull` to see alignment effects across the container.

```tsx demo
<Col>
  <Text wFull>Start aligned (default)</Text>
  <Text wFull textCenter>Center aligned</Text>
  <Text wFull textRight>Right aligned</Text>
  <Text wFull textJustify>Justified text spreads to fill the line, distributing extra space between words across the full container width.</Text>
</Col>
```

## Truncate and line clamp

Use `truncate` for single-line ellipsis, or `lineClamp2`/`lineClamp3`/`lineClamp4`/`lineClamp5` for multi-line clamping. From `@vaneui/ui` 1.9.0, `truncate` also caps the Text at the width of its parent, so a long line ends in an ellipsis without `wFull`. Before 1.9.0, add `wFull`. Inside a Row, the flex item that holds the Text takes `minW0`, as in the [Row example](/docs/layout-components/row#shrinking-a-flex-item-with-minw0). In a `Row`, `flex1` makes a Text take the free room and `noShrink` keeps a short label at its own width next to an item that grows (from `@vaneui/ui` 1.12.1, with `flexAuto` and `flexNone`).

From `@vaneui/ui` 1.20.0, truncated and clamped text keeps the marks above its first line, such as the accents of `Å` or `É`. Its margin and padding stay as they are. The same holds for the titles, Blockquote, ListItem, Link, Label and a NavLink label. The lines a clamp hides add no room to scroll. Clamped text has no baseline, so in a `Row itemsBaseline` it lines up by its bottom edge. Where the row's text is one size, `itemsStart` lines it up by the top.

A focused clamped link draws its ring outside its box. Its text clips at that box while focused, so tall marks can be cut then. A link on the first line of a clamped Text shows its whole ring. In a browser without `overflow-clip-margin` (Safari), a link at the start or end of that line loses that side of the ring.

```tsx demo
<Col>
  <Text truncate>Truncated single line of text that will be cut off with an ellipsis when it exceeds the container width.</Text>
  <Text wFull lineClamp2>Clamped to two lines. This release note covers the new size props, the revised default appearances, and the spacing changes that now scale with the size prop across every typography component in the library.</Text>
  <Text wFull lineClamp3>Clamped to three lines. The migration guide walks through each change in detail, from the renamed appearance props to the updated default margins, and explains how to update your existing components step by step so nothing renders differently after you upgrade to the latest version.</Text>
</Col>
```

## Even line lengths with textBalance

`textBalance` gives a heading or a short centered line lines of even length, and `textPretty` keeps a single word off the last line of a paragraph. Both set CSS `text-wrap` (from `@vaneui/ui` 1.12.1), and a browser without it wraps the text as usual. The titles, Link, Blockquote and ListItem take them too.

```tsx demo
<Col className="max-w-sm">
  <Text textCenter>Connect a data source and the first report is ready in a few minutes.</Text>
  <Text textCenter textBalance>Connect a data source and the first report is ready in a few minutes.</Text>
</Col>
```

## Word break

Control how long unbreakable strings behave when they would overflow the container. `breakWords` wraps a long word onto the next line (`overflow-wrap: break-word`), `breakAll` breaks between any two characters, `breakKeep` prevents breaks in CJK text, and `breakNormal` sets `overflow-wrap: normal` so the string overflows. By default Text already wraps long strings (`overflow-wrap: anywhere`). This is the opposite of `truncate`: instead of hiding the overflow, the text wraps to fit.

```tsx demo
<Col>
  <Card sm className="w-48">
    <Text breakNormal>
      breakNormal: https://vaneui.com/docs/typography-components/text overflows.
    </Text>
  </Card>
  <Card sm className="w-48">
    <Text breakWords>
      breakWords: https://vaneui.com/docs/typography-components/text wraps.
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

Control letter spacing with `trackingTighter`, `trackingTight`, `trackingNormal`, `trackingWide`, `trackingWider`, `trackingWidest`. Text has no tracking by default (`0`), and the line height sits on a 4px grid (12/16, 14/20, 16/24, 18/28 and 20/28 from `xs` to `xl`).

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

`tabularNums` gives every digit the same width, for numbers that update in place, such as a counter or a price, so the text does not shift. `proportionalNums` undoes it under an ancestor that set it. The setting is inherited. Needs `@vaneui/ui` 1.9.0 or later.

```tsx demo
<Col>
  <Text tabularNums>1,111.11</Text>
  <Text tabularNums>8,888.88</Text>
  <Text proportionalNums>1,111.11</Text>
</Col>
```

## Hidden text for screen readers

`srOnly` hides the text from view and keeps it for screen readers, for a label that the layout already shows with an icon or a position, such as the name of an icon-only control or the "(opens in new window)" note that [Link](/docs/typography-components/link) adds after an external link. It needs `@vaneui/ui` 1.8.0 or later, and the other typography components and [Label](/docs/form-components/label) take it too.

```tsx demo
<Button secondary>
  <Star/>
  <Text as="span" srOnly>Add to favorites</Text>
</Button>
```

## Margins

Block typography (`Text`, `Title`, `SectionTitle`, `PageTitle`, `Blockquote`) accepts size-driven margin props: `margin` (all sides), `marginX`, `marginY`, `marginT`, and `marginB`. `Text` defaults to `noMargin`, so opt in where you need vertical rhythm outside a gap-based layout. The margin scales with the size prop. Side props compose: `marginT marginB` applies both. `noMargin` resets and wins.

```tsx demo
<Col noGap>
  <Text>No margin (default), sits flush.</Text>
  <Text marginT marginB>Margin above and below, scales with size.</Text>
  <Text>Another flush line.</Text>
</Col>
```

## Text in context

A product summary combines size, appearance and weight props.

```tsx demo
<Col>
  <Card>
    <Text lg fontBold>Dashboard template</Text>
    <Text secondary>Templates, rated 4.5 out of 5 in 128 reviews</Text>
    <Text>Sixteen screens built with VaneUI components, ready to adapt for a React and TypeScript project.</Text>
    <Text sm primary fontSemibold tabularNums>$99.00</Text>
  </Card>
</Col>
```

## Text do and don't

**Do:** mark help text and descriptions with `secondary` at their default size, so they stay readable at 14px or more.

```tsx demo
<Col noGap>
  <Text fontMedium>Billing email</Text>
  <Text secondary>Invoices are sent to this address.</Text>
  <Text xs secondary>Changed 2 days ago</Text>
</Col>
```

**Don't:** shrink help text to `xs`, because 12px suits metadata such as a timestamp or a count, not a line the reader needs in order to act.

```tsx
<Col noGap>
  <Text fontMedium>Billing email</Text>
  <Text xs>Invoices are sent to this address.</Text>
</Col>
```

**Do:** give a Text a status appearance only when it reports a status, and say the status in words: `<Text danger>Payment failed</Text>`.

**Don't:** color a sentence `success` or `accent` for emphasis, because readers look for a meaning the color does not have. Use `fontSemibold` on the words that matter.

**Do:** write in sentence case and keep one idea per paragraph, with `textPretty` to keep a single word off the last line.

**Don't:** set a whole paragraph in `uppercase` or `fontBold`, because capitals slow reading and, when everything is bold, nothing stands out. See [Writing UI text](/docs/foundations/writing-ui-text).

## Text keyboard and screen reader support

Text renders a `<p>`, or the element `as` names (`span` inside a Button or a Label). It is not focusable and handles no keys, and a screen reader reads it in document order as plain text.

VaneUI keeps text for screen readers only with `srOnly` (see [Hidden text for screen readers](#hidden-text-for-screen-readers)), and a `skeleton` placeholder Text is hidden from them (`aria-busy` and `inert`).

What you add:

- For a message that changes in place, such as a result count or "Saved", keep a `<Text role="status">` on the page and change its text. A screen reader announces the new text without moving focus; a status element added with its text already in it is often not announced.
- Do not give Text an `onClick`: a `<p>` takes no focus, so a keyboard cannot reach it. Use a [Button](/docs/basic-components/button) for an action and a [Link](/docs/typography-components/link) to go somewhere.

The [Accessibility](/docs/foundations/accessibility) page lists what every screen needs.

## Frequently asked questions

### Why does React warn about a `<p>` inside a `<p>`?

Text renders a `<p>`, and a paragraph cannot hold another paragraph or a block element such as a `<div>`, so a Text inside a Text, or a Col inside a Text, is invalid HTML. The browser closes the outer paragraph early, and React reports a hydration error on a server-rendered page. Give the inner Text `as="span"`, as you would for a Text inside a Button or a Label.

### Why doesn't `truncate` cut off my text?

Text is `wFit` by default, so its box grows with the text. From `@vaneui/ui` 1.9.0, `truncate` also caps the Text at the width of its parent, as in [Truncate and line clamp](#truncate-and-line-clamp), so no `wFull` is needed; with `wScreen` the cap does not apply. Before 1.9.0, add `wFull`. Inside a Row, the flex item that holds the Text, such as a Col, also needs `minW0`, because a flex item does not shrink below its content otherwise. A Stack wraps its children by default (`flexWrap`), and a wrapping column sizes each child to its content instead of to the Stack's width, so a Text inside it, or inside a Col in it, never gets narrower than its text. Use a Col in place of the Stack, or add `flexNowrap` to the Stack.

### Should I give Text an `href` or use Link?

Use [Link](/docs/typography-components/link). Text with `href` renders an `<a>` that keeps the look of body text, with no link color and no underline, so readers cannot tell that it is a link. Link adds both, a keyboard focus outline, the new-tab handling of `external` and the size of the text around it. For a whole clickable block, use a Card or a Col with `href`.
