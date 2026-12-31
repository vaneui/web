---
componentKey: checkbox
importPath: 'import { Checkbox } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/checkbox/Checkbox.tsx
since: 1.0.0
---

Checkbox is for a value that waits for the form to be submitted. For a setting that applies the moment it flips, use [Switch](/docs/form-components/switch); to pick exactly one option from a set, use [Radio](/docs/form-components/radio). Checkbox renders a native `<input type="checkbox">` under a styled box, so the checked state, keyboard focus and form submission come from the browser. The check mark and the indeterminate dash are drawn on top of the box, and screen readers skip them.

## Basic usage

Put a Checkbox inside a Label, so a click on the text checks it. A `Label` stacks its content, so add `row itemsCenter` to put the box beside the text. The box takes the size of the Label. With large text, make the Label larger too: `<Label md row itemsCenter>`.

```tsx demo
<Col>
  <Label row itemsCenter>
    <Checkbox/>
    <span>I agree to the <Link href="#">terms of service</Link> and the <Link href="#">privacy policy</Link>.</span>
  </Label>

  <Label md row itemsCenter>
    <Checkbox defaultChecked/>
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

A Checkbox takes the size of the Label around it, `sm` by default. On its own it is `md`. Set the size once on the Label, and the box and text grow together.

| Size | `xs` | `sm` | `md` | `lg` | `xl` |
|------|------|------|------|------|------|
| Box | 14px | 15px | 16px | 18px | 20px |

```tsx demo
<Row flexWrap>
  <Label row itemsCenter xs>
    <Checkbox defaultChecked/>
    Size: xs
  </Label>
  <Label row itemsCenter>
    <Checkbox defaultChecked/>
    Size: sm (Label default)
  </Label>
  <Label row itemsCenter md>
    <Checkbox defaultChecked/>
    Size: md
  </Label>
  <Label row itemsCenter lg>
    <Checkbox defaultChecked/>
    Size: lg
  </Label>
  <Label row itemsCenter xl>
    <Checkbox defaultChecked/>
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

An appearance prop colors the checked box. A checked Checkbox is blue (`accent`) by default, and `primary` gives the near-black ink look. An unchecked box keeps a visible neutral border whatever its appearance.

```tsx demo
<Row flexWrap>
  <Label row itemsCenter primary>
    <Checkbox primary defaultChecked/>
    Enable primary style
  </Label>
  <Label row itemsCenter accent>
    <Checkbox defaultChecked/>
    Enable accent style
  </Label>
  <Label row itemsCenter secondary>
    <Checkbox secondary defaultChecked/>
    Enable secondary style
  </Label>
  <Label row itemsCenter tertiary>
    <Checkbox tertiary defaultChecked/>
    Enable tertiary style
  </Label>
  <Label row itemsCenter success>
    <Checkbox success defaultChecked/>
    Enable success style
  </Label>
  <Label row itemsCenter danger>
    <Checkbox danger defaultChecked/>
    Enable danger style
  </Label>
  <Label row itemsCenter warning>
    <Checkbox warning defaultChecked/>
    Enable warning style
  </Label>
  <Label row itemsCenter info>
    <Checkbox info defaultChecked/>
    Enable info style
  </Label>
  <Label row itemsCenter inheritAppearance>
    <Checkbox inheritAppearance defaultChecked/>
    Enable inheritAppearance style
  </Label>
</Row>
```

## Variants

Checkbox is `filled` by default: the box fills with the appearance color (blue, `accent`, by default) when checked. `outline` and `ghost` keep the box unfilled and draw its border and the mark in the appearance color.

```tsx demo
<Row flexWrap>
  <Label row itemsCenter><Checkbox defaultChecked/> filled, the default</Label>
  <Label row itemsCenter><Checkbox outline defaultChecked/> outline</Label>
  <Label row itemsCenter><Checkbox ghost defaultChecked/> ghost</Label>
</Row>
```

## Shapes

The default shape is `squircle`; `rounded`, `pill` and `sharp` change it.

```tsx demo
<Row flexWrap>
  <Label row itemsCenter>
    <Checkbox defaultChecked/>
    Squircle (default)
  </Label>
  <Label row itemsCenter>
    <Checkbox rounded defaultChecked/>
    Rounded
  </Label>
  <Label row itemsCenter>
    <Checkbox pill defaultChecked/>
    Pill
  </Label>
  <Label row itemsCenter>
    <Checkbox sharp defaultChecked/>
    Sharp
  </Label>
</Row>
```

