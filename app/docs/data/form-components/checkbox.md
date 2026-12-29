---
componentKey: checkbox
importPath: 'import { Checkbox } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/checkbox/Checkbox.tsx
since: 1.0.0
---

Checkbox is for a value that waits for the form to be submitted. For a setting that applies the moment it flips, use [Switch](/docs/form-components/switch); to pick exactly one option from a set, use [Radio](/docs/form-components/radio). Checkbox renders a native `<input type="checkbox">` under a styled box, so the checked state, keyboard focus and form submission come from the browser. The check mark and the indeterminate dash are overlays hidden from screen readers.

## Basic usage

Place a Checkbox inside a Label, here with a matching `id` and `htmlFor`. `Label` defaults to a stacked column layout, so add `row itemsCenter` to place the checkbox inline with its text. The checkbox takes its size from the Label, so match the Label's size to its text (here `md`) to keep the box centered on the first line of a multi-line label.

```tsx demo
<Col>
  <Label row itemsCenter htmlFor="terms">
    <Checkbox id="terms"/>
    <span>I agree to the <Link href="#">terms of service</Link> and the <Link href="#">privacy policy</Link>.</span>
  </Label>

  <Label md row itemsCenter htmlFor="emails">
    <Checkbox defaultChecked id="emails"/>
    <Col noGap as="span">
      <Text as="span">Receive product updates</Text>
      <Text as="span" secondary>Occasional emails about new features</Text>
    </Col>
  </Label>
</Col>
```

## Checkbox, Switch or Radio: choosing the right toggle

Checkbox is for a yes or no answer that is sent with a form, such as accepting terms, and for picking any number of options from a list. For other choices, use another control:

- A setting that applies the moment it flips: [Switch](/docs/form-components/switch).
- Exactly one option out of a set: a [Radio](/docs/form-components/radio) group, or [SegmentedControl](/docs/form-components/segmented-control) for a few short options side by side.
- An action that runs at once, such as archiving the selected rows: a [Button](/docs/basic-components/button).

## Sizes

Checkbox comes in five sizes: `xs`, `sm`, `md`, `lg`, `xl`. A Checkbox is `md` on its own and `sm` inside a `Label` with no size prop, because a `Checkbox` nested inside a `Label` inherits the Label's size automatically. Set it once on the Label and both scale together. The box is 14, 15, 16, 18 and 20px from `xs` to `xl`.

```tsx demo
<Row flexWrap>
  <Label row itemsCenter xs htmlFor="size-xs">
    <Checkbox id="size-xs" defaultChecked/>
    Size: xs
  </Label>
  <Label row itemsCenter htmlFor="size-sm">
    <Checkbox id="size-sm" defaultChecked/>
    Size: sm (Label default)
  </Label>
  <Label row itemsCenter md htmlFor="size-md">
    <Checkbox id="size-md" defaultChecked/>
    Size: md
  </Label>
  <Label row itemsCenter lg htmlFor="size-lg">
    <Checkbox id="size-lg" defaultChecked/>
    Size: lg
  </Label>
  <Label row itemsCenter xl htmlFor="size-xl">
    <Checkbox id="size-xl" defaultChecked/>
    Size: xl
  </Label>
</Row>
```

### Explicit size on the control

Setting the size on the Label is the usual route, but the Checkbox takes its own size prop, which wins over the inherited one.

```tsx demo
<Row flexWrap>
  <Label row itemsCenter lg><Checkbox xs defaultChecked/> xs box, lg label</Label>
  <Label row itemsCenter lg><Checkbox defaultChecked/> inherited lg box</Label>
  <Label row itemsCenter lg><Checkbox xl defaultChecked/> xl box, lg label</Label>
</Row>
```

## Appearances

An appearance prop colors the checked box. A checked Checkbox is blue (`accent`) by default, and `primary` gives the near-black ink look. An unchecked box keeps a neutral border whatever its appearance, drawn at 3:1 against the page so it shows where the control is (from `@vaneui/ui` 1.13.0).

