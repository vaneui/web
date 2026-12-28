---
componentKey: label
importPath: 'import { Label } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/label/Label.tsx
since: 0.9.0
---

Label gives a form control its visible name and renders a native `<label>` element. It links no help text or error message to the control; [Field](/docs/form-components/field) adds both. Text that names no control, such as a hint under a heading, belongs in [Text](/docs/typography-components/text).

## Basic usage

A `Label` defaults to `sm` size and `inheritAppearance` appearance, so it picks up text color from its surroundings.

```tsx demo
<Label>Email address</Label>
```

## Label, Field or Text: naming a control

Label gives one control its visible name: the text above a field, or beside a Checkbox, Radio or Switch. For other text, use another component:

- A control that also needs help text or an error message: [Field](/docs/form-components/field), which links both to the control with `aria-describedby`.
- The question a set of radios answers: a Field around a [RadioGroup](/docs/form-components/radio), which names the group with `aria-labelledby`.
- A hint or a heading that names no control: [Text](/docs/typography-components/text) or [Title](/docs/typography-components/title).

## Sizes

Labels come in five sizes: `xs`, `sm` (default), `md`, `lg`, `xl`. The text is the size of a control's text: 12px at `xs`, 14px from `sm` to `lg` and 16px at `xl`, so a label matches the field it names while a larger field grows taller. Nested `Input` and `Checkbox` controls inherit the size.

```tsx demo
<Col>
  <Label xs>xs label <Input placeholder="xs input" /></Label>
  <Label>sm label (default) <Input placeholder="sm input" /></Label>
  <Label md>md label <Input placeholder="md input" /></Label>
  <Label lg>lg label <Input placeholder="lg input" /></Label>
  <Label xl>xl label <Input placeholder="xl input" /></Label>
</Col>
```

## Appearances

Labels default to `inheritAppearance`: they take their color from the surrounding text. Set an explicit appearance to override.

```tsx demo
<Row flexWrap>
  <Label>inheritAppearance label (default)</Label>
  <Label primary>primary label</Label>
  <Label accent>accent label</Label>
  <Label secondary>secondary label</Label>
  <Label tertiary>tertiary label</Label>
  <Label success>success label</Label>
  <Label danger>danger label</Label>
  <Label warning>warning label</Label>
  <Label info>info label</Label>
</Row>
```

## Variants

Label never paints a surface, so the variant only picks which color of the appearance the text is painted in. `outline`, the default, uses the appearance's own color. `filled` uses the "on this fill" color, for a label sitting on a filled surface of the same appearance. From `@vaneui/ui` 1.14.0, inside any filled component (a filled Card, Section, Alert, Row, Col or any other) an outline label takes the fill's text color, so it reads there with no extra prop. For a filled pill beside a field, reach for `Badge` or `Chip` instead.

```tsx demo
<Col>
  <Row flexWrap>
    <Label success>outline success</Label>
    <Label danger>outline danger</Label>
  </Row>
  <Card success filled wFit>
    <Label success filled>filled success, on a matching filled Card</Label>
  </Card>
</Col>
```

## States

### Disabled

`disabled` dims the label, and a Label containing a disabled control dims with it, so you only have to disable the field itself.

```tsx demo
<Col>
  <Label disabled>Explicitly disabled label</Label>
  <Label>
    Email
    <Input disabled placeholder="you@example.com" />
  </Label>
  <Label row itemsCenter>
    <Checkbox disabled />
    Subscribe to product updates
  </Label>
</Col>
```

The dimming applies once: a disabled control inside a dimmed Label is not faded a second time.

## With Input

A `Label` around an `Input` names it, and a click on the text focuses it, with no `htmlFor` or `id`.

```tsx demo
<Col noGap>
  <Label>
    Email
    <Input placeholder="you@example.com" />
  </Label>
</Col>
```

## With Checkbox

Place a `Checkbox` inside a `Label` so the label text expands the toggle's hit area. `Label` defaults to a stacked column layout, so add `row itemsCenter` to sit the checkbox inline with its text.

```tsx demo
<Label row itemsCenter>
  <Checkbox />
  Subscribe to product updates
</Label>
```

## htmlFor association

When the control lives outside the label, use the standard `htmlFor` attribute pointing at the input's `id`.

```tsx demo
<Col noGap>
  <Label htmlFor="username">Username</Label>
  <Input id="username" placeholder="Choose a username" />
</Col>
```

## Font weights

The default weight is `fontMedium`. Override with any weight prop from `fontThin` to `fontBlack`.

