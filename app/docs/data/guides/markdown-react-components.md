`@vaneui/md` renders Markdown as React components. Headings, paragraphs, lists and code blocks become VaneUI components, so a blog post or a model's answer takes the same theme as your app.

The [Markdown Rendering](/docs/getting-started/markdown) page covers installation and the main props. Read this guide to build a blog page, put components inside Markdown, restyle elements or show text you did not write. To try Markdown in the browser, use the [Markdown editor](/tools/markdown-editor).

## How a Markdown string becomes VaneUI components

`<Md>` runs three steps on every render. Markdoc, a Markdown parser, turns the string into a tree of nodes such as headings and lists. A transform applies the configuration: variables such as the frontmatter, tags, partials and your `transform` hook. Then each node renders through a renderer component that wraps one VaneUI component:

| Markdown | Renderer | VaneUI component |
|----------|----------|------------------|
| `#` to `######` headings | `MdHeading` | `Title`, sized `xl`, `lg`, `md`, `sm`, `xs`, `xs` by level |
| Paragraph | `MdParagraph` | `Text` |
| List and list item | `MdList`, `MdItem` | `List` (`listDecimal` when ordered), `ListItem` |
| `> quote` | `MdBlockquote` | `Card` |
| Code block | `MdFence` | `Card` around a `<pre>` |
| Inline code | `MdCode` | `Code` |
| Link, image | `MdLink`, `MdImage` | `Link`, `Img` |
| Table | `MdTable` | `Table` in a horizontally scrolling `Col` |
| `---` | `MdHr` | `Divider` |

Markdoc reads `{% ... %}` as tags and variables but has no JSX and no imports, so a document is data: it cannot run code or reach a component you did not register. Colors and sizes come from the nearest `ThemeProvider`, like any other VaneUI component.

## Server Components or the client entry

A Server Component is a React component that runs only on the server, the default in the Next.js `app` folder. A Client Component starts with `'use client'` and also runs in the browser. The package has an import for each. Pick by where the Markdown comes from:

| Situation | Import |
|-----------|--------|
| Markdown read on the server: files, a CMS, a database | `Md` from `@vaneui/md` in a Server Component |
| Text that grows while it shows, such as a model's answer | `MdStream` from `@vaneui/md/client` |
| Custom renderers that read React context, or one theme provider above several documents | `Md` from `@vaneui/md/client` |

In a Server Component, `Md` from `@vaneui/md` parses the Markdown on the server, so the parser adds nothing to the page's download. `@vaneui/md/client` is for Client Components. A Server Component cannot pass it functions such as `highlight`, `transform` or `parseFrontmatter`, so render it from a Client Component:

```tsx
'use client';

import { MdStream } from '@vaneui/md/client';
import { prismHighlighter } from '@vaneui/md/prism';

// Created once: a new function on every render would re-highlight every block
const highlight = prismHighlighter();

export function Answer({ text }: { text: string }) {
  return <MdStream content={text} highlight={highlight} />;
}
```

As the text grows, `MdStream` renders again only the blocks that changed. The client `Md` also reads a `RendererThemeContext.Provider` from `@vaneui/md/client`, which the main `Md` ignores.

## Frontmatter for page metadata

Frontmatter is the block of settings, such as `title`, between two `---` lines at the top of a Markdown file. A blog page uses it for the page's title and description, and inside the text as `$markdoc.frontmatter`. Parse it in one function, and pass the result to `<Md>` as the `frontmatter` prop:

```tsx
// app/blog/[slug]/page.tsx: a Server Component
import { readdirSync, readFileSync } from 'node:fs';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Md } from '@vaneui/md';
import { parseYamlFrontmatter } from '@vaneui/md/yaml';
import { defaultRegistry } from '@vaneui/md/registry';

type Props = { params: Promise<{ slug: string }> };

// Build one page for each file in content/blog
export function generateStaticParams() {
  return readdirSync('content/blog').map((file) => ({ slug: file.replace(/\.md$/, '') }));
}

function readPost(slug: string) {
  try {
    return readFileSync(`content/blog/${slug}.md`, 'utf8');
  } catch {
    notFound();
  }
}

async function loadPost(slug: string) {
  // The slug becomes a file path: allow plain names only
  if (!/^[a-z0-9-]+$/.test(slug)) notFound();
  const source = readPost(slug);
  const raw = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)?.[1] ?? '';
  return { source, data: parseYamlFrontmatter(raw) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { data } = await loadPost((await params).slug);
  return { title: String(data.title ?? 'Blog'), description: String(data.summary ?? '') };
}

export default async function Post({ params }: Props) {
  const { source, data } = await loadPost((await params).slug);
  return (
    <Md
      content={source}
      frontmatter={data}
      parseFrontmatter={parseYamlFrontmatter}
      components={defaultRegistry}
    />
  );
}
```

Add at least one file to `content/blog` before you build. If your project has Next.js Cache Components turned on (`cacheComponents: true`), you can also cache each post: add `'use cache';` as the first line of `loadPost`.

`parseYamlFrontmatter` needs the `yaml` package. Keep `parseFrontmatter` on `<Md>`, because `vaneui` fences use the same parser. If the YAML is broken, `<Md>` shows an error card above the text. Your own call in `loadPost` throws instead, so catch the error there if authors can break the file. The text between the `---` lines is also available as `$markdoc.frontmatterRaw`.

