---
componentKey: button
importPath: 'import { Button } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/button/Button.tsx
since: 1.0.0
---

Button runs an action, such as saving a form, sending an invite or deleting a project. It renders a native `<button>`, or an `<a>` when `href` is set. It sets no `type`, so a Button inside a `<form>` submits the form: pass `type="button"` on every button that does anything else, as the [Forms](/docs/form-components/forms) guide shows. A `disabled` or `loading` Button with an `href` drops the `href` but stays focusable, marked with `aria-disabled`.

## Basic usage

Give the main action of a group `filled`, and leave the others quieter: a `secondary` Button is gray. A Button with no props is `sm`, `primary`, `outline` and `squircle`.

```tsx demo
<Row>
  <Button secondary>Cancel</Button>
  <Button filled>Save changes</Button>
</Row>
```

## Button, Link or NavLink: choosing the right one

Use Button for an action the reader starts. A Button with `href` suits a call to action that leads to another page, such as "Get started". Choose another component when:

- The link sits inside a sentence: use [Link](/docs/typography-components/link), which keeps the underline that marks a link in running text.
- The item is one entry in a sidebar or a tab bar: use [NavLink](/docs/basic-components/navlink), which marks the current page.
- The action has no room for a text label: use [IconButton](/docs/basic-components/icon-button) with an `aria-label`.
- The reader picks one of a few options, or turns a setting on and off: use [SegmentedControl](/docs/form-components/segmented-control) or [Switch](/docs/form-components/switch), which keep their state and tell a screen reader what it is.

## Sizes

Buttons come in five sizes: `xs`, `sm` (default), `md`, `lg`, `xl`. A size sets the height, text, padding, gap and corners together. Input, Select and SegmentedControl use the same heights.

| Size | `xs` | `sm` | `md` | `lg` | `xl` |
|------|------|------|------|------|------|
| Height | 24px | 32px | 36px | 40px | 48px |
| Text | 12px | 14px | 14px | 14px | 16px |

```tsx demo
<Row flexWrap>
  <Button xs>xs</Button>
  <Button sm>sm</Button>
  <Button md>md</Button>
  <Button lg>lg</Button>
  <Button xl>xl</Button>
</Row>
```

## Appearances

One prop sets the color, such as `<Button danger>`. Without one, a Button is `primary`.

```tsx demo
<Row flexWrap>
  <Button>primary</Button>
  <Button accent>accent</Button>
  <Button secondary>secondary</Button>
  <Button tertiary>tertiary</Button>
  <Button success>success</Button>
  <Button danger>danger</Button>
  <Button warning>warning</Button>
  <Button info>info</Button>
  <Button inheritAppearance>inheritAppearance</Button>
</Row>
```

## Variants

Buttons can be styled as `filled`, `outline` (default), or `ghost`.

```tsx demo
<Col>
  <Row flexWrap>
    <Button filled primary>primary</Button>
    <Button filled accent>accent</Button>
    <Button filled secondary>secondary</Button>
  </Row>
  <Row flexWrap>
    <Button primary>primary</Button>
    <Button accent>accent</Button>
    <Button secondary>secondary</Button>
  </Row>
  <Row flexWrap>
    <Button ghost primary>primary</Button>
    <Button ghost accent>accent</Button>
    <Button ghost secondary>secondary</Button>
  </Row>
</Col>
```

## Shapes

Button supports four shapes: `squircle` (default), `rounded`, `pill` and `sharp`. A squircle is a smooth corner. Where the browser cannot draw it, it looks like `rounded` ([Browser support](/docs/reference/browser-support)).

```tsx demo
<Row flexWrap>
  <Button>Squircle</Button>
  <Button rounded>Rounded</Button>
  <Button pill>Pill</Button>
  <Button sharp>Sharp</Button>
</Row>
```

## States

### Disabled

Use `disabled` to prevent interaction.

```tsx demo
<Row flexWrap>
  <Button disabled>Disabled</Button>
  <Button danger filled disabled>Disabled danger</Button>
</Row>
```

### Loading state