```tsx demo
<Row flexWrap>
  <Label row itemsCenter primary htmlFor="appearance-primary">
    <Checkbox primary id="appearance-primary" defaultChecked/>
    Enable primary style
  </Label>
  <Label row itemsCenter accent htmlFor="appearance-accent">
    <Checkbox accent id="appearance-accent" defaultChecked/>
    Enable accent style
  </Label>
  <Label row itemsCenter secondary htmlFor="appearance-secondary">
    <Checkbox secondary id="appearance-secondary" defaultChecked/>
    Enable secondary style
  </Label>
  <Label row itemsCenter tertiary htmlFor="appearance-tertiary">
    <Checkbox tertiary id="appearance-tertiary" defaultChecked/>
    Enable tertiary style
  </Label>
  <Label row itemsCenter success htmlFor="appearance-success">
    <Checkbox success id="appearance-success" defaultChecked/>
    Enable success style
  </Label>
  <Label row itemsCenter danger htmlFor="appearance-danger">
    <Checkbox danger id="appearance-danger" defaultChecked/>
    Enable danger style
  </Label>
  <Label row itemsCenter warning htmlFor="appearance-warning">
    <Checkbox warning id="appearance-warning" defaultChecked/>
    Enable warning style
  </Label>
  <Label row itemsCenter info htmlFor="appearance-info">
    <Checkbox info id="appearance-info" defaultChecked/>
    Enable info style
  </Label>
  <Label row itemsCenter inheritAppearance htmlFor="appearance-inherit">
    <Checkbox inheritAppearance id="appearance-inherit" defaultChecked/>
    Enable inheritAppearance style
  </Label>
</Row>
```

## Variants

Checkbox is `filled` by default: the box fills with the appearance color (blue, `accent`, by default) when checked. `outline` and `ghost` keep the box unfilled and draw its border and the mark in the appearance color. Before `@vaneui/ui` 1.6.0, a checked `outline` box lost its border and a checked `ghost` box showed no mark.

```tsx demo
<Row flexWrap>
  <Label row itemsCenter><Checkbox defaultChecked/> filled, the default</Label>
  <Label row itemsCenter><Checkbox outline defaultChecked/> outline</Label>
  <Label row itemsCenter><Checkbox ghost defaultChecked/> ghost</Label>
</Row>
```

## Shapes

Checkbox supports four shapes: `squircle` (default), `rounded`, `pill`, and `sharp`.

```tsx demo
<Row flexWrap>
  <Label row itemsCenter htmlFor="shape-rounded">
    <Checkbox id="shape-rounded" defaultChecked/>
    Squircle (default)
  </Label>
  <Label row itemsCenter htmlFor="shape-pill">
    <Checkbox pill id="shape-pill" defaultChecked/>
    Pill
  </Label>
  <Label row itemsCenter htmlFor="shape-sharp">
    <Checkbox sharp id="shape-sharp" defaultChecked/>
    Sharp
  </Label>
</Row>
```

## States

### Disabled

Use the `disabled` HTML attribute to prevent interaction.

```tsx demo
<Col>
  <Label row itemsCenter htmlFor="disabled-unchecked">
    <Checkbox disabled id="disabled-unchecked"/>
    Disabled (unchecked)
  </Label>
  <Label row itemsCenter htmlFor="disabled-checked">
    <Checkbox disabled defaultChecked id="disabled-checked"/>
    Disabled (checked)
  </Label>
</Col>
```

### Indeterminate state

Use the `indeterminate` prop for "select all" checkboxes that represent a partially selected group. It is visual only: it renders a dash (the box fills like a checked one) and does not change the `checked` value, so you set it from your own state and manage the real values yourself.

```tsx demo
<Label row itemsCenter>
  <Checkbox indeterminate />
  Indeterminate
</Label>
```

Wire it to a group so "Select all" reflects and controls the children: `checked` when all are on, `indeterminate` when some are on, and clicking it toggles them all.

```tsx demo
const [items, setItems] = React.useState([true, true, false, false]);
const allChecked = items.every(Boolean);
const anyChecked = items.some(Boolean);
const labels = ['Item one', 'Item two', 'Item three', 'Item four'];
return (
  <Col>
    <Label row itemsCenter>
      <Checkbox
        checked={allChecked}
        indeterminate={anyChecked && !allChecked}
        onChange={() => setItems(items.map(() => !allChecked))}
      />
      Select all ({items.filter(Boolean).length} of {items.length} selected)
    </Label>
    <Col className="pl-6">
      {labels.map((label, i) => (
        <Label row itemsCenter key={label}>
          <Checkbox
            checked={items[i]}
            onChange={() => setItems(items.map((v, idx) => (idx === i ? !v : v)))}
          />
          {label}
        </Label>
      ))}
    </Col>
  </Col>
);
```

## Controlled vs uncontrolled

Checkbox forwards every HTML input attribute, so use `defaultChecked` for uncontrolled state and `checked` + `onChange` for controlled state. `ref` points at the `<input>`, so `ref.current.checked` reads the state (`@vaneui/ui` 1.6.0 or later; before that it pointed at the wrapper element).

Uncontrolled: initial value only, the input manages its own state.

