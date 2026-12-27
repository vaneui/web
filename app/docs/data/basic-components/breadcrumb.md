---
componentKey: breadcrumb
propsTables: Breadcrumb=breadcrumb.main, BreadcrumbItem=breadcrumb.item
importPath: 'import { Breadcrumb, BreadcrumbItem } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/breadcrumb/Breadcrumb.tsx
since: 1.8.0
---

Breadcrumb shows where the current page sits in the site's hierarchy, as a trail of links from the top level down to the page itself. It renders a `<nav>` landmark labelled "Breadcrumb" around an ordered list, one `<li>` per BreadcrumbItem, with a chevron between items that assistive technology skips. Breadcrumb needs `@vaneui/ui` 1.8.0 or later.

## Basic usage

Each BreadcrumbItem with `href` renders a link. An item without `href` renders text. The last item is the current page: it gets `aria-current="page"` and the stronger text color.

```tsx demo
<Breadcrumb>
  <BreadcrumbItem href="#basic-usage">Home</BreadcrumbItem>
  <BreadcrumbItem href="#basic-usage">Docs</BreadcrumbItem>
  <BreadcrumbItem href="#basic-usage">Components</BreadcrumbItem>
  <BreadcrumbItem>Breadcrumb</BreadcrumbItem>
</Breadcrumb>
```

`sm`, `secondary` and `outline` are defaults, so a bare Breadcrumb has 14px text in the secondary text color, one step below body text.

## Breadcrumb, NavLink or a back link: showing where a page sits

Breadcrumb is for a page two or more levels deep in a hierarchy, such as the settings of one project or a product in a category, where the reader may want to go up a level. Other cases take another component:

- **The main navigation of a site or a section:** [NavLink](/docs/basic-components/navlink) in a sidebar or a tab bar.
- **The steps of a flow**, such as a checkout: a step is not a level of the site, so show "Step 2 of 3" in a [Text](/docs/typography-components/text) or a [Progress](/docs/basic-components/progress) with `max`.
- **One way back to the page the reader came from:** a [Link](/docs/typography-components/link) that names it, such as "Back to invoices".

## Sizes

The size prop on Breadcrumb sets the text, the separator and the gap between items for the whole trail. The text runs 12, 14, 16, 18 and 20px from `xs` to `xl`, and the default `sm` is 14px, the text size of a default Button. Before `@vaneui/ui` 1.8.3 the text stayed at 16px at every size. From `@vaneui/ui` 1.16.0, a linked item also tints its background under the pointer and when pressed.

```tsx demo
<Col>
  <Breadcrumb xs>
    <BreadcrumbItem href="#sizes">Home</BreadcrumbItem>
    <BreadcrumbItem>xs</BreadcrumbItem>
  </Breadcrumb>
  <Breadcrumb>
    <BreadcrumbItem href="#sizes">Home</BreadcrumbItem>
    <BreadcrumbItem>sm</BreadcrumbItem>
  </Breadcrumb>
  <Breadcrumb md>
    <BreadcrumbItem href="#sizes">Home</BreadcrumbItem>
    <BreadcrumbItem>md</BreadcrumbItem>
  </Breadcrumb>
  <Breadcrumb lg>
    <BreadcrumbItem href="#sizes">Home</BreadcrumbItem>
    <BreadcrumbItem>lg</BreadcrumbItem>
  </Breadcrumb>
  <Breadcrumb xl>
    <BreadcrumbItem href="#sizes">Home</BreadcrumbItem>
    <BreadcrumbItem>xl</BreadcrumbItem>
  </Breadcrumb>
</Col>
```

## Appearances

An appearance on Breadcrumb colors the links. The current page keeps the strong text color and the separators the tertiary one in every appearance. The default `secondary` keeps the trail quieter than the page title under it. With `primary`, the links take the strong text color too, so they look like the current page until the pointer is over one.

