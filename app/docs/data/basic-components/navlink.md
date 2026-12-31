---
componentKey: navLink
importPath: 'import { NavLink } from "@vaneui/ui"'
since: 1.0.0
---

NavLink is one line in a sidebar or one tab in a tab bar. The link of the current page is highlighted with `active`. For a link inside a sentence use [Link](/docs/typography-components/link), and for an action use [Button](/docs/basic-components/button).

## Basic usage

NavLink renders an `<a>` when you pass `href`. Mark the link of the current page with `active`. A NavLink fills the width of its column, so put several in a `Col` to make a sidebar.

```tsx demo
<Col as="nav" aria-label="Workspace" noGap wFit>
  <NavLink href="#" active>Projects</NavLink>
  <NavLink href="#">Invoices</NavLink>
  <NavLink href="#">Settings</NavLink>
</Col>
```

## NavLink, Link or Menu: choosing the right one

Use NavLink for the entries of a sidebar, a tab bar or a table of contents: each one leads to a page or a section, and `active` marks the one the reader is on. Choose another component when:

- The link sits inside a sentence: use [Link](/docs/typography-components/link), which keeps the underline that marks a link in running text.
- A list of actions opens from one trigger: use [Menu](/docs/overlay-components/menu), whose items the arrow keys move through.
- The tabs switch a view in place and have no address of their own: use [SegmentedControl](/docs/form-components/segmented-control), a group of radios that the arrow keys move between.
- The control runs an action outside a navigation list, such as "Export": use a [Button](/docs/basic-components/button).

## Sizes

