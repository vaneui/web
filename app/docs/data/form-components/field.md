---
componentKey: field
importPath: 'import { Field } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/field/Field.tsx
since: 1.1.0
propsTables: Field=field.main, Label=field.label, Col=field.controlRow, Text=field.description
---

Use Field when a control has help text or an error message. A bare [Label](/docs/form-components/label) associates text with a control but links neither message to it, so a screen reader announces that the control is invalid and never says why. For a control that needs a visible name and nothing else, a Label is enough. Field renders a `<div>` that holds a `<label>`, the control, and the help and error text as `<p>` elements. For a whole form built from Fields, with validation, values and submit, see [Forms](/docs/form-components/forms).

## Basic usage

Field wires a control to its label, help text and error message. It generates one id, points the label at the control with `htmlFor`, and links the description and error with `aria-describedby`. Pass any control as the child. `disabled`, `required` and `readOnly` set on the Field reach the child control (and every `Radio` of a child `RadioGroup`); a prop set on the child itself wins. A disabled Field, or a disabled child control, also dims the label.

```tsx demo
<Field label="Email" description="We will never share it.">
  <Input type="email" placeholder="you@company.com"/>
</Field>
```

## Anatomy

A Field stacks a label, the control, the help text and the error message.

```anatomy
field
```

`Field` is the only component exported here. Its parts are set through the `field` theme node, as under [Customizing](#customizing). In the props tables, Label is the `field.label` part, Col is `field.controlRow` and Text is `field.description`. `field.error` takes the same props as the Text table, and is `danger` by default where the help text is `secondary`.

## Field, Label or Alert: where a field's text goes

Field is for one control with a label and help text, an error message or both, and for a group of radios or segments that needs one name. For other cases, use another component:

- A control that needs a visible name and nothing else: [Label](/docs/form-components/label).
- Several controls under one question, such as a set of checkboxes: a [Label](/docs/form-components/label#how-do-i-label-a-group-of-checkboxes) around each Checkbox and a `<fieldset>` with a `<legend>` around the set, since a Field publishes one id for one control.
- A message about the whole form, such as a failed save: an [Alert](/docs/basic-components/alert) above the form, with `invalid` on the Fields it concerns.

## Rendering the control

Field can render the control itself instead of wrapping one passed as a child. Pass `type` (a control kind such as `select`, or a native input type such as `email` or `date`) or one of six booleans: `textInput`, `textarea`, `select`, `checkbox`, `switch`, `radioGroup`. Naming none of them keeps the children mode above unchanged.

```tsx demo
<Col>
  <Field type="email" label="Email" description="We never share it." placeholder="you@company.com"/>
  <Field select label="Region" description="Sets your default currency.">
    <option>Cyprus</option>
    <option>Estonia</option>
    <option>Portugal</option>
  </Field>
</Col>
```

Children still reach the rendered control, so an `<option>` works with `select` and a `<Radio>` works with `radioGroup`, the same way they do when passed to a standalone `Select` or `RadioGroup`.

In this self-rendering mode, surface props (`appearance`, `variant`, `shape`, `border`, `ring`, `shadow`, `transparent`) route to the control rather than the wrapper, and native attributes such as `placeholder` or `defaultValue` go to the control too. Layout props and `className` stay on the wrapper, and `ref` points at the control. Field's own size still becomes the control's default, the same as in children mode.

```tsx demo
<Field type="text" filled secondary label="Name" description="Filled and secondary route to the input, not the wrapper."/>
```

Three details differ from passing the control as a child.

`onChange` is typed for whichever control Field might render, so its event target is the union of an input, a select and a textarea. Reading a property that only one of them has needs a cast:

```tsx
<Field checkbox label="Subscribe"
  onChange={(e) => setSubscribed((e.target as HTMLInputElement).checked)}/>
```

`ref` points at the rendered control for every kind. Before `@vaneui/ui` 1.6.0, the ref of a `checkbox` kind landed on the element wrapping the box, where a form library that reads `.checked` off the ref did not find it.

`className` stays on the wrapper, but `style` goes to the control, since only `className` and `as` are treated as wrapper props. Use `className` to size or place the whole field block.

## Checkbox and switch

`checkbox` and `switch` lay out inline: the control first, the label beside it, with the description and error below the row. Any explicit direction prop (`row`, `column`, `rowReverse` or `columnReverse`) drops the inline row and falls back to the plain stacked layout used by every other control.

```tsx demo
<Col>
  <Field checkbox label="Subscribe to the newsletter" description="One email a month."/>
  <Field switch label="Beta features"/>
</Col>
```

## Any control

Every form control reads the Field it sits in: `Input`, `Textarea`, `Select`, `Checkbox`, `Radio` and `Switch`.

```tsx demo
<Col>
  <Field label="Region" description="Sets your default currency.">
    <Select>
      <option>Cyprus</option>
      <option>Estonia</option>
      <option>Portugal</option>
    </Select>
  </Field>

  <Field label="Release notes" description="Markdown is supported.">
    <Textarea placeholder="What changed?"/>
  </Field>
</Col>
```

A control VaneUI does not ship, such as a plain `<input>`, a masked input or a date picker, joins a Field through `useFieldControlProps`. Spread its result on the control: it adds the Field's `id`, `aria-describedby`, `aria-invalid`, `required`, `disabled` and `readOnly`. The control's own props win, and outside a Field the props come back unchanged. The hook needs `@vaneui/ui` 1.6.0 or later.

```tsx
import { Field, useFieldControlProps } from '@vaneui/ui';

function DateInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="date" {...useFieldControlProps(props)} />;
}

<Field label="Start date" description="The first day of the booking.">
  <DateInput />
</Field>
```

## Radio groups

An element with `role="radiogroup"` is not a labelable element, so Field labels it by reference with `aria-labelledby` instead of `htmlFor`, and leaves the individual radios alone.

```tsx demo
<Field label="Billing period" description="Change it any time.">
  <RadioGroup name="billing" defaultValue="yearly">
    <Label row itemsCenter><Radio value="monthly"/> Monthly</Label>
    <Label row itemsCenter><Radio value="yearly"/> Yearly</Label>
  </RadioGroup>
</Field>
```

State set on the Field reaches every radio in the group, whether the group is a child or rendered with `radioGroup`: `disabled`, `readOnly` and `required` pass through, and an `error` or `invalid` marks each radio invalid. `RadioGroup` takes the same props itself (see [Radio](/docs/form-components/radio)).

```tsx demo
<Field disabled label="Billing period" description="Locked by your plan.">
  <RadioGroup name="billing-locked" defaultValue="yearly">
    <Label row itemsCenter><Radio value="monthly"/> Monthly</Label>
    <Label row itemsCenter><Radio value="yearly"/> Yearly</Label>
  </RadioGroup>
</Field>
```

## Sizes

Field's size sets the whole block: the label and the control both take it, and the label, help and error text match the control's text at every size (12px at `xs`, 14px from `sm` to `lg`, 16px at `xl`), so a larger Field grows taller, not louder. The help and error text are in the secondary color, with 6px between the label and the control at the default `sm`, the same gap as a `Label`. You set it once. From `@vaneui/ui` 1.14.0 the order is, strongest first: the control's own size prop, a size chosen on the Field (its prop, or a ThemeProvider default for the Field), the ThemeProvider default for the control, the Field's built-in `sm`, and the control's built-in size.

```tsx demo
<Col>
  <Field xs label="Extra small">
    <Input placeholder="xs"/>
  </Field>
  <Field label="Small (default)">
    <Input placeholder="sm"/>
  </Field>
  <Field md label="Medium">
    <Input placeholder="md"/>
  </Field>
  <Field lg label="Large">
    <Input placeholder="lg"/>
  </Field>
  <Field xl label="Extra large">
    <Input placeholder="xl"/>
  </Field>
</Col>
```

## Appearances, variants and shapes

Field is a layout wrapper, so it takes the same surface props as `Col`: it paints nothing by default (`sharp`, `outline`, no padding), and an appearance only shows once you give it a surface with `filled` or `border`. A surface can mark a field block that needs attention without changing the control inside it.

```tsx demo
<Col>
  <Field label="Default" description="No surface of its own.">
    <Input placeholder="you@company.com"/>
  </Field>
  <Field rounded border danger padding label="Bordered danger" description="A border plus an appearance.">
    <Input placeholder="you@company.com"/>
  </Field>
  <Field rounded filled secondary padding label="Filled secondary" description="A surface plus an appearance.">
    <Input placeholder="you@company.com"/>
  </Field>
</Col>
```

### On a dark surface

A field's label, help text and error read off the surface they sit on, so putting the block on a filled `Card` or `Row` carries all three with it instead of leaving them in the colors they pin for a light page. `filled` on a self-rendering Field routes to the control, as every surface prop does.

```tsx demo
<Card filled>
  <Field label="Display name" description="Visible to your team.">
    <Input defaultValue="alex.rivera"/>
  </Field>
  <Field textInput filled secondary label="Recovery email" error="Enter a valid address." defaultValue="alex@"/>
</Card>
```

The control keeps its danger line and, on an `Input`, its alert icon, so the error is still marked where it happened. The line reaches 3:1 against the field's own background on every surface. Where the plain danger red would fall short, the field draws another tone, such as a lighter one for an outline field on a filled surface in the dark scheme.

## States

### Error state

Passing `error` renders the message and marks the control invalid, so the danger cue and the message can never disagree. With a message you do not set `invalid` yourself.

```tsx demo
<Col>
  <Field label="Display name" error="This name is already taken.">
    <Input defaultValue="alex.rivera"/>
  </Field>

  <Field
    label="Password"
    description="At least 12 characters."
    error="Too short."
  >
    <Input type="password" defaultValue="short"/>
  </Field>
</Col>
```

When both `description` and `error` are present, the control is described by both, in that order.

An empty string for `error` or `description` means no message, so `error={errors.email ?? ''}` leaves the field valid. This needs `@vaneui/ui` 1.6.0 or later: before that, `error=""` marked the control invalid.

An invalid control gets a danger border and ring plus `aria-invalid="true"`, and on `Input` a trailing alert icon, so the state is never signalled by color alone.

A control the user has left invalid takes the danger border and ring on its own through `:user-invalid`, without `error` or `invalid`: an emptied `required` field, a wrong `type`, or any invalid field after a submit attempt. An untouched field keeps its look. This applies to Input, Textarea, Select, Checkbox, Radio and Switch from `@vaneui/ui` 1.8.6. The stylesheet adds no `aria-invalid` and no error icon, so a screen reader hears nothing until you pass an `error` or `invalid`. [Forms](/docs/form-components/forms#danger-look-for-fields-the-user-left-invalid) shows an example.

### Invalid without a message

Set `invalid` on the Field when the control is invalid but the reason is reported elsewhere, such as a cross-field check or a server error shown in a banner. The control gets the same danger cue and `aria-invalid` as with an `error`, and no message element is rendered. `error={true}` does the same. The `invalid` prop needs `@vaneui/ui` 1.5.0 or later.

```tsx demo
<Col>
  <Text sm danger>The end date is before the start date.</Text>
  <Row mobileStack>
    <Field label="Start" invalid>
      <Input type="date" defaultValue="2026-11-20"/>
    </Field>
    <Field label="End" invalid>
      <Input type="date" defaultValue="2026-11-10"/>
    </Field>
  </Row>
</Col>
```

## Bringing your own id

If the control already carries an `id`, Field adopts it rather than generating one, so the label still points at the right element. This suits form libraries that own the id.

```tsx demo
<Field label="Coupon code" description="Case sensitive.">
  <Input id="coupon" defaultValue="LAUNCH25"/>
</Field>
```

## Other props

Field takes these besides the boolean props. A self-rendering Field also passes native attributes, such as `placeholder`, to its control.

| Prop | Default | Description |
|------|---------|-------------|
| `label` |  | Text of the label |
| `description` |  | Help text under the control. An empty string renders nothing |
| `error` |  | Error message; marks the control invalid. `true` marks it without a message, and an empty string means no error |
| `type` |  | Control the Field renders: `select`, `textarea`, `checkbox`, `switch`, `radioGroup`, or a native input type such as `email` or `date`. Leave it out to pass the control as a child |
| `prefix` |  | Content before the text of a rendered `Input` or `Select` |
| `suffix` |  | Content after the text of a rendered `Input` |

## Field do and don't

**Do:** put a rule the user must follow in `description`, before they type ("At least 12 characters"), so they do not learn it from an error.

**Don't:** keep the rule back until the error message, which makes the user fail once to find it.

**Do:** write an error that says how to fix the value, reusing the label's words, and show it after the user leaves the field or submits.

```tsx demo
<Field label="Email" error="Enter an email address like name@company.com.">
  <Input type="email" defaultValue="maya.okafor"/>
</Field>
```

**Don't:** write "Invalid input" or blame the user, or show the error while they are still typing the first characters.

```tsx
<Field label="Email" error="Invalid input">
  <Input type="email" defaultValue="maya.okafor"/>
</Field>
```

**Do:** keep help text to one short sentence that adds what the label does not say.

**Don't:** repeat the label in the help text ("Email: your email"), which a screen reader then reads twice.

## Field keyboard and screen reader support

Field renders a `<div>` with a `<label>`, the control, and `<p>` elements for the help text and the error. It takes no focus and handles no keys; the control inside keeps its own.

What Field does for you:

- It points the label at the control with `htmlFor`, or names a RadioGroup or SegmentedControl with `aria-labelledby`, since a group is not a labelable element.
- It links the help text and the error to the control with `aria-describedby`, in that order, so a screen reader reads the label, the control, then both messages.
- An `error` or `invalid` sets `aria-invalid="true"` on the control, and `disabled`, `required` and `readOnly` reach it.

The error is not a live region, so a screen reader reads it when focus is on the control: after a failed submit, move focus to the first invalid control, as [Why isn't the error message read out when it appears?](#why-isn-t-the-error-message-read-out-when-it-appears) shows. What you add: a `label` on every Field, and `useFieldControlProps` on a control VaneUI does not ship. The [accessibility foundations](/docs/foundations/accessibility) list the checks for a whole screen.

## Customizing

Set app-wide Field defaults with `ThemeProvider`'s `themeDefaults`. The `field` node has a slot for each part: `main`, `label`, `controlRow`, `description` and `error`. A size on `main` reaches the label, the control and the messages.

```tsx demo
<ThemeProvider themeDefaults={{
  field: { main: { md: true } },
}}>
  <Field label="Email" description="Every Field in this provider is md">
    <Input type="email" />
  </Field>
</ThemeProvider>
```

## Frequently asked questions

### How do I mark a field as required with an asterisk?

Field draws no required marker of its own; one is [planned on the Roadmap](/docs/reference/roadmap#planned-additions-to-current-components). Put the asterisk in the `label`, for example `label={<>Email <Text as="span" danger inheritSize aria-hidden>*</Text></>}`, as on the [Label](/docs/form-components/label#required-and-status) page. `aria-hidden` keeps screen readers from reading the symbol, since `required` on the Field already makes the control announce itself as required.

### Can one Field hold two controls?

No. A Field publishes one id, and every VaneUI control inside it takes that id, so two inputs would share it and the label would point at the first one only. Give each control its own Field, or use a [RadioGroup](/docs/form-components/radio) for a set of options. A Button next to the control, such as a password toggle, is fine: buttons do not read the Field.

### Why isn't the error message read out when it appears?

The message is a `<p>` linked to the control with `aria-describedby`, not a live region, so a screen reader reads it while focus is on the control. An error set on blur is therefore heard when the user comes back to the field. After a failed submit, move focus to the first invalid control, as the example in [Forms](/docs/form-components/forms#showing-errors-with-the-field-error-prop) does.