```tsx demo
<Col>
  <Breadcrumb primary>
    <BreadcrumbItem href="#appearances">Home</BreadcrumbItem>
    <BreadcrumbItem>Primary</BreadcrumbItem>
  </Breadcrumb>
  <Breadcrumb accent>
    <BreadcrumbItem href="#appearances">Home</BreadcrumbItem>
    <BreadcrumbItem>Accent</BreadcrumbItem>
  </Breadcrumb>
  <Breadcrumb info>
    <BreadcrumbItem href="#appearances">Home</BreadcrumbItem>
    <BreadcrumbItem>Info</BreadcrumbItem>
  </Breadcrumb>
</Col>
```

## Marking the current page

When the current page is not the last item, for example in a trail that ends with a tab or a filter, set `current` on that item. An item with `current={false}` opts out, so a trail can mark no item at all.

```tsx demo
<Col>
  <Breadcrumb>
    <BreadcrumbItem href="#marking-the-current-page">Settings</BreadcrumbItem>
    <BreadcrumbItem href="#marking-the-current-page" current>Billing</BreadcrumbItem>
    <BreadcrumbItem href="#marking-the-current-page">Invoices</BreadcrumbItem>
  </Breadcrumb>
  <Breadcrumb>
    <BreadcrumbItem href="#marking-the-current-page">Settings</BreadcrumbItem>
    <BreadcrumbItem href="#marking-the-current-page" current={false}>Billing</BreadcrumbItem>
  </Breadcrumb>
</Col>
```

## Separators

`separator` replaces the chevron with any node: a character, an icon or an element of your own. The separator is drawn before every item but the first, in the tertiary text color, and is hidden from assistive technology.

```tsx demo
<Col>
  <Breadcrumb separator="/">
    <BreadcrumbItem href="#separators">Home</BreadcrumbItem>
    <BreadcrumbItem href="#separators">Projects</BreadcrumbItem>
    <BreadcrumbItem>vaneui</BreadcrumbItem>
  </Breadcrumb>
  <Breadcrumb separator="·">
    <BreadcrumbItem href="#separators">Home</BreadcrumbItem>
    <BreadcrumbItem href="#separators">Blog</BreadcrumbItem>
    <BreadcrumbItem>Release notes</BreadcrumbItem>
  </Breadcrumb>
</Col>
```

## Long trails on narrow screens