`loading` shows a spinner over the label and disables the button. The width stays the same, so the layout does not jump. Screen readers hear the button as busy and still read its label.

```tsx demo
<Row flexWrap>
  <Button loading>Saving</Button>
  <Button loading filled danger>Deleting</Button>
  <Button loading lg>Large</Button>
</Row>
```

Turn `loading` on when the action starts and off when it ends. Here a one-second wait stands in for the request.

```tsx demo
const [loading, setLoading] = useState(false);

const save = async () => {
  setLoading(true);
  await new Promise((resolve) => setTimeout(resolve, 1000));
  setLoading(false);
};

return (
  <Button loading={loading} onClick={save}>
    Save changes
  </Button>
);
```

## With icon

Put an icon directly inside the button. `gap` is on by default, so spacing is automatic.

```tsx demo
<Row flexWrap>
  <Button><Download/> Download</Button>
  <Button success filled><Check/> Saved</Button>
  <Button danger><Trash/> Delete</Button>
  <Button secondary>Next <ArrowRight/></Button>
</Row>
```

## Sizes with icon

At every size, an inline icon follows the [icon scale for controls](/docs/foundations/icons#controls-size-their-own-icons).

```tsx demo
<Row flexWrap>
  <Button xs><Star/> Extra small</Button>
  <Button sm><Star/> Small</Button>
  <Button md><Star/> Medium</Button>
  <Button lg><Star/> Large</Button>
  <Button xl><Star/> Extra large</Button>
</Row>
```

## Font weights

A Button label is `fontMedium`. Any weight prop changes it, such as `fontNormal` or `fontBold`.

```tsx demo
<Row flexWrap>
  <Button fontNormal>fontNormal</Button>
  <Button>fontMedium (default)</Button>
  <Button fontBold>fontBold</Button>
</Row>
```

## Link with href

Pass `href` to render the button as an `<a>` for navigation.

```tsx demo
<Row flexWrap>
  <Button href="#">Link button</Button>
  <Button success filled href="#">Success link</Button>
</Row>
```

## Next.js Link integration

Use the `as` prop to render the button as a Next.js `Link` for client-side navigation.

```tsx
import Link from 'next/link';
import { Button } from '@vaneui/ui';

<Button href="/docs" as={Link}>Documentation</Button>
```

In a Server Component, pass the link from a small client file, as [client-side links with next/link](/docs/getting-started/nextjs#client-side-links-with-next-link) shows.

## How Button centers its label

Button wraps its label in a `<span class="vane-text-run">`, so the text sits in the middle with any font. Where the browser cannot do this, the label sits where the font places it. [IconButton](/docs/basic-components/icon-button), [Badge](/docs/basic-components/badge), [Chip](/docs/basic-components/chip), [Alert](/docs/basic-components/alert), [Tooltip](/docs/overlay-components/tooltip) and [Menu](/docs/overlay-components/menu) items wrap their text the same way.

- In a test, find the button by its role, as in `getByRole('button', { name: 'Download' })`. `getByText('Download')` returns the span, not the button.
- Text you pass as an element, such as your own `<span>` or a translation component, is not wrapped. Give your span `className="vane-text-run"` to center it the same way.

## Button do and don't

**Do:** label a Button with a verb and the thing it acts on, in sentence case and a few words: "Save changes", "Invite member". The reader knows the outcome before the click, and a screen reader announces the same words.

**Don't:** label it "OK", "Submit" or "Save Changes". A bare "OK" sends the reader looking for what it confirms, Title Case reads like a heading, and a long label runs past a phone screen because a Button keeps its label on one line.

**Do:** fill one Button in a region and keep the others outline or `secondary`, so the eye finds the main action first (see [Principles](/docs/foundations/principles#one-focal-point-per-region)).

```tsx demo
<Row>
  <Button secondary>Save draft</Button>
  <Button filled>Publish</Button>
</Row>
```

**Don't:** fill two Buttons side by side, which gives the reader two places to start.

```tsx
<Row>
  <Button filled>Save draft</Button>
  <Button filled>Publish</Button>
</Row>
```

**Do:** pass `href` when the Button opens another page. It renders an `<a>`, so the reader can open it in a new tab and a screen reader announces a link.

**Don't:** navigate from `onClick` with `router.push()`. The Button stays a `<button>`, so "Open in new tab" does nothing and a screen reader announces a button for what is a link.

## Button keyboard and screen reader support

Button renders a native `<button>`, or an `<a>` with `href`, so the browser supplies the role, the tab stop and the keys:

| Key | Action |
|-----|--------|
| Tab | Moves focus to the Button |
| Enter | Activates a `<button>`, or follows the link of a Button with `href` |
| Space | Activates a `<button>` |

What VaneUI does for you:

- A focus ring shows on keyboard focus, and not after a mouse click.
- `disabled` sets the native attribute, so the Button leaves the tab order. A disabled Button with `href` instead renders an `<a>` without `href`, with `role="link"` and `aria-disabled="true"`: it stays in the tab order and ignores clicks, Enter and Space.
- A disabled or loading Button shows a `not-allowed` cursor and still takes the pointer, so a [Tooltip](/docs/overlay-components/tooltip#tooltip-on-a-disabled-button) around it can explain why.
- `loading` disables the Button and sets `aria-busy="true"`, and the label stays the accessible name (see [Loading state](#loading-state)).

What you add:

- `type="button"` on every Button in a `<form>` that does not submit it, and `type="submit"` on the one that does.
- A message when a slow action finishes. Not every screen reader announces `aria-busy`, so say "Changes saved" in a `polite` [Alert](/docs/basic-components/alert).
- The reason a Button is disabled, in text next to it. A disabled `<button>` takes no focus, so a keyboard user never lands on it to find out why.

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

Set app-wide Button defaults with `ThemeProvider`'s `themeDefaults`:

```tsx demo
<ThemeProvider themeDefaults={{
  button: { main: { lg: true, filled: true } },
}}>
  <Button>Save changes</Button>
</ThemeProvider>
```

`extraClasses` adds a class to every Button that has a given prop. Button's theme is split into parts, so name the part first: `main` is the button itself.

```tsx demo
<ThemeProvider extraClasses={{
  button: {
    main: {
      filled: 'hover:-translate-y-0.5',
    },
  },
}}>
  <Button filled>Lifts on hover</Button>
</ThemeProvider>
```

These are Tailwind classes, so they need your own Tailwind build. The prebuilt stylesheet does not contain them.

## Frequently asked questions

### Why do my Button theme defaults have no effect?

Button's theme is split into parts, so its defaults sit one level down, under `main`: write `themeDefaults={{ button: { main: { filled: true } } }}`, not `{ button: { filled: true } }`. The flat form matches no theme node and does nothing, and a development build logs a console warning about it. `IconButton` has a theme node of its own, `iconButton`, so set both when the two should match.

### How do I make a Button full width?

Pass `wFull`. Button defaults to `wFit`, so it is as wide as its label wherever it sits. For a button that fills its container only on small screens, use `mobileWFull` (below 768px) or `tabletWFull` (below 1024px), and it keeps its fit width above that. In your own Tailwind build, the responsive props need the `@vaneui/ui/tokens` import from the [installation guide](/docs/getting-started/installation#css-setup).

### How do I make a Button as tall as the Input next to it?

Give both the same size prop. `Button`, `IconButton`, `Input` and `Select` all default to `sm` and share one height scale, so a field and a button written without a size prop line up in a `Row`. When you change one, such as `<Input md>`, pass the same prop to the other (`<Button md>`). A `Field` passes its size to the control inside it, but not to a Button placed beside it.

### Can I wrap a Button in a Next.js Link?

No. A `<button>` inside an `<a>` nests two interactive elements, which HTML does not allow and which confuses keyboard and screen reader users. Pass `href` and `as={Link}` to the Button instead, so it renders a single anchor through Next.js `Link`, as [Next.js Link integration](#next-js-link-integration) shows. A Button that only runs code takes `onClick` and no `href`.
