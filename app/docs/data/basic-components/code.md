---
componentKey: code
importPath: 'import { Code } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/code/Code.tsx
since: 0.9.0
---

Code sets apart the parts of a sentence that a reader would type or copy, such as a package name, a hook or a prop value. It renders a native `<code>` that wraps with the sentence around it, so it suits short snippets rather than multi-line listings. For keys the reader presses, use [Kbd](/docs/basic-components/kbd), and for a phrase that only needs emphasis, a [Mark](/docs/basic-components/mark) highlight.

## Basic usage

Inline code snippets with default styling. `Code` aligns to the surrounding text's baseline, so it lines up with the text it's inlined in. Pass `href` to render `Code` as `<a>` instead of `<code>`. A focus-visible outline auto-enables when `href` is set.

```tsx demo
<Col>
  <Text>Run <Code>npm install</Code> to install packages.</Text>
  <Text>Declare a constant with <Code>{"const x = 'value'"}</Code>.</Text>
</Col>
```

## Sizes

Code elements in different sizes: `xs`, `sm`, `md`, `lg`, `xl`.

```tsx demo
<Col>
  <Text>Size xs: <Code xs>{"console.log('Hello')"}</Code></Text>
  <Text>Size sm: <Code sm>{"console.log('Hello')"}</Code></Text>
  <Text>Size md: <Code md>{"console.log('Hello')"}</Code></Text>
  <Text>Size lg: <Code lg>{"console.log('Hello')"}</Code></Text>
  <Text>Size xl: <Code xl>{"console.log('Hello')"}</Code></Text>
</Col>
```

## Appearances

Different appearance colors for inline code.

```tsx demo
<Row flexWrap>
  <Code primary>primary code</Code>
  <Code accent>accent code</Code>
  <Code secondary>secondary code</Code>
  <Code tertiary>tertiary code</Code>
  <Code success>success code</Code>
  <Code danger>danger code</Code>
  <Code warning>warning code</Code>
  <Code info>info code</Code>
  <Code inheritAppearance>inheritAppearance code</Code>
</Row>
```

## Variants

Code defaults to `outline` variant. Use `filled` for stronger visual emphasis.

```tsx demo
<Col>
  <Text>Default outline: <Code>npm install</Code> then <Code>npm run build</Code></Text>
  <Text>Filled: <Code filled>git commit</Code> then <Code filled>git push</Code></Text>
  <Text>Colored filled: <Code success filled>200 OK</Code> <Code danger filled>500 Error</Code> <Code warning filled>deprecated</Code></Text>
</Col>
```

## Shapes

Code supports `squircle` (default), `rounded`, `pill`, and `sharp` border-radius styles.

```tsx demo
<Row flexWrap>
  <Code rounded>rounded</Code>
  <Code pill>pill</Code>
  <Code sharp>sharp</Code>
</Row>
```

## Code in context

Code elements used within text content.

```tsx demo
<Col>
  <Text>
    To create a new React component, use <Code>{"function Component() {}"}</Code> or
    the arrow function syntax <Code>{"const Component = () => {}"}</Code>.
  </Text>
  <p>
    Install the package with <Code primary>npm i @vaneui/ui</Code> and then
    import it using <Code>{'import { Button } from "@vaneui/ui"'}</Code>.
  </p>
  <Text>
    The <Code info>useState</Code> hook returns an array with two elements:
    the current state value and a setter function like <Code info>[state, setState]</Code>.
  </Text>
</Col>
```

## In heading context

Code uses an em-based geometry pipeline: at the default `md` size it renders at ~87.5% of the surrounding text's font-size, with padding and border-radius scaling proportionally. The same `<Code>` looks right inside body copy, a subheading, a section heading, or a page title.

```tsx demo
<Col>
  <Text>Body text with <Code>npm install</Code> inline.</Text>
  <Title>Subheading: run <Code>npm run build</Code> first.</Title>
  <SectionTitle>Section: <Code>useState</Code> hook</SectionTitle>
  <PageTitle><Code>@vaneui/ui</Code></PageTitle>
</Col>
```

## As Link

Add `href` to render the `Code` element as an `<a>` tag. A keyboard focus-visible outline auto-renders so the link is reachable via Tab; opt out with `noFocusVisible`.

```tsx demo
<Col>
  <Text>Install <Code href="https://npmjs.com/package/@vaneui/ui" target="_blank" rel="noopener noreferrer">@vaneui/ui</Code> from npm.</Text>
  <Text>The <Code href="https://react.dev/reference/react/useState" target="_blank" rel="noopener noreferrer" info>useState</Code> hook returns a value and a setter.</Text>
  <Text>See the <Code href="/docs/getting-started/installation" filled success>install guide</Code> for setup steps.</Text>
</Col>
```

## Next.js Link integration

Use the `tag` prop to render `Code` as a Next.js `Link` for client-side navigation.

```tsx
import Link from 'next/link';
import { Code, Text } from '@vaneui/ui';

<Text>
  Read the <Code href="/docs/getting-started" tag={Link}>getting started guide</Code> for setup steps.
</Text>
```

## Frequently asked questions

### How do I show a multi-line code block?

Code is for inline snippets: it renders an inline `<code>`. For a listing of several lines, render a `<pre>` through your own syntax highlighter, or a `Text` with `tag="pre"` and `fontMono` for plain output such as a log. With [@vaneui/md](/docs/getting-started/markdown), a fenced code block in Markdown renders as a code block on its own.

### Why does inline code overflow its container on a phone?

Code wraps with its sentence: it breaks at its spaces, a token longer than the line (a key, a hash) breaks anywhere, and every line keeps the chip's padding and corners. Pass `whitespaceNowrap` to keep a short command on one line. Before `@vaneui/ui` 1.13.0 Code defaulted to `whitespaceNowrap`, so a long snippet ran past a narrow column. In a table cell a token keeps its whole width, so a column of prop names or keys is as wide as its longest one (from `@vaneui/ui` 1.13.1). Code takes the same `whitespace` and `wordBreak` props as the other inline components. To keep it on one line in a `Row` instead, pass `truncate minW0`: the Code shrinks with the row and ends in an ellipsis (from `@vaneui/ui` 1.12.1).

### Why is inline code gray when I set no appearance?

Code defaults to the `secondary` appearance, a neutral tint. Pass another appearance, such as `info` or `success`, on a snippet that should stand out, as in [Appearances](#appearances). To change the default for an app, set `themeDefaults={{ code: { info: true } }}` on a `ThemeProvider`; Code has a flat theme node.