## Components inside Markdown with vaneui fences

A `vaneui` fence is a code block with the language `vaneui`. You write components in it as YAML, and they render where the block is. Each line starts with the component name and its on/off props, such as `Card success`. What follows the colon decides the rest:

| Value | Becomes |
|-------|---------|
| empty | a component with no children |
| a string | its children |
| a list | child components, read the same way |
| a map | props such as `href`, `src` or `text`, plus `children` when it needs both |

A release note with a feature grid and a link button:

````md
---
title: Release 2.4
summary: Faster exports and a new billing page.
---

# {% $markdoc.frontmatter.title %}

{% $markdoc.frontmatter.summary %}

```vaneui
Grid3:
  - Card:
      - Title sm: Exports
      - Text: CSV exports finish in a third of the time.
  - Card:
      - Title sm: Billing
      - Text: Invoices download as PDF.
  - Card success:
      - Title sm: Uptime
      - Text: 99.98% over the last 90 days.
```

```vaneui
Button filled:
  href: /changelog
  text: Read the full changelog
```
````

A component name starts with an uppercase letter. Lowercase keys stay plain data. The `components` prop, called the registry, lists which names are allowed. `defaultRegistry` holds the display components. It leaves out those that need your code to respond to events, such as Modal, Menu and Input. A mistake affects only its own block:

| Condition | Result |
|-----------|--------|
| No `parseFrontmatter` on `<Md>` | the fence renders as a code block showing the YAML |
| Malformed YAML | an error card above the code block |
| A name not in the registry | that node renders nothing; the rest of the page renders |

Add your own components by spreading the registry:

```tsx
import type { ReactNode } from 'react';
import { Card, Text, Title } from '@vaneui/ui';
import { defaultRegistry } from '@vaneui/md/registry';

function PlanCard({ name, price, children }: { name?: string; price?: string; children?: ReactNode }) {
  return (
    <Card>
      <Title sm>{name}</Title>
      <Text xl fontBold>{price}</Text>
      {children}
    </Card>
  );
}

export const registry = { ...defaultRegistry, PlanCard };
```

## Restyle Markdown elements with rendererTheme

`rendererTheme` has one entry for each Markdown element, and each entry takes VaneUI on/off props. Quotes and code blocks both render a [Card](/docs/layout-components/card), yet `mdBlockquote` and `mdFence` style them separately.

Your props replace only the defaults of the same kind. A quote defaults to `{ secondary: true, borderStart: true }`: a gray card with a bar at the start edge (the right side in right-to-left text).

| Your entry | Result |
|-----------|--------|
| `{ primary: true }` | `primary`, `borderStart`: the appearance is replaced, the start bar stays |
| `{ border: true }` | `secondary`, `border`: the border is replaced, the appearance stays |
| `{ primary: true, border: true }` | both categories replaced |

A heading's size always comes from its level. `mdHeading` can change weight, font or color, but not size. To reuse one theme in many documents, Server Components included, make your own `Md` component:

```tsx
import { createMd } from '@vaneui/md';

export const DocMd = createMd().use({
  rendererTheme: {
    mdBlockquote: { info: true },
    mdFence: { tertiary: true },
    mdHeading: { fontMono: true },
  },
});
```

A change for every `Card` in the app, inside Markdown and outside it, belongs in `themeDefaults` on [ThemeProvider](/docs/customization/using-theme-provider) instead.

## Sanitize untrusted Markdown

Untrusted Markdown is text from users or a model. Sanitizing removes the parts of it that could harm your page. Some things are always removed from fence props: event handlers, `dangerouslySetInnerHTML`, `javascript:` URLs and a `tag` such as `script` or `iframe`. Every other prop passes, including `className`, `style` and `id`. That is fine for documents your team writes.

For untrusted text, add two settings:

- `untrustedPreset` allows only listed props in fences: on/off props, `children`, `text`, `aria-*` and attributes such as `href`, `src` and `alt`. Links must be `http:`, `https:`, `mailto:`, `tel:` or relative.
- `tagSyntax={false}` shows every `{% ... %}` as plain text, so the content cannot use variables, tags or partials (reusable snippets).

The preset still allows layout props such as `fixed` and `absolute`, which can cover your page. It also removes the props of your own components, such as `name` and `price` on `PlanCard`. Fix both with a preset built on `strictSanitizePolicy`:

```tsx
import { createMd, strictSanitizePolicy, type MdPreset } from '@vaneui/md';

const userContent: MdPreset = {
  sanitize: {
    ...strictSanitizePolicy,
    blockedProps: ['fixed', 'absolute', 'sticky'],
    allowedProps: ['name', 'price'],
  },
  tagSyntax: false,
};

export const UserMd = createMd().use(userContent);
```

A `sanitize` prop on `<Md>` replaces the preset's policy instead of merging with it, so start from the policy you mean to keep. To narrow the components as well, pass a smaller registry or list the allowed names in `allowComponents`.

For syntax highlighting, shared snippets and file includes, see [Markdown Rendering](/docs/getting-started/markdown).
