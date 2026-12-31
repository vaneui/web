---
componentKey: field
importPath: 'import { Field } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/field/Field.tsx
since: 1.1.0
propsTables: Field=field.main
---

Use Field when a control has help text or an error message. It connects both to the control, so a screen reader reads them with it. A bare [Label](/docs/form-components/label) does not. For a control that needs only a visible name, a Label is enough. For a whole form with validation and submit, see [Forms](/docs/form-components/forms).

## Basic usage

Pass the control as the child, and the text in `label`, `description` and `error`. Field creates the ids and links them for you. `disabled`, `required` and `readOnly` on the Field reach the control, and a prop on the control itself wins. A disabled Field or control also dims the label.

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

`Field` is one component. You set its parts through the theme, as under [Customizing](#customizing).

## Field, Label or Alert: where a field's text goes

Field is for one control with a label and help text, an error message or both, and for a group of radios or segments that needs one name. For other cases, use another component:

- A control that needs a visible name and nothing else: [Label](/docs/form-components/label).
- Several controls under one question, such as a set of checkboxes: a [Label](/docs/form-components/label#how-do-i-label-a-group-of-checkboxes) around each Checkbox and a `<fieldset>` with a `<legend>` around the set, since a Field serves one control.
- A message about the whole form, such as a failed save: an [Alert](/docs/basic-components/alert) above the form, with `invalid` on the Fields it concerns.

## Rendering the control

Field can also render the control, so you do not write a child. Pass `type`, either a control such as `select` or an input type such as `email` or `date`. Or pass one of these booleans: `textInput`, `textarea`, `select`, `checkbox`, `switch`, `radioGroup`.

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

Children go to that control: `<option>` elements to a `select`, `<Radio>` elements to a `radioGroup`.

When Field renders the control, color, variant and shape props (`success`, `filled`, `pill`) style the control, not the Field. So do `border`, `shadow` and `transparent`. Attributes such as `placeholder` or `defaultValue` go to the control too. Layout props and `className` stay on the Field. The Field's size still sets the control's size.

```tsx demo
<Field type="text" filled secondary label="Name" description="Filled and secondary style the input, not the Field."/>
```

Three details differ from passing the control as a child.

`onChange` is typed for every control Field can render. To read a property that only one of them has, cast the event target:

```tsx
<Field checkbox label="Subscribe"
  onChange={(e) => setSubscribed((e.target as HTMLInputElement).checked)}/>
```

`ref` points at the control, so a form library can read its value.

`style` goes to the control. To size or place the whole field, use `className`.

## Checkbox and switch

With `checkbox` or `switch`, the label sits beside the control, and the help and error text go below. A direction prop (`row`, `column`, `rowReverse` or `columnReverse`) stacks them like other fields instead.

```tsx demo
<Col>
  <Field checkbox label="Subscribe to the newsletter" description="One email a month."/>
  <Field switch label="Beta features"/>
</Col>
```

## Any control

Every form control reads the Field around it: `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `RadioGroup` and `SegmentedControl`.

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

To connect your own control, such as a plain `<input>` or a date picker, use `useFieldControlProps`. Spread its result on the control. It adds the Field's `id`, `aria-describedby`, `aria-invalid`, `required`, `disabled` and `readOnly`. The control's own props win, and outside a Field the props come back unchanged.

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

Around a `RadioGroup`, the Field's `label` names the whole group. Each radio keeps its own Label.

```tsx demo
<Field label="Billing period" description="Change it any time.">
  <RadioGroup name="billing" defaultValue="yearly">
    <Label row itemsCenter><Radio value="monthly"/> Monthly</Label>
    <Label row itemsCenter><Radio value="yearly"/> Yearly</Label>
  </RadioGroup>
</Field>
```

`disabled`, `readOnly` and `required` on the Field reach every radio. An `error` or `invalid` marks each radio invalid. `RadioGroup` takes the same props itself (see [Radio](/docs/form-components/radio)).

```tsx demo
<Field disabled label="Billing period" description="Locked by your plan.">
  <RadioGroup name="billing-locked" defaultValue="yearly">
    <Label row itemsCenter><Radio value="monthly"/> Monthly</Label>
    <Label row itemsCenter><Radio value="yearly"/> Yearly</Label>
  </RadioGroup>
</Field>
```

## Sizes

Set the size once, on the Field: the label, the control and the messages follow it. The default is `sm`. The text is the same size at `sm`, `md` and `lg`, so those differ mostly in height and spacing.

When sizes are set in several places, the first of these wins:

1. The control's own size prop.
2. The Field's size prop, or a `ThemeProvider` default for Field.
3. A `ThemeProvider` default for the control.
4. The built-in `sm` of Field.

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

With a control passed as a child, Field takes the same look props as `Col`. It has no background or border by default, so an appearance shows only with `filled` or `border`. Use this to mark a field that needs attention without changing the control.

```tsx demo
<Col>
  <Field label="Default" description="No background or border of its own.">
    <Input placeholder="you@company.com"/>
  </Field>
  <Field rounded border danger padding label="Bordered danger" description="A border plus an appearance.">
    <Input placeholder="you@company.com"/>
  </Field>
  <Field rounded filled secondary padding label="Filled secondary" description="A background plus an appearance.">
    <Input placeholder="you@company.com"/>
  </Field>
</Col>
```

### Inside a filled Card or Row

On a filled `Card` or `Row`, the label, help text and error change color to stay readable. When Field renders the control, `filled` on the Field fills the control.

```tsx demo
<Card filled>
  <Field label="Display name" description="Visible to your team.">
    <Input defaultValue="alex.rivera"/>
  </Field>
  <Field textInput filled secondary label="Recovery email" error="Enter a valid address." defaultValue="alex@"/>
</Card>
```

The control keeps its danger border and, on an `Input`, its alert icon. The border stays visible on every background.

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

An empty string for `error` or `description` means no message, so `error={errors.email ?? ''}` leaves the field valid.

An invalid control gets a red border and ring and `aria-invalid="true"`. An `Input` also gets an alert icon. Pass a message as `error`, so the state does not depend on color alone.

A control also turns red on its own when the user leaves it with a value the browser rejects, such as an empty `required` field. That adds no `aria-invalid`, so screen readers hear nothing until you pass `error` or `invalid`. [Forms](/docs/form-components/forms#danger-look-for-fields-the-user-left-invalid) shows an example.

### Invalid without a message

Set `invalid` on the Field when the control is invalid but the reason is reported elsewhere, such as a cross-field check or a server error shown in a banner. The control gets the same danger cue and `aria-invalid` as with an `error`, and no message element is rendered. `error={true}` does the same.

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

Field takes these besides the styling props. When Field renders the control, native attributes such as `placeholder` go to it too.

| Prop | Default | Description |
|------|---------|-------------|
| `label` |  | Text of the label |
| `description` |  | Help text under the control. An empty string renders nothing |
| `error` |  | Error message; marks the control invalid. `true` marks it without a message, and an empty string means no error |
| `type` |  | Control the Field renders: `select`, `textarea`, `checkbox`, `switch`, `radioGroup`, or a native input type such as `email` or `date`. Leave it out to pass the control as a child |
| `prefix` |  | Content before the text of a rendered `Input` or `Select` |
| `suffix` |  | Content after the text of a rendered `Input` |
| `invalid` | `false` | Marks the control invalid without a message |
| `disabled` | `false` | Goes to the control inside, and dims the label |
| `required` | `false` | Goes to the control inside |
| `readOnly` | `false` | Goes to the control inside |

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

The error is not a live region, so a screen reader reads it when focus is on the control: after a failed submit, move focus to the first invalid control, as [Why isn't the error message read out when it appears?](#why-isn-t-the-error-message-read-out-when-it-appears) shows. What you add: a `label` on every Field, and `useFieldControlProps` on a control VaneUI does not ship. The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

Set app-wide Field defaults with `ThemeProvider`'s `themeDefaults`. The `field` node has a slot for each part:

- `main`: the Field itself. A size here reaches the label, the control and the messages.
- `label`: the label.
- `controlRow`: the row that holds a checkbox or switch and its label.
- `description`: the help text, `secondary` by default.
- `error`: the error message, `danger` by default.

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

Field draws no required marker of its own; one is [planned on the Roadmap](/docs/reference/roadmap#planned-additions-to-current-components). Put the asterisk in the `label`, for example `label={<>Email <Text as="span" danger inheritSize aria-hidden>*</Text></>}`, as on the [Label](/docs/form-components/label#required-fields) page. `aria-hidden` keeps screen readers from reading the symbol, since `required` on the Field already makes the control announce itself as required.

### Can one Field hold two controls?

No. Every VaneUI control inside a Field takes the same id, so the label would point at the first one only. Give each control its own Field, or use a [RadioGroup](/docs/form-components/radio) for a set of options. A Button next to the control, such as a password toggle, is fine: buttons do not read the Field.

### Why isn't the error message read out when it appears?

The message is a `<p>` linked to the control with `aria-describedby`, not a live region, so a screen reader reads it while focus is on the control. An error set on blur is therefore heard when the user comes back to the field. After a failed submit, move focus to the first invalid control, as the example in [Forms](/docs/form-components/forms#showing-errors-with-the-field-error-prop) does.
