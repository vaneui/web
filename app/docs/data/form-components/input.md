---
componentKey: input
importPath: 'import { Input } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/input/Input.tsx
since: 0.9.0
---

Input takes a single-line value, such as a name, an email address or a search query, and renders a native `<input>`. With `invalid` set, it adds `aria-invalid="true"` and a trailing alert icon that screen readers skip. Text that runs over several lines needs a [Textarea](/docs/form-components/textarea), and a [Field](/docs/form-components/field) around an Input links its label, help text and error message.

## Basic usage

Input renders a styled text field for entering text, numbers, and other data. It defaults to `sm`, `primary`, `outline`, and `squircle`, with `insetRing` and `focusVisible`. A focused Input draws its border in the focus color with a 3px halo; `noFocusVisible` turns both off for a field that blends into its container, such as a search bar (since 1.10.2). Input is `wFull` by default, so it spans its container. Constrain the width with a sized parent or `className="w-64"`.

The examples on this page give each Input a visible label with a [Field](/docs/form-components/field).

```tsx demo
<Field label="Full name">
  <Input autoComplete="name" />
</Field>
```

## Input, Textarea or Select: choosing the field for a value

Input takes one line of text that the user types: a name, an email address, a number or a search query. For other values, use another control:

- Text that runs over several lines, such as a comment: [Textarea](/docs/form-components/textarea), where Enter starts a new line instead of submitting the form.
- One value from a fixed list, such as a country: [Select](/docs/form-components/select), or a [Radio](/docs/form-components/radio) group when a few options should stay visible.
- An on or off answer: [Checkbox](/docs/form-components/checkbox), or [Switch](/docs/form-components/switch) for a setting that applies at once.

## Sizes

Inputs come in different sizes: `xs`, `sm` (default), `md`, `lg`, `xl`. At the same size an Input is as tall as a `Button` (24, 32, 36, 40 and 48px from `xs` to `xl`) and has the same corner radius. Both default to `sm`, so a field and a button with no size prop line up. When you size one, give the other the same prop.

```tsx demo
<Row itemsEnd>
  <Field label="Email">
    <Input type="email" placeholder="you@company.com" />
  </Field>
  <Button filled>Subscribe</Button>
</Row>
```

```tsx demo
<Col>
  <Field label="Extra small"><Input xs placeholder="name@company.com" /></Field>
  <Field label="Small (default)"><Input placeholder="name@company.com" /></Field>
  <Field label="Medium"><Input md placeholder="name@company.com" /></Field>
  <Field label="Large"><Input lg placeholder="name@company.com" /></Field>
  <Field label="Extra large"><Input xl placeholder="name@company.com" /></Field>
</Col>
```

## Appearances

Input is `primary` by default. A status appearance colors the line and the focus ring; it says nothing to a screen reader, so use `invalid` or a Field `error` for an error.

```tsx demo
<Col>
  <Field label="Primary, the default"><Input placeholder="name@company.com" /></Field>
  <Field label="Success"><Input success placeholder="name@company.com" /></Field>
  <Field label="Warning"><Input warning placeholder="name@company.com" /></Field>
</Col>
```

## Variants

Inputs are `outline` by default. Use `filled` for solid backgrounds.

```tsx demo
<Grid3>
  <Field label="Outline (default)"><Input placeholder="name@company.com" /></Field>
  <Field label="Outline success"><Input success placeholder="name@company.com" /></Field>
  <Field label="Outline danger"><Input danger placeholder="name@company.com" /></Field>
  <Field label="Filled"><Input filled placeholder="name@company.com" /></Field>
  <Field label="Filled success"><Input filled success placeholder="name@company.com" /></Field>
  <Field label="Filled danger"><Input filled danger placeholder="name@company.com" /></Field>
</Grid3>
```

A filled field's placeholder is lighter than a value (from `@vaneui/ui` 1.13.0). On the primary and secondary fills it is the text color mixed 35% and 15% toward the fill, which reaches 4.5:1. A status or tertiary fill other than `warning` has text of 4.5 to 5.24:1, so its placeholder is the text color mixed 20% toward the fill, about 3.5 to 4:1. The light amber `warning` fill takes dark text, which has more contrast. A seeded fill (a `--seed-*` color) is the seed with white or black text and the same 20% placeholder, so its ratio follows the seed (`#7c3aed`: text 5.69:1, placeholder 4.28:1). From `@vaneui/ui` 1.15.1, an outline or ghost field of an appearance other than `primary` shows its placeholder in a tone of its own text color, and a read-only field's placeholder reaches 4.5:1 on the read-only gray. The label tells the user what the field asks for. Prefer `outline` fields where an empty field should look empty.

