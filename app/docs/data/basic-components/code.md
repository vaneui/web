---
componentKey: code
importPath: 'import { Code } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/code/Code.tsx
since: 1.0.0
---

Code sets apart the parts of a sentence that a reader would type or copy, such as a package name, a hook or a prop value. It renders a native `<code>` that wraps with the sentence around it, so it suits short snippets rather than multi-line listings.

## Basic usage

Inline code snippets with default styling. `Code` aligns to the surrounding text's baseline, so it lines up with the text it's inlined in. Pass `href` to render `Code` as `<a>` instead of `<code>`. A focus-visible outline auto-enables when `href` is set.

```tsx demo
<Col>
  <Text>Run <Code>npm install</Code> to install packages.</Text>
  <Text>Declare a constant with <Code>{"const x = 'value'"}</Code>.</Text>
</Col>
```

## Code, Kbd or Mark: choosing the right inline element

Use Code for text the reader types, copies or looks for in source: a command, a prop name, a file path, a literal value. Choose another component when:

- The reader presses keys: use a [Kbd](/docs/basic-components/kbd) for each key.
- A phrase stands out because it matched a search or changed: use [Mark](/docs/basic-components/mark).
- The listing runs over several lines: render a code block, as [How do I show a multi-line code block?](#how-do-i-show-a-multi-line-code-block) explains.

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

Use the `as` prop to render `Code` as a Next.js `Link` for client-side navigation.

```tsx
import Link from 'next/link';
import { Code, Text } from '@vaneui/ui';

<Text>
  Read the <Code href="/docs/getting-started/installation" as={Link}>getting started guide</Code> for setup steps.
</Text>
```

## Code do and don't

**Do:** say in the sentence what the code is: "Set the `size` prop to `lg`", "Run the command `npm install`".

**Don't:** let the monospace font carry the meaning, as in "Set `lg`." A screen reader reads Code as plain words, so the sentence has to make sense when heard.

**Do:** write the exact text the reader types, with its case and punctuation: `npm install @vaneui/ui`.

**Don't:** add a prompt sign or an ellipsis the reader has to delete after pasting, such as `$ npm install ...`.

**Do:** keep inline Code to a name, a value or a one-line command. It wraps with the sentence, and each line keeps its padding and corners.

**Don't:** paste a listing of several lines into Code. Its line breaks collapse into spaces, so the listing runs together into one paragraph.

## Code keyboard and screen reader support

Code renders the native `<code>` element, which takes no focus and handles no keys. A screen reader reads its text as part of the sentence, usually without saying it is code and, at its default settings, without some of the punctuation.

With `href`, Code renders an `<a>`: Tab reaches it, Enter follows it, and a focus ring shows on keyboard focus (`noFocusVisible` removes it). A linked Code does not add the hidden "(opens in new window)" note that [Link](/docs/typography-components/link) adds for `target="_blank"`, so say it in the sentence when the link opens a new tab.

What you add: a sentence that reads well aloud, and link text that names the destination, as for any link (see [Writing UI text](/docs/foundations/writing-ui-text#link-text-names-the-destination)). The checklist for every component is on the [Accessibility](/docs/foundations/accessibility) page.

## Frequently asked questions

### How do I show a multi-line code block?

Code is for inline snippets: it renders an inline `<code>`. For a listing of several lines, render a `<pre>` through your own syntax highlighter, or a `Text` with `as="pre"` and `fontMono` for plain output such as a log. With [@vaneui/md](/docs/getting-started/markdown), a fenced code block in Markdown renders as a code block on its own.

### Why does inline code overflow its container on a phone?

Code wraps with its sentence: it breaks at its spaces, a token longer than the line (a key, a hash) breaks anywhere, and every line keeps the chip's padding and corners. Pass `whitespaceNowrap` to keep a short command on one line. Before `@vaneui/ui` 1.13.0 Code defaulted to `whitespaceNowrap`, so a long snippet ran past a narrow column. In a table cell a token keeps its whole width, so a column of prop names or keys is as wide as its longest one (from `@vaneui/ui` 1.13.1). Code takes the same `whitespace` and `wordBreak` props as the other inline components. To keep it on one line in a `Row` instead, pass `truncate minW0`: the Code shrinks with the row and ends in an ellipsis (from `@vaneui/ui` 1.12.1).

### Why is inline code gray when I set no appearance?

Code defaults to the `secondary` appearance, a neutral tint. Pass another appearance, such as `info` or `success`, on a snippet that should stand out, as in [Appearances](#appearances). To change the default for an app, set `themeDefaults={{ code: { info: true } }}` on a `ThemeProvider`; Code has a flat theme node.
