---
componentKey: mark
importPath: 'import { Mark } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/mark/Mark.tsx
since: 1.0.0
---

Mark picks out a search match or a changed value in running text. It renders the native `<mark>` element with no padding and `sharp` corners, so the tint sits flush around the glyphs. In the default `outline` variant, the text keeps the body text color whatever the appearance.

## Basic usage

Wrap the words to highlight in `Mark`, inside the sentence they belong to. Mark defaults to the `warning` (amber) appearance, like a highlighter pen.

```tsx demo
<Text>The deadline is now <Mark>15 January</Mark>, moved from 8 January.</Text>
```

## Mark, Code or Badge: choosing the right one

Use Mark for the words that matter to what the reader is doing right now: the matches of a search, the value that changed since the last version, the phrase a comment refers to. Choose another component when:

- The text is a literal value or an identifier: use [Code](/docs/basic-components/code).
- The text is a status on its own, such as "Paid": use a [Badge](/docs/basic-components/badge).
- The words only need emphasis: make them bold or italic, and keep Mark for a highlight with a reason the reader can name.

## Sizes

A Mark takes the size of the text around it, in body copy, a subheading, a section heading or a page title. The size props (`xs` to `xl`) do not change the text: they only set how round the corners of a `rounded` Mark are.

`noInheritSize` stops a Mark from taking the surrounding font size. The text then follows the nearest size unit set around it, and is 16px where none is set, as in a `PageTitle`, a `SectionTitle` or a `Title` outside a Card. Inside `<Text lg>`, which sets the unit, it is still 18px, so the prop does not give one fixed size everywhere. A size prop does not change that.

```tsx demo
<Col>
  <Text>Body text with a <Mark>highlighted phrase</Mark> inline.</Text>
  <Title>Subheading with <Mark>highlighted text</Mark> inside.</Title>
  <SectionTitle>Section heading with <Mark>a highlight</Mark>.</SectionTitle>
  <PageTitle>Page title <Mark>highlight</Mark></PageTitle>
</Col>
```

## Appearances

An appearance prop colors the highlight. `warning` is the default.

```tsx demo
<Row flexWrap>
  <Mark primary>Primary</Mark>
  <Mark accent>Accent</Mark>
  <Mark secondary>Secondary</Mark>
  <Mark tertiary>Tertiary</Mark>
  <Mark success>Success</Mark>
  <Mark danger>Danger</Mark>
  <Mark warning>Warning</Mark>
  <Mark info>Info</Mark>
</Row>
```

## Variants

Mark supports `outline` (default) and `filled` variants.

```tsx demo
<Col>
  <Row flexWrap>
    <Mark>outline (default)</Mark>
    <Mark primary>primary outline</Mark>
    <Mark success>success outline</Mark>
    <Mark danger>danger outline</Mark>
  </Row>
  <Row flexWrap>
    <Mark filled>filled</Mark>
    <Mark primary filled>primary filled</Mark>
    <Mark success filled>success filled</Mark>
    <Mark danger filled>danger filled</Mark>
  </Row>
</Col>
```

## Shapes

```tsx demo
<Text>
  A <Mark>sharp</Mark> default, a <Mark rounded>rounded</Mark> highlight, and a <Mark pill>pill</Mark> one.
</Text>
```

## Mark in body text

A Mark sits inline in a sentence and keeps the text size of the line.

```tsx demo
<Col>
  <Text>VaneUI uses a <Mark>boolean props API</Mark> for styling components.</Text>
  <Text>Always wrap your app in <Mark primary>ThemeProvider</Mark> for theming to work.</Text>
  <Text>Components marked with <Mark danger>danger</Mark> indicate destructive actions.</Text>
</Col>
```

## Sweeping the highlight in on scroll

`scrollHighlight` draws the highlight from the start of the line as the mark scrolls into view, in the mark's own color, and from the right under `dir="rtl"`. It runs as a CSS scroll-driven animation with no script, in Chrome 115, Safari 26 and Firefox 159. In a browser without support, and with reduced motion, the highlight shows in full. `scrollHighlight` needs `@vaneui/ui` 1.8.6 or later.

```tsx demo
<Text>
  Scroll this page and watch the <Mark scrollHighlight>highlight sweep in</Mark> as the phrase enters the viewport.
</Text>
```

## Search highlight pattern

Wrap each search match in a Mark, and name the search term above the results.

```tsx demo
<Col>
  <Text sm secondary>Search results for &quot;React&quot;:</Text>
  <Text>VaneUI is a <Mark>React</Mark> component library built with TypeScript.</Text>
  <Text>All components are <Mark>React</Mark> 19 compatible with server component support.</Text>
  <Text>Use <Mark>React</Mark> hooks like useState with VaneUI form components.</Text>
</Col>
```

## Mark do and don't

**Do:** mark only the words that matched or changed, a few per paragraph.

**Don't:** highlight whole sentences to make them look important. When much of a page is marked, the highlight stops pointing at anything.

**Do:** say in text what the highlight means, as the line above the results in the [search highlight pattern](#search-highlight-pattern) does.

**Don't:** rely on the highlight alone to show what matched or changed. Most screen readers do not announce a `<mark>`, and a reader who cannot see the tint misses it.

**Do:** keep the default `warning` tint for a highlight. It is the convention for a highlight, and the [Color](/docs/foundations/color#pick-an-appearance-for-what-it-means) page exempts it from the rule that status colors mark a status only.

**Don't:** color a passage `danger` or `success` to say it is wrong or right. The color then carries a status with no word to say it.

## Mark keyboard and screen reader support

Mark renders the native `<mark>` element. It takes no focus and handles no keys. Most screen readers read its text with the sentence and, at their default settings, do not say that it is highlighted.

What you add:

- The meaning in words: a result count above search results, or "changed" next to a value in a comparison.
- A `role="status"` line for a count that updates as the reader types, such as `<Text role="status">3 results for "React"</Text>`, so a screen reader announces it.

`scrollHighlight` needs nothing from you: with reduced motion, or in a browser without scroll-driven animations, the highlight shows in full. The checklist for every component is on the [Accessibility](/docs/foundations/accessibility) page.

## Frequently asked questions

### Can a Mark be smaller or larger than the sentence around it?

No. A Mark takes the size of the text around it, so a size prop changes only the corner radius of a `rounded` Mark. To make the highlighted words larger, size the Text or heading that holds them. For a separate, smaller label beside the text, use a Badge instead of a Mark.

### Should search results use the default warning appearance?

Yes, in most interfaces. The amber tint is the usual convention for a match, and the words keep the body text color in the default `outline` variant. Keep one appearance for every match in a result list, and say in text what was searched, such as a line with the result count.

### Does a screen reader announce highlighted text?

Most screen readers read the words as part of the sentence and, at their default settings, do not say that they are highlighted. When the highlight carries meaning, such as a changed value or a match, write that meaning next to it: "changed" beside the value, or a result count above the list.
