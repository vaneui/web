---
componentKey: input
importPath: 'import { Input } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/input/Input.tsx
since: 0.9.0
---

Input takes a single-line value, such as a name, an email address or a search query, and renders a native `<input>`. With `invalid` set, it adds `aria-invalid="true"` and a trailing alert icon that screen readers skip. Text that runs over several lines needs a [Textarea](/docs/form-components/textarea), and a [Field](/docs/form-components/field) around an Input links its label, help text and error message.

## Basic usage

Input renders a styled text field for entering text, numbers, and other data. It defaults to `sm`, `primary`, `outline`, and `squircle`, with `insetRing` and `focusVisible`. A focused Input draws its border in the focus color with a 3px halo; `noFocusVisible` turns both off for a field that blends into its container, such as a search bar (since 1.10.2). Input is `wFull` by default, so it spans its container. Constrain the width with a sized parent or `className="w-64"`.

```tsx demo
<Input placeholder="Enter text..." />
```

## Sizes

Inputs come in different sizes: `xs`, `sm` (default), `md`, `lg`, `xl`. At the same size an Input is as tall as a `Button` (24, 32, 36, 40 and 48px from `xs` to `xl`) and has the same corner radius. Both default to `sm`, so a field and a button with no size prop line up. When you size one, give the other the same prop.

```tsx demo
<Row>
  <Input placeholder="you@company.com" />
  <Button filled>Subscribe</Button>
</Row>
```

```tsx demo
<Col>
  <Input xs placeholder="Extra small" />
  <Input placeholder="Small (default)" />
  <Input md placeholder="Medium" />
  <Input lg placeholder="Large" />
  <Input xl placeholder="Extra large" />
</Col>
```

## Variants

Inputs are `outline` by default. Use `filled` for solid backgrounds.

```tsx demo
<Col>
  <Row flexWrap>
    <Input placeholder="Outline (default)" />
    <Input success placeholder="Outline success" />
    <Input danger placeholder="Outline danger" />
  </Row>
  <Row flexWrap>
    <Input filled placeholder="Filled" />
    <Input filled success placeholder="Filled success" />
    <Input filled danger placeholder="Filled danger" />
  </Row>
</Col>
```

A filled field's placeholder reaches 4.5:1 on its fill (from `@vaneui/ui` 1.13.0). On the neutral fills it is lighter than a value; a status fill leaves no room for that (its text is 4.5 to 5.3:1), so the placeholder takes the text color, and the label tells the user what the field asks for. Prefer `outline` fields where an empty field should look empty.

## Shapes

Inputs support border radius styles: `squircle` (default), `rounded`, `pill`, and `sharp`.

```tsx demo
<Row flexWrap>
  <Input placeholder="Squircle (default)" />
  <Input pill placeholder="Pill shape" />
  <Input sharp placeholder="Sharp corners" />
</Row>
```

## Types

The `type` HTML attribute passes through to the underlying `<input>` element.

```tsx demo
<Col>
  <Input type="text" placeholder="Text input" />
  <Input type="email" placeholder="Email input" />
  <Input type="password" placeholder="Password input" />
  <Input type="number" placeholder="Number input" />
  <Input type="search" placeholder="Search input" />
</Col>
```

## With labels

Pair inputs with labels for accessibility and better UX. When the `Input` is nested inside a `Label`, it inherits the Label's size. Set it once on the Label.

```tsx demo
<Col>
  <Label>
    Full Name
    <Input type="text" placeholder="Enter your full name" />
  </Label>
  <Label lg>
    Email Address (large)
    <Input type="email" placeholder="Enter your email" />
  </Label>
</Col>
```

## States

Different input states: disabled, readonly, and validation feedback. Use appearance props (`success`, `danger`) for visual feedback, or the `invalid` validity prop for form validation state. `invalid` layers a danger border and ring over the current appearance.

```tsx
<Input placeholder="Normal input" />
<Input disabled placeholder="Disabled input" />
<Input success placeholder="Success state" />
<Input danger placeholder="Error state" />
<Input invalid placeholder="Validation error" />
```

```tsx demo
<Col>
  <Input placeholder="Normal input" />
  <Input disabled placeholder="Disabled input" />
  <Input success placeholder="Success state" />
  <Input danger placeholder="Error state" />
  <Input invalid placeholder="Validation error (validity)" />
</Col>
```

Input renders a wrapper `<span>` around the `<input>`. While the input is valid and has no section, the wrapper is `display: contents`, so it adds no box, and `ref`, `className` and `style` go to the `<input>`. The `<input>` stays the same node when `invalid` changes, so the field keeps focus and its text while it is validated as the user types. Before `@vaneui/ui` 1.6.0 the wrapper was rendered only while the input was invalid. A selector that expects the `<input>` as a direct child of its parent, such as `.form > input`, does not match.

## Danger look after the user leaves a bad value