## States

### Disabled

Use the `disabled` HTML attribute to prevent interaction.

```tsx demo
<Col>
  <Label row itemsCenter>
    <Checkbox disabled/>
    Disabled (unchecked)
  </Label>
  <Label row itemsCenter>
    <Checkbox disabled defaultChecked/>
    Disabled (checked)
  </Label>
</Col>
```

### Indeterminate state

Use `indeterminate` for a "Select all" box when only some items are selected. It shows a dash in a filled box. It does not change the `checked` value, so set both from your own state.

```tsx demo
<Label row itemsCenter>
  <Checkbox indeterminate />
  Indeterminate
</Label>
```

Wire it to a group so "Select all" reflects and controls the children: `checked` when all are on, `indeterminate` when some are on, and clicking it toggles them all.

```tsx demo
const [items, setItems] = useState([true, true, false, false]);
const allChecked = items.every(Boolean);
const anyChecked = items.some(Boolean);
const labels = ['Weekly report', 'Product news', 'Billing', 'Security'];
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
    <Col paddingX>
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

Checkbox forwards every HTML input attribute, so use `defaultChecked` for uncontrolled state and `checked` + `onChange` for controlled state. `ref` points at the `<input>`, so `ref.current.checked` reads the state.

Uncontrolled: initial value only, the input manages its own state.

```tsx demo
<Label row itemsCenter>
  <Checkbox defaultChecked/>
  Uncontrolled (defaultChecked)
</Label>
```

Controlled: parent owns the value via `useState`.

```tsx demo
const [checked, setChecked] = useState(false);

return (
  <Label row itemsCenter>
    <Checkbox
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
  <Label row itemsCenter>
    <Checkbox defaultChecked/>
    Email notifications
  </Label>
  <Label row itemsCenter>
    <Checkbox/>
    SMS alerts
  </Label>
  <Label row itemsCenter>
    <Checkbox/>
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

The box shows a focus ring from the keyboard. `readOnly` cancels the click, so Space and a pointer leave the box as it is, and adds `aria-readonly`; `invalid`, or a Field's `error`, adds `aria-invalid`. A small box still takes clicks in an area at least 24px wide and tall.

What you add: the text inside a Label, or an `aria-label` when no text shows; a group name for a set; and `required` on a box the form cannot do without. The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

Set app-wide Checkbox defaults with `ThemeProvider`'s `themeDefaults`. To change the checked color, set a [seed color](/docs/customization/css-variables#seed-colors): one color that replaces an appearance's colors. Here `--seed-accent` is set on a wrapper, so it also recolors other accent components inside it.

```tsx demo
<ThemeProvider themeDefaults={{ checkbox: { input: { lg: true } } }}>
  <Col style={{ '--seed-accent': '#9333ea' } as React.CSSProperties}>
    <Label row itemsCenter>
      <Checkbox defaultChecked/>
      I agree to the terms
    </Label>
  </Col>
</ThemeProvider>
```

## Frequently asked questions

### Do screen readers announce the indeterminate state?

Yes. Checkbox sets the native `indeterminate` property on its `<input>`, and browsers report a checkbox in that state as mixed, which screen readers announce as mixed or partly checked. The dash on screen is decorative. The `checked` value and what the form submits do not change, so a "Select all" box still needs `checked` and `onChange` from your own state, as in the [indeterminate example](#indeterminate-state).

### Can a Checkbox label contain a link?

Yes. A click on the link follows it and leaves the box as it is. A click anywhere else on the text toggles the box, as in the terms example under [Basic usage](#basic-usage). Keep the link text short and specific, because the whole Label text, the link included, becomes the accessible name of the checkbox.

### What does a Checkbox send with the form?

A checked Checkbox adds its `value` to the form data, or `"on"` when it has no `value`. An unchecked one adds no entry, so treat a missing name as false. Several checkboxes can share one `name`, and `formData.getAll(name)` returns every checked value. The [Forms](/docs/form-components/forms#values-of-checkbox-radiogroup-switch-and-select) page compares this with the other controls.