```tsx demo
<Col>
  <Label fontThin>thin weight</Label>
  <Label fontExtralight>extralight weight</Label>
  <Label fontLight>light weight</Label>
  <Label fontNormal>normal weight</Label>
  <Label>medium weight (default)</Label>
  <Label fontSemibold>semibold weight</Label>
  <Label fontBold>bold weight</Label>
  <Label fontExtrabold>extrabold weight</Label>
  <Label fontBlack>black weight</Label>
</Col>
```

## Text decorations

`underline`, `lineThrough` and `overline` set the text decoration.

```tsx demo
<Row flexWrap>
  <Label underline>underline text</Label>
  <Label lineThrough>lineThrough text</Label>
  <Label overline>overline text</Label>
</Row>
```

## Size propagation

When an `Input` or `Checkbox` is nested inside a `Label`, it automatically picks up the label's size. Set it once and everything scales together. Pass a size on the child to opt out for that one element. Text with inline `Code`, `Kbd`, `Mark`, `Link` or emphasis in a Label stays one sentence next to its control (from `@vaneui/ui` 1.13.0).

```tsx demo
<Col>
  <Label xl row itemsCenter>
    <Checkbox />
    Extra-large checkbox option
  </Label>
  <Label lg row itemsCenter>
    <Checkbox xs />
    Explicit <Code>xs</Code> checkbox overrides the <Code>lg</Code> label
  </Label>
</Col>
```

## Required and status

Use appearances to indicate field status: `danger` for errors, `success` for valid, `secondary` for hints.

```tsx demo
<Col>
  <Field label={<>Username <Text as="span" danger inheritSize aria-hidden>*</Text></>}>
    <Input placeholder="Choose a username" required />
  </Field>
  <Label success fontSemibold>
    Email verified
    <Input placeholder="verified@example.com" />
  </Label>
  <Text sm secondary>All fields marked with * are required.</Text>
</Col>
```

## Label do and don't

**Do:** put the control inside the Label, or point `htmlFor` at the control's `id`, so a click on the text reaches the control and the text becomes its name.

**Don't:** set a Label next to a control with neither. It looks like a label, but it names nothing and a click on it does nothing.

**Do:** write a short noun in sentence case ("Email", "Project name"), with the rule or an example in help text on a Field.

**Don't:** write Title Case ("Email Address"), or a whole instruction ("Please enter the email you use at work"), which a screen reader reads in full on every visit to the field.

**Do:** mark a required field with `required` on the control, and an asterisk hidden from screen readers that the form explains once, as in [Required and status](#required-and-status).

**Don't:** show that a field is required only by coloring its Label `danger`, which a reader with color vision loss does not see.

## Label keyboard and screen reader support

Label renders a native `<label>`. It takes no focus and handles no keys. A click on its text focuses the text field inside it, toggles the Checkbox or Switch, or selects the Radio, and its text is the accessible name of that control. Inline `Code`, `Kbd`, `Link` and emphasis stay part of that name.

`srOnly` on a Label that wraps its control hides only the text, so the control stays in view and keeps its name. `disabled` dims the text, and a Label around a disabled control dims with it. A Label links no help text or error: a screen reader hears those only through a [Field](/docs/form-components/field).

What you add: the association (the control inside the Label, or `htmlFor` and `id`), and text a user would recognize out of context. The [accessibility foundations](/docs/foundations/accessibility) list the checks for a whole screen.

## Frequently asked questions

### Which controls take their size from a Label?

`Input`, `Textarea`, `Select`, `Checkbox`, `Radio` and `Switch` inside a Label take the Label's size, which is `sm` unless you set another. From `@vaneui/ui` 1.14.0 the order is, strongest first: the control's own size prop, a size chosen on the Label (its prop, or a ThemeProvider default for the Label), the ThemeProvider default for the control, the Label's built-in `sm`, and the control's built-in size. So `themeDefaults={{ checkbox: { input: { lg: true } } }}` makes a Checkbox in a plain Label large, and `<Label xs>` still makes it small. Other children, such as a `Text` hint or a `Button`, keep their own sizes. A [Field](/docs/form-components/field#sizes) passes its size to the control inside it in the same way.

### How do I label a group of checkboxes?

A Label names one control, so a set of checkboxes needs a group name of its own. Wrap the set in a native `<fieldset>` with a `<legend>`, or in a `Col` with `role="group"` and `aria-labelledby` set to the id of the text that names the group. For one choice out of several, use a `RadioGroup` inside a [Field](/docs/form-components/field#radio-groups), which labels the group for you.

### Why does clicking a Label not focus my custom control?

A `<label>` passes its clicks and its text only to labelable native elements, such as `<input>`, `<select>`, `<textarea>` and `<button>`. A control built from a `div` with a role gets neither. Give that control `aria-labelledby` set to the Label's `id` for its name, and focus the control from the Label's `onClick` if a click on the text should reach it.