The list wraps between items first, and the separator stays with the item that follows it. An item too long for the line, such as a long page title, wraps onto more lines, so the trail stays inside a phone screen. The separator before it stays on its first line (from `@vaneui/ui` 1.13.0; before, it sat between the item's lines). `whitespaceNowrap` on an item keeps it on one line. Before `@vaneui/ui` 1.8.4 every item kept to one line, and a long one ran past the edge of the screen.

```tsx demo
<Card className="max-w-xs">
  <Breadcrumb>
    <BreadcrumbItem href="#long-trails-on-narrow-screens">Home</BreadcrumbItem>
    <BreadcrumbItem href="#long-trails-on-narrow-screens">Documentation</BreadcrumbItem>
    <BreadcrumbItem href="#long-trails-on-narrow-screens">Form components</BreadcrumbItem>
    <BreadcrumbItem>Configuring field sections for prefixes and units</BreadcrumbItem>
  </Breadcrumb>
</Card>
```

## A page header with a breadcrumb

Put the Breadcrumb above the page title, so the trail reads first and the title names the last item.

```tsx demo
<Col>
  <Breadcrumb>
    <BreadcrumbItem href="#a-page-header-with-a-breadcrumb">Projects</BreadcrumbItem>
    <BreadcrumbItem href="#a-page-header-with-a-breadcrumb">Website</BreadcrumbItem>
    <BreadcrumbItem>Settings</BreadcrumbItem>
  </Breadcrumb>
  <PageTitle>Settings</PageTitle>
</Col>
```

## Next.js Link integration

Pass the router's link component through `as`, like on [Button](/docs/basic-components/button) and [NavLink](/docs/basic-components/navlink). The item keeps its styles and `aria-current`, and the router handles the click:

```tsx
import Link from "next/link";

<Breadcrumb>
  <BreadcrumbItem as={Link} href="/">Home</BreadcrumbItem>
  <BreadcrumbItem as={Link} href="/docs">Docs</BreadcrumbItem>
  <BreadcrumbItem>Button</BreadcrumbItem>
</Breadcrumb>
```

## Other props

Besides the boolean props and `href`:

| Prop | Default | Description |
|------|---------|-------------|
| `separator` | chevron | On `Breadcrumb`: any node drawn between items |
| `current` | last item | On `BreadcrumbItem`: marks the page the user is on with `aria-current="page"`. `false` opts an item out |

## Breadcrumb do and don't

**Do:** name each item with the title of the page it opens, in sentence case, and end with the current page as plain text.

```tsx demo
<Breadcrumb>
  <BreadcrumbItem href="#breadcrumb-do-and-don-t">Settings</BreadcrumbItem>
  <BreadcrumbItem href="#breadcrumb-do-and-don-t">Billing</BreadcrumbItem>
  <BreadcrumbItem>Invoices</BreadcrumbItem>
</Breadcrumb>
```

**Don't:** put verbs or Title Case in the items, or link the current page, because the trail then reads like a row of buttons and its last link goes nowhere.

```tsx
<Breadcrumb>
  <BreadcrumbItem href="/settings">Go To Settings</BreadcrumbItem>
  <BreadcrumbItem href="/settings/billing">Billing</BreadcrumbItem>
  <BreadcrumbItem href="/settings/billing/invoices">Invoices</BreadcrumbItem>
</Breadcrumb>
```

**Do:** build the trail from where the page sits in the site, so it is the same however the reader arrived.

**Don't:** build it from the pages the reader visited, because the browser's Back button already does that and the trail would change from visit to visit.

## Breadcrumb keyboard and screen reader support

Breadcrumb renders a `<nav>` landmark with `aria-label="Breadcrumb"` around an `<ol>`, with one `<li>` per item. It handles no keys of its own:

- **Links:** an item with `href` is a native `<a>` (or the component you pass in `as`), so Tab reaches it, Enter follows it, and it shows a focus ring from the keyboard.
- **Text items:** an item without `href`, such as the current page, is a `<span>` and takes no focus.
- **Current page:** the last item, or the one with `current`, gets `aria-current="page"`, which a screen reader reads with the item.
- **Separators:** the chevron, or your `separator`, is `aria-hidden`, so a "/" is never read out.

What you add: an `aria-label` in your product's language, and a label of its own on each `<nav>` when a page has two (see [How do I translate the "Breadcrumb" label?](#how-do-i-translate-the-breadcrumb-label)). See [Accessibility](/docs/foundations/accessibility).

## Customizing

Breadcrumb has four theme nodes: `breadcrumb.main` (the `<nav>`), `breadcrumb.list` (the `<ol>`), `breadcrumb.item` (each link or text) and `breadcrumb.separator`.

```tsx demo
<ThemeProvider themeDefaults={{
  breadcrumb: { main: { md: true }, item: { fontMedium: true } },
}}>
  <Breadcrumb>
    <BreadcrumbItem href="#customizing">Home</BreadcrumbItem>
    <BreadcrumbItem>Customized</BreadcrumbItem>
  </Breadcrumb>
</ThemeProvider>
```

## Frequently asked questions

### Should the last item be a link?

No. The last item is the page you are on, so a link to it goes nowhere. Leave out its `href`, and it renders as text with `aria-current="page"`. Give it an `href` only when the item stands for a parent view, such as a list the current page was opened from.

### How do I translate the "Breadcrumb" label?

Pass `aria-label` on Breadcrumb, for example `aria-label="Fil d'Ariane"`. It replaces the default label of the `<nav>` landmark, which screen reader users hear when they move between landmarks.

### Can a page have more than one Breadcrumb?

It can, but each `<nav>` landmark then needs a label of its own, such as "Breadcrumb" and "Related sections", so screen reader users can tell them apart. Most pages need one trail, at the top of the main content.