```tsx demo
<Label row itemsCenter htmlFor="uncontrolled">
  <Checkbox defaultChecked id="uncontrolled"/>
  Uncontrolled (defaultChecked)
</Label>
```

Controlled: parent owns the value via `useState`.

```tsx demo
const [checked, setChecked] = useState(false);

return (
  <Label row itemsCenter htmlFor="controlled">
    <Checkbox
      id="controlled"
      checked={checked}
      onChange={(e) => setChecked(e.target.checked)}
    />
    Controlled ({checked ? 'on' : 'off'})
  </Label>
);
```

## Checkbox group

In a set, each Checkbox has its own Label.

```tsx demo
<Col>
  <Label row itemsCenter htmlFor="opt-1">
    <Checkbox id="opt-1" defaultChecked/>
    Email notifications
  </Label>
  <Label row itemsCenter htmlFor="opt-2">
    <Checkbox id="opt-2"/>
    SMS alerts
  </Label>
  <Label row itemsCenter htmlFor="opt-3">
    <Checkbox id="opt-3"/>
    Push notifications
  </Label>
</Col>
```

## Checkbox do and don't

**Do:** put the Checkbox and its text in one Label, so a click on the text toggles the box and the text becomes its name.

```tsx demo
<Label row itemsCenter>
  <Checkbox name="updates"/>
  Email me product updates
</Label>
```

**Don't:** set the text beside the box in a plain Text. The box has no name for a screen reader, and only the small box takes the click.

```tsx
<Row>
  <Checkbox name="updates"/>
  <Text>Email me product updates</Text>
</Row>
```

**Do:** word the label as what checking does, in sentence case ("Email me product updates").

**Don't:** word it as a negative ("Don't send me emails"), which makes checked mean off.

**Do:** name a set of checkboxes with the question they answer, in a `<fieldset>` with a `<legend>`, or a `Col` with `role="group"` and `aria-labelledby` (see [Label](/docs/form-components/label#how-do-i-label-a-group-of-checkboxes)).

**Don't:** leave the question in a Text above the set, which a screen reader does not read when Tab lands on the first box.

## Checkbox keyboard and screen reader support

Checkbox renders a native `<input type="checkbox">` under a styled box, and `ref` points at that input. The check mark and the indeterminate dash are decoration (`aria-hidden`), so a screen reader reads the input: its name, "checkbox" and checked, not checked or mixed.

| Key | Action |
|-----|--------|
| Tab | Moves focus to the box, and on to the next control |
| Space | Checks or unchecks it |

The box shows a focus ring from the keyboard. `readOnly` cancels the click, so Space and a pointer leave the box as it is, and adds `aria-readonly`; `invalid`, or a Field's `error`, adds `aria-invalid`. A box smaller than 24px takes the pointer in an invisible area around it, up to 24px.

What you add: the text inside a Label, or an `aria-label` when no text shows; a group name for a set; and `required` on a box the form cannot do without. The [accessibility foundations](/docs/foundations/accessibility) list the checks for a whole screen.

## Customizing

Set app-wide Checkbox defaults with `ThemeProvider`'s `themeDefaults` and tune the checked-state visuals with `extraClasses`:

```tsx demo
<ThemeProvider
  themeDefaults={{ checkbox: { input: { lg: true } } }}
  extraClasses={{ checkbox: { input: { primary: 'checked:bg-blue-600 checked:border-blue-600' } } }}
>
  <Label row itemsCenter htmlFor="terms-themed">
    <Checkbox id="terms-themed"/>
    I agree to the terms
  </Label>
</ThemeProvider>
```

## Frequently asked questions

### Do screen readers announce the indeterminate state?

Yes. Checkbox sets the native `indeterminate` property on its `<input>`, and browsers report a checkbox in that state as mixed, which screen readers announce as mixed or partly checked. The dash on screen is decorative. The `checked` value and what the form submits do not change, so a "Select all" box still needs `checked` and `onChange` from your own state, as in the [indeterminate example](#indeterminate-state).

### Can a Checkbox label contain a link?

Yes. A click on a link inside the Label follows the link and leaves the box as it is, while a click anywhere else on the text toggles the box, as in the terms example under [Basic usage](#basic-usage). Keep the link text short and specific, because the whole Label text, the link included, becomes the accessible name of the checkbox.

### What does a Checkbox send with the form?

A checked Checkbox adds its `value` to the form data, or `"on"` when it has no `value`. An unchecked one adds no entry, so treat a missing name as false. Several checkboxes can share one `name`, and `formData.getAll(name)` returns every checked value. The [Forms](/docs/form-components/forms#values-of-checkbox-radiogroup-switch-and-select) page compares this with the other controls.
