---
componentKey: code
importPath: 'import { Code } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/code/Code.tsx
since: 1.0.0
---

Code sets apart the parts of a sentence that a reader would type or copy, such as a package name, a hook or a prop value. It renders a native `<code>` that wraps with the sentence around it, so it suits short snippets rather than multi-line listings.

## Basic usage

Wrap the words in `Code`, inside the sentence. It sits on the same baseline as the text around it.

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

A size prop sets the size of the snippet: `xs`, `sm`, `md` (default), `lg` or `xl`.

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

An appearance prop colors the snippet. `secondary` (gray) is the default.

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

Code is `outline` by default. `filled` paints a solid block behind the snippet.

```tsx demo
<Col>
  <Text>Default outline: <Code>npm install</Code> then <Code>npm run build</Code></Text>
  <Text>Filled: <Code filled>git commit</Code> then <Code filled>git push</Code></Text>
  <Text>Colored filled: <Code success filled>200 OK</Code> <Code danger filled>500 Error</Code> <Code warning filled>deprecated</Code></Text>
</Col>
```

## Shapes

Code supports four shapes: `squircle` (default), `rounded`, `pill` and `sharp`.

```tsx demo
<Row flexWrap>
  <Code>squircle</Code>
  <Code rounded>rounded</Code>
  <Code pill>pill</Code>
  <Code sharp>sharp</Code>
</Row>
```

## Code inside sentences

```tsx demo
<Col>
  <Text>
    To create a new React component, use <Code>{"function Component() {}"}</Code> or
    the arrow function syntax <Code>{"const Component = () => {}"}</Code>.
  </Text>
  <Text>
    Install the package with <Code primary>npm i @vaneui/ui</Code> and then
    import it using <Code>{'import { Button } from "@vaneui/ui"'}</Code>.
  </Text>
  <Text>
    The <Code info>useState</Code> hook returns an array with two elements:
    the current state value and a setter function like <Code info>[state, setState]</Code>.
  </Text>
</Col>
```

## Code inside headings

Code scales with the text around it, so the same `<Code>` fits body text, a heading and a page title. At the default size it is 87.5% of the surrounding text.

```tsx demo
<Col>
  <Text>Body text with <Code>npm install</Code> inline.</Text>
  <Title>Subheading: run <Code>npm run build</Code> first.</Title>
  <SectionTitle>Section: <Code>useState</Code> hook</SectionTitle>
  <PageTitle><Code>@vaneui/ui</Code></PageTitle>
</Col>
```

## Link with href

Add `href` to render `Code` as a link (`<a>`). It shows a focus ring on keyboard focus.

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

In a Server Component, pass the link from a small client file, as [client-side links with next/link](/docs/getting-started/nextjs#client-side-links-with-next-link) shows.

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

What you add: a sentence that reads well aloud, and link text that names the destination, as for any link (see [Writing UI text](/docs/foundations/writing-ui-text#link-text-names-the-destination)). The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### How do I show a multi-line code block?

Code is for inline snippets: it renders an inline `<code>`. For a listing of several lines, render a `<pre>` through your own syntax highlighter, or a `Text` with `as="pre"` and `fontMono` for plain output such as a log. With [@vaneui/md](/docs/getting-started/markdown), a fenced code block in Markdown renders as a code block on its own.

### How do I keep inline code on one line?

Code wraps like the text around it, and a long key breaks to fit. Pass `whitespaceNowrap` to keep a short command on one line. In a `Row`, pass `truncate minW0` to cut a long key with an ellipsis. In a table cell, a name or key is not broken, so the column is as wide as the longest one.

### Why is inline code gray when I set no appearance?

Code defaults to the `secondary` appearance, a neutral tint. Pass another appearance, such as `info` or `success`, on a snippet that should stand out, as in [Appearances](#appearances). To change the default for an app, set `themeDefaults={{ code: { info: true } }}` on a `ThemeProvider`; Code has a flat theme node.