Without the `invalid` prop, an Input the user has left invalid takes the same danger border and ring through `:user-invalid`: a `required` field emptied, a value of the wrong `type`, or any invalid field after a submit attempt. An untouched field keeps its look. The stylesheet adds no `aria-invalid` and no error icon, so pass `invalid`, or an `error` to a [Field](/docs/form-components/field), to announce the error. Textarea, Select, Checkbox, Radio and Switch behave the same way. This needs `@vaneui/ui` 1.8.6 or later; see [Forms](/docs/form-components/forms#danger-look-for-fields-the-user-left-invalid) for a full example.

## Growing with the text

`autosize` makes the Input as wide as its text instead of filling the line: from 4 characters inside its padding (or its placeholder) up to the width of its container, sections included. Browsers without `field-sizing` (before Safari 26.2 and Firefox 152) keep the field at full width. `autosize` needs `@vaneui/ui` 1.8.6 or later.

```tsx demo
<Row>
  <Text>Call me</Text>
  <Input autosize aria-label="Nickname" placeholder="nickname" defaultValue="Biscuit"/>
</Row>
```

## Icons, prefixes and units inside the field

`startSection` and `endSection` put content inside the field, at its start and end: a search icon, a prefix such as `https://`, a unit, a keyboard hint or a button. The field reserves the measured width of each section, so a long prefix pushes the text as far as it needs, and the section takes the field's size. Sections need `@vaneui/ui` 1.8.0 or later.

```tsx demo
<Col className="max-w-sm">
  <Input aria-label="Search" placeholder="Search docs" startSection={
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <circle cx="11" cy="11" r="7"/>
      <path d="M20 20l-3.5-3.5"/>
    </svg>
  }/>
  <Input aria-label="Website" startSection="https://" placeholder="vaneui.com"/>
  <Input aria-label="Weight" type="number" defaultValue="72" endSection="kg"/>
  <Input lg aria-label="Command" placeholder="Run a command" endSection={<Kbd>⌘K</Kbd>}/>
</Col>
```

A section ignores the pointer, so a click on an icon or a unit focuses the field. A button or a link inside a section stays clickable. Give an icon-only button an `aria-label`, and `type="button"` inside a form:

```tsx demo
const [query, setQuery] = useState('');
const inputRef = useRef<HTMLInputElement>(null);

function clear() {
  setQuery('');
  inputRef.current?.focus();
}

return (
  <Input
    ref={inputRef}
    aria-label="Search"
    placeholder="Type to search"
    value={query}
    onChange={event => setQuery(event.target.value)}
    endSection={query ? (
      <Button type="button" xs ghost secondary onClick={clear}>Clear</Button>
    ) : null}
  />
);
```

The `<input>` stays the same node when a section appears or goes away, so the field keeps focus and its text. A button that removes itself, like Clear here, takes the focus with it, so its click handler moves focus back to the field. With a section, the wrapper becomes the box the sections sit in: `className`, `wFit` and the other width props, the flex props (`flex1`, `flexAuto`, `flexNone`, `noShrink`), the `alignSelf*` props (since 1.12.1), and the sizing part of `style` (width, margin, flex) go to the wrapper, and `ref` and the other attributes stay on the `<input>`. So `<Input flex1 startSection={...}>` in a `Row` grows like a plain field; before `@vaneui/ui` 1.11.0 the flex props stayed on the `<input>` and the field kept its width. An invalid field shows the alert icon just inside an end section. [Field](/docs/form-components/field) passes `startSection` and `endSection` to the Input it renders.

## Customizing

Set app-wide Input defaults with `ThemeProvider`'s `themeDefaults` and set the focus colour (the border and halo of a focused field) with `extraClasses`:

```tsx demo
<ThemeProvider
  themeDefaults={{ input: { lg: true, filled: true } }}
  extraClasses={{ input: { primary: '[--focus-color:#7c3aed]' } }}
>
  <Input placeholder="Email" />
</ThemeProvider>
```

## Frequently asked questions

### Should I use `danger` or `invalid` to mark a wrong value?

Use `invalid`, or an `error` on the [Field](/docs/form-components/field) around the Input. `invalid` adds the danger border and ring over the current appearance, sets `aria-invalid="true"` and shows the trailing alert icon. `danger` only changes the colors, so screen readers hear nothing and no icon appears. Keep `danger` for a field that is not in error, such as the box where a user types a project name to confirm deleting it.

### Why don't my Input theme defaults reach Textarea or Select?

Each control has its own theme node. `themeDefaults={{ input: { md: true } }}` sizes every Input, while Textarea reads the `textarea` node and Select reads `select`. To keep a form consistent, set the same defaults on all three: `{ input: { md: true }, textarea: { md: true }, select: { md: true } }`. All three are flat nodes, with no `main` level like the one Button has.

### How do I put an icon or a button inside an Input?

Pass it in `startSection` or `endSection`, as [Icons, prefixes and units inside the field](#icons-prefixes-and-units-inside-the-field) shows. The field reserves room for it, and an invalid field puts the alert icon next to an end section. Give a button there `type="button"` so it does not submit the form, and an `aria-label` when it has no text. Before `@vaneui/ui` 1.8.0, place the icon or an [IconButton](/docs/basic-components/icon-button) next to the Input in a `Row` instead.
