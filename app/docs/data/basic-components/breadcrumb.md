---
componentKey: breadcrumb
propsTables: Breadcrumb=breadcrumb.main, BreadcrumbItem=breadcrumb.item
importPath: 'import { Breadcrumb, BreadcrumbItem } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/breadcrumb/Breadcrumb.tsx
since: 1.8.0
---

Breadcrumb shows where the current page sits in the site's hierarchy, as a trail of links from the top level down to the page itself. It renders a `<nav>` labelled "Breadcrumb" around an ordered list, with one `<li>` per BreadcrumbItem. A `<nav>` is a landmark: a region that screen reader users can jump to. Screen readers skip the arrows between items.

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

`sm` and `secondary` are defaults, so a bare Breadcrumb has small gray text, one step below body text. A linked item gets a light background under the pointer and when pressed.

## Breadcrumb, NavLink or a back link: showing where a page sits

Breadcrumb is for a page two or more levels deep in a hierarchy, such as the settings of one project or a product in a category, where the reader may want to go up a level. Other cases take another component:

- **The main navigation of a site or a section:** [NavLink](/docs/basic-components/navlink) in a sidebar or a tab bar.
- **The steps of a flow**, such as a checkout: a step is not a level of the site, so show "Step 2 of 3" in a [Text](/docs/typography-components/text) or a [Progress](/docs/basic-components/progress) with `max`.
- **One way back to the page the reader came from:** a [Link](/docs/typography-components/link) that names it, such as "Back to invoices".

## Sizes

A size prop on Breadcrumb sets the text, the separators and the gaps for the whole trail. The default, `sm`, has the text size of a default Button.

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

A long trail wraps onto more lines, and so does a long page name, so the trail fits a phone screen. Each separator stays with the item after it. To keep one item on a single line, add `whitespaceNowrap` to it. Classes such as `max-w-xs` in the example need your own Tailwind build (see [Installation](/docs/getting-started/installation)).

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

Pass the router's link component through `as`, as on [Button](/docs/basic-components/button) and [NavLink](/docs/basic-components/navlink). The item keeps its styles and `aria-current`, and the router handles the click. In a Server Component, follow [Client-side links with `next/link`](/docs/getting-started/nextjs#client-side-links-with-next-link).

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

What you add: an `aria-label` in your product's language, and a label of its own on each `<nav>` when a page has two (see [How do I translate the "Breadcrumb" label?](#how-do-i-translate-the-breadcrumb-label)). The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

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