## Shapes

Inputs support border radius styles: `squircle` (default), `rounded`, `pill`, and `sharp`.

```tsx demo
<Grid3>
  <Field label="Squircle (default)"><Input placeholder="name@company.com" /></Field>
  <Field label="Pill"><Input pill placeholder="name@company.com" /></Field>
  <Field label="Sharp"><Input sharp placeholder="name@company.com" /></Field>
</Grid3>
```

## States

Different input states: disabled, readonly, and validation feedback. Use appearance props (`success`, `danger`) for visual feedback, or the `invalid` validity prop for form validation state. `invalid` layers a danger border and ring over the current appearance.

```tsx demo
<Col>
  <Field label="Default"><Input placeholder="name@company.com" /></Field>
  <Field label="Disabled"><Input disabled defaultValue="maya@company.com" /></Field>
  <Field label="Success"><Input success defaultValue="maya@company.com" /></Field>
  <Field label="Danger"><Input danger defaultValue="maya@company.com" /></Field>
  <Field label="Invalid (validity)"><Input invalid defaultValue="maya@company" /></Field>
</Col>
```

Input renders a wrapper `<span>` around the `<input>`. While the input is valid and has no section, the wrapper is `display: contents`, so it adds no box, and `ref`, `className` and `style` go to the `<input>`. The `<input>` stays the same node when `invalid` changes, so the field keeps focus and its text while it is validated as the user types. Before `@vaneui/ui` 1.6.0 the wrapper was rendered only while the input was invalid. A selector that expects the `<input>` as a direct child of its parent, such as `.form > input`, does not match.

## Types

The `type` HTML attribute passes through to the underlying `<input>` element.

```tsx demo
<Col>
  <Field label="Full name"><Input type="text" /></Field>
  <Field label="Email"><Input type="email" placeholder="name@company.com" /></Field>
  <Field label="Password"><Input type="password" /></Field>
  <Field label="Seats"><Input type="number" defaultValue="3" /></Field>
  <Field label="Search the docs"><Input type="search" /></Field>
</Col>
```

## With labels

Pair inputs with labels for accessibility and better UX. When the `Input` is nested inside a `Label`, it inherits the Label's size. Set it once on the Label.

```tsx demo
<Col>
  <Label>
    Full name
    <Input type="text" placeholder="Maya Okafor" />
  </Label>
  <Label lg>
    Email address (large)
    <Input type="email" placeholder="name@company.com" />
  </Label>
</Col>
```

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

`prefix` and `suffix` put content inside the field, in a section at its start and at its end: a search icon, a text such as `https://`, a unit, a keyboard hint or a button. The field reserves the measured width of each section, so a long prefix pushes the text as far as it needs, and the section takes the field's size. `prefix` and `suffix` need `@vaneui/ui` 1.17.0 or later.

```tsx demo
<Col className="max-w-sm">
  <Input aria-label="Search" placeholder="Search docs" prefix={<Search/>}/>
  <Input aria-label="Website" prefix="https://" placeholder="vaneui.com"/>
  <Input aria-label="Weight" type="number" defaultValue="72" suffix="kg"/>
  <Input lg aria-label="Command" placeholder="Run a command" suffix={<Kbd>⌘K</Kbd>}/>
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
    suffix={query ? (
      <Button type="button" xs ghost secondary onClick={clear}>Clear</Button>
    ) : null}
  />
);
```

The `<input>` stays the same node when a section appears or goes away, so the field keeps focus and its text. A button that removes itself, like Clear here, takes the focus with it, so its click handler moves focus back to the field. With a section, the wrapper becomes the box the sections sit in: `className`, `wFit` and the other width props, the flex props (`flex1`, `flexAuto`, `flexNone`, `noShrink`), the `alignSelf*` props (since 1.12.1), and the sizing part of `style` (width, margin, flex) go to the wrapper, and `ref` and the other attributes stay on the `<input>`. So `<Input flex1 prefix={...}>` in a `Row` grows like a plain field; before `@vaneui/ui` 1.11.0 the flex props stayed on the `<input>` and the field kept its width. An invalid field shows the alert icon just inside a suffix. [Field](/docs/form-components/field) passes `prefix` and `suffix` to the Input it renders.

## Input do and don't