NavLink supports five sizes: `xs`, `sm` (default), `md`, `lg`, `xl`. A NavLink is as tall as a [Button](/docs/basic-components/button#sizes) of the same size and has the same text size.

```tsx demo
<Col noGap wFit>
  <NavLink xs href="#"><House /> xs</NavLink>
  <NavLink href="#"><House /> sm</NavLink>
  <NavLink md href="#"><House /> md</NavLink>
  <NavLink lg href="#"><House /> lg</NavLink>
  <NavLink xl href="#"><House /> xl</NavLink>
</Col>
```

## With icon

Put an icon before the text. The icon takes the size of the NavLink. Anything after the text, such as a Badge, sits at the end. A label too long for the line ends in an ellipsis.

```tsx demo
<Col noGap wFit>
  <NavLink href="#"><House /> Home</NavLink>
  <NavLink href="#" active><FileText /> Documents</NavLink>
  <NavLink href="#"><Users /> Team</NavLink>
  <NavLink href="#"><Settings /> Settings</NavLink>
</Col>
```

## Appearances and variants

NavLinks default to `primary outline`. Add `filled` to give the active link a solid background. Active state works with all appearances.

```tsx demo
<Row flexWrap>
  <Col wFit>
    <Text sm fontSemibold secondary>Outline (default)</Text>
    <NavLink href="#" active>Primary</NavLink>
    <NavLink href="#" success active>Success</NavLink>
    <NavLink href="#" danger active>Danger</NavLink>
    <NavLink href="#" secondary active>Secondary</NavLink>
  </Col>
  <Col wFit>
    <Text sm fontSemibold secondary>Filled</Text>
    <NavLink href="#" filled active>Primary</NavLink>
    <NavLink href="#" success filled active>Success</NavLink>
    <NavLink href="#" danger filled active>Danger</NavLink>
    <NavLink href="#" secondary filled active>Secondary</NavLink>
  </Col>
</Row>
```

## Shapes

NavLink is `squircle` by default, and `rounded` draws plain round corners. `sharp` fits a sidebar where the link runs to the panel edge. `pill` suits a horizontal nav. The shape shows on the link's background, so the links below are `active`.

```tsx demo
<Col noGap wFit>
  <NavLink href="#" active>Squircle, the default</NavLink>
  <NavLink rounded href="#" active>Rounded</NavLink>
  <NavLink sharp href="#" active>Sharp</NavLink>
  <NavLink pill href="#" active>Pill</NavLink>
</Col>
```

## States

### Active state

The `active` prop marks the current page, as on "Projects" in the [first example](#basic-usage). An active NavLink gets a `data-active` attribute for styling. With `href` it also gets `aria-current="page"`. Without `href` it does not.

### Disabled state

Use `disabled` to turn a NavLink off. With `href`, it renders an `<a>` without the `href`, with `role="link"` and `aria-disabled="true"`. The keyboard can still reach it, but it cannot be followed.

```tsx demo
<Col noGap wFit>
  <NavLink href="#"><House /> Enabled link</NavLink>
  <NavLink href="#" disabled><Lock /> Disabled link</NavLink>
  <NavLink href="#" active><Settings /> Current page</NavLink>
  <NavLink href="#" disabled><Users /> Restricted</NavLink>
</Col>
```

## As Button (no href)

Without `href`, NavLink renders as a `<button>`, useful for menu items that trigger actions instead of navigating.

```tsx demo
<Col noGap wFit>
  <NavLink onClick={() => alert('Profile')}><User /> Profile</NavLink>
  <NavLink onClick={() => alert('Sign out')}><LogOut /> Sign out</NavLink>
</Col>
```

## Sidebar navigation

This sidebar combines icons, an active item, dividers and badges. The active item is semibold on a tinted background. A `Badge` after the label sits at the end of the row, and icons take the NavLink's size.

```tsx demo
<Card wFit noGap>
  <Text sm fontSemibold secondary>Navigation</Text>
  <Divider />
  <NavLink href="#"><House /> Home</NavLink>
  <NavLink href="#" active><FileText /> Documents</NavLink>
  <NavLink href="#"><Mail /> Messages <Badge xs info tabularNums>3</Badge></NavLink>
  <NavLink href="#"><Bell /> Notifications <Badge xs danger tabularNums>12</Badge></NavLink>
  <NavLink href="#"><Star /> Favorites</NavLink>
  <Divider />
  <NavLink href="#"><Users /> Team</NavLink>
  <NavLink href="#"><Settings /> Settings</NavLink>
</Card>
```

## Horizontal navigation

NavLink is `wFull` so sidebar items fill the column. In a horizontal nav or a tab bar, add `wFit` so each item keeps its own width.

```tsx demo
<Row flexWrap>
  <NavLink href="#" active wFit>Description</NavLink>
  <NavLink href="#" wFit>Reviews</NavLink>
  <NavLink href="#" wFit>Shipping</NavLink>
</Row>
```

## Indicator lines with indicatorStart and indicatorBottom

To mark the current item with a line as well as a tint, add `indicatorStart` or `indicatorBottom`. `indicatorStart` puts a short accent bar inside the active link, at its start edge.

```tsx demo
<Col noGap wFit>
  <NavLink href="#" indicatorStart secondary>Billing</NavLink>
  <NavLink href="#" indicatorStart active>Team</NavLink>
  <NavLink href="#" indicatorStart secondary>Integrations</NavLink>
</Col>
```

For one line down the whole sidebar, make the links `sharp`. Every link then draws a thin line at its edge, and the active one an accent mark.

```tsx demo
<Col noGap wFit>
  <NavLink href="#" indicatorStart ghost sharp secondary>Installation</NavLink>
  <NavLink href="#" indicatorStart ghost sharp active>Core concepts</NavLink>
  <NavLink href="#" indicatorStart ghost sharp secondary>Theming</NavLink>
</Col>
```

For a tab bar, `indicatorBottom` draws an accent bar under the active link. A link with `aria-selected="true"`, such as a `role="tab"` tab, gets it too. Put the tabs in a [Row](/docs/layout-components/row) with `noGap` and `borderB`, so a `sharp` link's bar sits on the row's bottom border. On a narrow screen, `overflowXAuto` on the Row and `noShrink` on the tabs let the row scroll sideways instead of cutting the labels.

```tsx demo
<Row noGap borderB overflowXAuto>
  <NavLink href="#" indicatorBottom ghost sharp active wFit noShrink>Docs</NavLink>
  <NavLink href="#" indicatorBottom ghost sharp secondary wFit noShrink>Playground</NavLink>
  <NavLink href="#" indicatorBottom ghost sharp secondary wFit noShrink>Changelog</NavLink>
</Row>
```

Neither indicator changes the size of the link, so the text does not move when the active item changes. Inside a `dir="rtl"` container, the start line and bar move to the right edge.

`glide` on the [Row](/docs/layout-components/row#sliding-pill-with-glide) or [Col](/docs/layout-components/col#sliding-pill-with-glide) that holds the links draws one pill that slides between them and rests on the active link. Where the browser cannot slide it, each link shows its own tint ([Browser support](/docs/reference/browser-support)).

## Selected options in a listbox

A NavLink with `aria-selected="true"` takes the background it has under the pointer. So the highlighted option in a listbox, such as a search result picked with the arrow keys, stays visible while the pointer is elsewhere. Give the container `role="listbox"` and each NavLink `role="option"`. With `indicatorStart`, the selected option also gets the accent mark.

```tsx demo
<Col noGap role="listbox" aria-label="Search results" wFit>
  <NavLink role="option" aria-selected="true" indicatorStart ghost sharp>Button</NavLink>
  <NavLink role="option" aria-selected="false" indicatorStart ghost sharp secondary>Badge</NavLink>
  <NavLink role="option" aria-selected="false" indicatorStart ghost sharp secondary>Card</NavLink>
</Col>
```

In a search box built as a combobox, keyboard focus stays in the input, and `aria-activedescendant` on the input names the selected option's `id`. `MenuItem` takes the same background for `aria-selected="true"`, but its default `role="menuitem"` has no selected state, so use NavLink for options.

## Next.js Link integration

Use the `as` prop to render NavLink as a Next.js `Link` for client-side navigation. `usePathname` gives the path of the current page. It works only in a client file, so the file starts with `'use client'`.

```tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavLink } from '@vaneui/ui';

export function DocsLink() {
  const pathname = usePathname();

  return (
    <NavLink href="/docs" as={Link} active={pathname === '/docs'}>
      Documentation
    </NavLink>
  );
}
```

A Server Component can render `DocsLink`. For a NavLink written in the Server Component itself, see [client-side links with next/link](/docs/getting-started/nextjs#client-side-links-with-next-link).

## NavLink do and don't

**Do:** mark the current page with `active`. The link gets `aria-current="page"`, so a screen reader says "current page", and it turns semibold on a tint, so it does not rely on color alone.

```tsx demo
<Col noGap wFit>
  <NavLink href="#">Profile</NavLink>
  <NavLink href="#" active>Billing</NavLink>
  <NavLink href="#">Notifications</NavLink>
</Col>
```

**Don't:** draw the current item with classes of your own. Sighted readers see it, but a screen reader hears one more ordinary link.

```tsx
<Col noGap>
  <NavLink href="/profile">Profile</NavLink>
  <NavLink href="/billing" className="bg-gray-100 font-semibold">Billing</NavLink>
</Col>
```

**Do:** keep each label to one to three words in sentence case: "Billing", "Team members".

**Don't:** write long labels: NavLink cuts its label to one line with an ellipsis, so the end of a long one never shows.

**Do:** keep links neutral and let `indicatorStart` or `indicatorBottom` mark the current one in the accent.

**Don't:** give navigation items a status appearance such as `danger` or `success`: the color promises a status the item does not have (see [Color](/docs/foundations/color#pick-an-appearance-for-what-it-means)).

## NavLink keyboard and screen reader support

NavLink renders an `<a>` with `href` and a `<button type="button">` without it, so the browser supplies the role and the keys:

| Key | Action |
|-----|--------|
| Tab | Moves to the next NavLink, in the order of the markup |
| Enter | Follows the link, or activates the button form |
| Space | Activates the button form |

What VaneUI does for you:

- The button form is `type="button"`, so a click inside a `<form>` does not submit it.
- A focus ring shows on keyboard focus. `noFocusVisible` leaves the browser's own focus ring instead.
- `active` adds `aria-current="page"` to the link form only, so an action in the button form is not announced as the current page. An `aria-current` you pass wins, such as `"location"` for an entry in a table of contents.
- A disabled link stays in the tab order with `aria-disabled="true"`, as [Disabled state](#disabled-state) shows. A disabled button form sets the native attribute and leaves the tab order.

What you add:

- A named navigation landmark around the links, so a screen reader can jump to it: `<Col as="nav" aria-label="Settings" noGap>`.
- Arrow keys, if you need them. NavLink handles none: Tab is the expected key in a sidebar, but links you give `role="tab"` or `role="option"` need the arrow-key handling of that pattern from your code.
- Words for a bare count. A trailing Badge is read as part of the name ("Messages 3"), so give the link an `aria-label` that starts with its visible text, such as "Messages, 3 unread".

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

Set app-wide NavLink defaults with `ThemeProvider`'s `themeDefaults`. Style the active state by targeting the emitted `data-active` attribute in your own CSS: `extraClasses` keys apply only to category props, so an `active` key there has no effect.

```tsx demo
<ThemeProvider themeDefaults={{ navLink: { root: { md: true } } }}>
  <NavLink href="/docs" active>Docs</NavLink>
</ThemeProvider>
```

```css
.vane-nav-link[data-active] {
  background: var(--color-bg-info);
  color: var(--color-text-info);
  font-weight: 600;
}
```

## Frequently asked questions

### How do I set `active` from the current route in Next.js?

Read the path with `usePathname()` in a client component and compare it with the link's `href`: `active={pathname === '/docs'}`. For an item whose section has child pages, `pathname.startsWith('/docs/')` keeps it active on those pages too. The active link gets `aria-current="page"` and a `data-active` attribute, and `as={Link}` keeps the navigation on the client.

### Should a sidebar item be a NavLink or a Button?

Use NavLink. It renders an `<a>` with `href`, marks the current page with `active` and `aria-current="page"`, fills the column with `wFull`, aligns its text left and truncates a long label. Button is built for actions: it centers its label, fits its content and has no active state. A NavLink without `href` renders a `<button>` with `type="button"` for an item that runs an action.

### Why do my NavLink theme defaults have no effect?

NavLink's theme has two parts, `root` for the link and `label` for its text span, so defaults go under `root`: `themeDefaults={{ navLink: { root: { md: true } } }}`. The flat form `{ navLink: { md: true } }` matches no theme node, and a development build warns about it. The active state is not a theme prop, so style it through the `data-active` attribute, as [Customizing](#customizing) shows.
