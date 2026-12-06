---
componentKey: mark
importPath: 'import { Mark } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/mark/Mark.tsx
since: 0.9.0
---

Mark picks out a search match or a changed value in running text. It renders the native `<mark>` element with no padding and `sharp` corners, so the tint sits flush around the glyphs. In the default `outline` variant, the text keeps the body text color whatever the appearance. For literal values and identifiers, use [Code](/docs/basic-components/code); for a short standalone status label, use a [Badge](/docs/basic-components/badge).

## Basic usage

Highlight text with the `Mark` component. Defaults to `warning` (yellow) appearance for a natural highlighter effect.

```tsx demo
<Row flexWrap>
  <Mark>Highlighted text</Mark>
  <Mark>Important</Mark>
  <Mark>Key term</Mark>
</Row>
```

## Appearances

Different color appearances for highlights. `warning` is the default.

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

## Highlight matches context

Mark defaults to `inheritSize: true` so a highlight always renders at the same size as the surrounding text (body copy, subheading, section heading, or page title) without passing any size prop.

```tsx demo
<Col>
  <Text>Body text with a <Mark>highlighted phrase</Mark> inline.</Text>
  <Title>Subheading with <Mark>highlighted text</Mark> inside.</Title>
  <SectionTitle>Section heading with <Mark>a highlight</Mark>.</SectionTitle>
  <PageTitle>Page title <Mark>highlight</Mark></PageTitle>
</Col>
```

## Opting out with noInheritSize

Pass `noInheritSize` together with a size prop to render Mark at a fixed size regardless of the parent.

```tsx demo
<Title>
  Subheading with a <Mark sm noInheritSize>fixed-small highlight</Mark> inside.
</Title>
```

## In text context

Mark elements blend naturally within body text for inline highlights.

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

Use Mark to highlight search matches within text content.

```tsx demo
<Col>
  <Text sm secondary>Search results for &quot;React&quot;:</Text>
  <Text>VaneUI is a <Mark>React</Mark> component library built with TypeScript.</Text>
  <Text>All components are <Mark>React</Mark> 19 compatible with server component support.</Text>
  <Text>Use <Mark>React</Mark> hooks like useState with VaneUI form components.</Text>
</Col>
```