**Do:** give every Input a visible label, with a Field or a Label, and keep the placeholder for an example value. The label stays when the user types, and it is what a screen reader reads.

```tsx demo
<Field label="Work email" description="Receipts go to this address.">
  <Input type="email" autoComplete="email" placeholder="name@company.com" />
</Field>
```

**Don't:** put the label in the placeholder. It disappears with the first keystroke, and the field's border alone does not show what it asks for.

```tsx
<Input type="email" placeholder="Enter your work email" />
```

**Do:** write the label as a short noun in sentence case ("Email", "Project name"), and put a rule such as "At least 12 characters" in the help text.

**Don't:** write the label in Title Case ("Email Address") or as a whole instruction, which reads as a heading and hides the noun.

**Do:** set `type` and `autoComplete` to what the field holds (`email`, `tel`, `current-password`), so a phone shows the right keyboard and a password manager can fill it.

**Don't:** leave an email address or a phone number as `type="text"`, which turns both off.

**Do:** repeat a unit or prefix from a section in the label or help text ("Weight in kg").

**Don't:** rely on the `suffix` alone, because it is not part of the field's name and a screen reader does not read it when the field takes focus.

## Input keyboard and screen reader support

Input renders a native `<input>`, so typing, selection, autofill and the Tab order are the browser's own, and Enter in the field submits its form. VaneUI adds no keys. A focused Input draws its border in the focus color with a 3px halo, on a click as well as from the keyboard.

What VaneUI does for you:

- `invalid`, or an `error` on the Field around the Input, sets `aria-invalid="true"`. The alert icon is decoration (`aria-hidden`), so the reason comes from the Field's `error`, which the Field links with `aria-describedby`.
- A Field points its label at the Input with `htmlFor`, so a click on the label focuses the field.
- `prefix` and `suffix` render plain text or your elements next to the `<input>`. A button in a section is a tab stop of its own, in the order it is written.

What you add: a visible label (Field or Label), or an `aria-label` where the design leaves no room for one, such as a search field with a search icon; `type="button"` and an `aria-label` on an icon button in a section; and `autoComplete` on personal data and sign-in fields. The [accessibility foundations](/docs/foundations/accessibility) list the checks for a whole screen.

## Customizing

The default outline `primary` field paints `--color-bg-form`, as `Textarea`, `Select` and the toggles do. From `@vaneui/ui` 1.16.0, `--color-bg-primary` does not recolor it, so set `--color-bg-form`.

Set app-wide Input defaults with `ThemeProvider`'s `themeDefaults` and set the focus colour (the border and halo of a focused field) with `extraClasses`:

```tsx demo
<ThemeProvider
  themeDefaults={{ input: { lg: true, filled: true } }}
  extraClasses={{ input: { primary: '[--focus-color:#7c3aed]' } }}
>
  <Col>
    <Label htmlFor="themed-email">Email</Label>
    <Input id="themed-email" type="email" />
  </Col>
</ThemeProvider>
```

## Frequently asked questions

### Should I use `danger` or `invalid` to mark a wrong value?

Use `invalid`, or an `error` on the [Field](/docs/form-components/field) around the Input. `invalid` adds the danger border and ring over the current appearance, sets `aria-invalid="true"` and shows the trailing alert icon. `danger` only changes the colors, so screen readers hear nothing and no icon appears. Keep `danger` for a field that is not in error, such as the box where a user types a project name to confirm deleting it.

### Why don't my Input theme defaults reach Textarea or Select?

Each control has its own theme node. `themeDefaults={{ input: { md: true } }}` sizes every Input, while Textarea reads the `textarea` node and Select reads `select`. To keep a form consistent, set the same defaults on all three: `{ input: { md: true }, textarea: { md: true }, select: { md: true } }`. All three are flat nodes, with no `main` level like the one Button has.

### How do I put an icon or a button inside an Input?

Pass it in `prefix` or `suffix`, as [Icons, prefixes and units inside the field](#icons-prefixes-and-units-inside-the-field) shows. The field reserves room for it, and an invalid field puts the alert icon next to a suffix. Give a button there `type="button"` so it does not submit the form, and an `aria-label` when it has no text. With `@vaneui/ui` 1.8.0 to 1.16.1, use the [old names](/docs/reference/common-props#old-prop-names-and-their-new-names) of these props. Before 1.8.0, place the icon or an [IconButton](/docs/basic-components/icon-button) next to the Input in a `Row` instead.
