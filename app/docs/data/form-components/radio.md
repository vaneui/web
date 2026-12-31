---
componentKey: radio
importPath: 'import { Radio, RadioGroup } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/radio/Radio.tsx
since: 1.1.0
propsTables: Radio=radio.input, RadioGroup=radioGroup
---

Radio fits a short set of choices that should all stay visible. Each one is a native `<input type="radio">`, so the browser moves the selection with the arrow keys inside a group. RadioGroup takes `value`, `defaultValue` and `onChange` for the whole set and matches each option by its `value` prop. For a long list, use a [Select](/docs/form-components/select); for a few short options shown side by side, such as a filter, use a [SegmentedControl](/docs/form-components/segmented-control); when more than one option can be on, use [Checkbox](/docs/form-components/checkbox).

## Basic usage

Wrap the options in a `RadioGroup`, and put each Radio in a [Label](/docs/form-components/label) with its text.

```tsx demo
<RadioGroup name="plan" defaultValue="pro">
  <Label row itemsCenter><Radio value="free"/> Free</Label>
  <Label row itemsCenter><Radio value="pro"/> Pro</Label>
  <Label row itemsCenter><Radio value="team"/> Team</Label>
</RadioGroup>
```

`RadioGroup` renders `role="radiogroup"` and generates a shared `name` when you do not pass one, so selecting one Radio clears the others.

## Radio, SegmentedControl or Select: one choice from a set

Radio is for one choice from two to about five options that should all stay visible, above all when an option needs a longer label or a line of description. For other choices, use another control:

- A long list, or one that grows, such as countries: [Select](/docs/form-components/select).
- A few short options side by side that change the view at once, such as a filter: [SegmentedControl](/docs/form-components/segmented-control).
- More than one option on at a time, or a single yes or no: [Checkbox](/docs/form-components/checkbox), since a lone Radio cannot be turned off again.

## With a group label

Inside a `Field`, the group is labelled by reference with `aria-labelledby`, because a radiogroup cannot be the target of `htmlFor`.

```tsx demo
<Field label="Billing period" description="Change it any time.">
  <RadioGroup name="billing" defaultValue="yearly">
    <Label row itemsCenter><Radio value="monthly"/> Monthly</Label>
    <Label row itemsCenter><Radio value="yearly"/> Yearly, two months free</Label>
  </RadioGroup>
</Field>
```

## Sizes

A Radio takes the size of the Label around it, `sm` by default. On its own it is `md`.

| Size | `xs` | `sm` | `md` | `lg` | `xl` |
|------|------|------|------|------|------|
| Circle | 14px | 15px | 16px | 18px | 20px |

```tsx demo
<Col>
  <Label row itemsCenter xs><Radio name="s-xs" defaultChecked/> Extra small</Label>
  <Label row itemsCenter><Radio name="s-sm" defaultChecked/> Small (the Label's default)</Label>
  <Label row itemsCenter md><Radio name="s-md" defaultChecked/> Medium</Label>
  <Label row itemsCenter lg><Radio name="s-lg" defaultChecked/> Large</Label>
  <Label row itemsCenter xl><Radio name="s-xl" defaultChecked/> Extra large</Label>
</Col>
```

### Explicit size on the control

The Radio takes its own size prop, which wins over the size inherited from the Label.

```tsx demo
<Row flexWrap>
  <Label row itemsCenter lg><Radio xs name="sz-a" defaultChecked/> xs dot, lg label</Label>
  <Label row itemsCenter lg><Radio name="sz-b" defaultChecked/> inherited lg</Label>
  <Label row itemsCenter lg><Radio xl name="sz-c" defaultChecked/> xl dot, lg label</Label>
</Row>
```

## Appearances

Radio takes the same appearance props as Checkbox: the appearance colors the circle's border, the selected fill and the focus ring. A selected Radio is blue (`accent`) by default, and an unselected one keeps a neutral border. Set it on the `Label` too when you want the text to match.

```tsx demo
<Row flexWrap>
  <Label row itemsCenter><Radio name="a-default" defaultChecked/> accent (default)</Label>
  <Label row itemsCenter><Radio primary name="a-primary" defaultChecked/> primary</Label>
  <Label row itemsCenter secondary><Radio secondary name="a-secondary" defaultChecked/> secondary</Label>
  <Label row itemsCenter tertiary><Radio tertiary name="a-tertiary" defaultChecked/> tertiary</Label>
  <Label row itemsCenter success><Radio success name="a-success" defaultChecked/> success</Label>
  <Label row itemsCenter danger><Radio danger name="a-danger" defaultChecked/> danger</Label>
  <Label row itemsCenter warning><Radio warning name="a-warning" defaultChecked/> warning</Label>
  <Label row itemsCenter info><Radio info name="a-info" defaultChecked/> info</Label>
</Row>
```

## Variants

Radio is `filled` by default: the circle fills with the appearance color (`accent` by default) when selected. `outline` and `ghost` look the same here. Both keep the circle unfilled and draw its border and dot in the appearance color.

```tsx demo
<Row flexWrap>
  <Label row itemsCenter><Radio name="v-filled" defaultChecked/> filled, the default</Label>
  <Label row itemsCenter><Radio outline name="v-outline" defaultChecked/> outline</Label>
  <Label row itemsCenter><Radio ghost name="v-ghost" defaultChecked/> ghost</Label>
</Row>
```

## Shapes

Radio is `pill` by default, which is what distinguishes it from a Checkbox at a glance. `squircle`, `rounded` and `sharp` are available, but a square radio reads as a checkbox, so reach for them only when the surrounding design demands it.

```tsx demo
<Row flexWrap>
  <Label row itemsCenter><Radio name="sh-pill" defaultChecked/> pill, the default</Label>
  <Label row itemsCenter><Radio squircle name="sh-squircle" defaultChecked/> squircle</Label>
  <Label row itemsCenter><Radio rounded name="sh-rounded" defaultChecked/> rounded</Label>
  <Label row itemsCenter><Radio sharp name="sh-sharp" defaultChecked/> sharp</Label>
</Row>
```

## States

```tsx demo
<RadioGroup name="states" defaultValue="on">
  <Label row itemsCenter><Radio value="off"/> Unselected</Label>
  <Label row itemsCenter><Radio value="on"/> Selected</Label>
  <Label row itemsCenter><Radio value="no" disabled/> Disabled</Label>
</RadioGroup>
```

### Group state props

`RadioGroup` takes `disabled`, `readOnly`, `required` and `invalid`. Each one reaches every `Radio` in the group, and a `Radio`'s own prop wins. The group element also gets the matching `aria-disabled`, `aria-readonly`, `aria-required` and `aria-invalid` attributes.

```tsx demo
<Row flexWrap itemsStart>
  <Col>
    <Text sm secondary>disabled</Text>
    <RadioGroup name="group-disabled" disabled defaultValue="free">
      <Label row itemsCenter><Radio value="free"/> Free</Label>
      <Label row itemsCenter><Radio value="pro"/> Pro</Label>
      <Label row itemsCenter><Radio value="team" disabled={false}/> Team, enabled</Label>
    </RadioGroup>
  </Col>
  <Col>
    <Text sm secondary>readOnly</Text>
    <RadioGroup name="group-readonly" readOnly defaultValue="pro">
      <Label row itemsCenter><Radio value="free"/> Free</Label>
      <Label row itemsCenter><Radio value="pro"/> Pro</Label>
    </RadioGroup>
  </Col>
  <Col>
    <Text sm secondary>invalid</Text>
    <RadioGroup name="group-invalid" invalid>
      <Label row itemsCenter><Radio value="free"/> Free</Label>
      <Label row itemsCenter><Radio value="pro"/> Pro</Label>
    </RadioGroup>
  </Col>
</Row>
```

Inside a [Field](/docs/form-components/field), the Field's own `disabled`, `readOnly`, `required` and `error` reach the group the same way.

## Other props

`RadioGroup` takes these besides the boolean props. A `Radio` takes the attributes of a native radio input, and its `value` is what the group matches.

| Prop | Default | Description |
|------|---------|-------------|
| `value` |  | Value of the selected Radio. Makes the group controlled, so pair it with `onChange` |
| `defaultValue` |  | Value of the Radio selected at first, for an uncontrolled group |
| `onChange` |  | Fires when any Radio in the group changes, with `event.target.value` set to its value |
| `name` | generated | Name shared by the Radios, and the key the value is submitted under |

## Radio do and don't

**Do:** wrap the options in a RadioGroup with a group label, such as a Field's `label`, so a screen reader reads the question with each option.

```tsx demo
<Field label="Delivery speed">
  <RadioGroup name="delivery" defaultValue="standard">
    <Label row itemsCenter><Radio value="standard"/> Standard, 3 to 5 days</Label>
    <Label row itemsCenter><Radio value="express"/> Express, next working day</Label>
  </RadioGroup>
</Field>
```

**Don't:** set loose radios under a plain Text. A screen reader hears "Standard, radio button" with no question, and the set has no group to describe or mark invalid.

```tsx
<Col>
  <Text>Delivery speed</Text>
  <Label row itemsCenter><Radio name="delivery" value="standard"/> Standard</Label>
  <Label row itemsCenter><Radio name="delivery" value="express"/> Express</Label>
</Col>
```

**Do:** select a default when one option is the common or safe choice, and order the options in a way the reader expects, such as by speed or price.

**Don't:** preselect an option that costs money or shares data, which a user can submit without noticing.

**Do:** keep option labels short, parallel and in sentence case ("Monthly", "Yearly").

**Don't:** mix a noun with a sentence ("Monthly", "I want to pay once a year"), which makes the options hard to compare.

## Radio keyboard and screen reader support

Each Radio is a native `<input type="radio">` under a styled circle, and the dot is decoration (`aria-hidden`). RadioGroup renders `role="radiogroup"` and sets `aria-disabled`, `aria-readonly`, `aria-required` and `aria-invalid` on the group from its props or the Field around it. A screen reader announces the group's name, then each option's text, "radio button", its position and whether it is selected.

| Key | Action |
|-----|--------|
| Tab | Moves focus to the selected option, or to the first one when none is selected, and on out of the group |
| Arrow keys | Move to the next or previous option and select it, skipping disabled options |
| Space | Selects the focused option |

A Radio shows a focus ring from the keyboard. `readOnly` cancels the click that a pointer or an arrow key sends, so the selection stays. A small Radio still takes clicks in an area at least 24px wide and tall.

What you add: a group name (a Field label, or `aria-label` or `aria-labelledby` on the RadioGroup), a text inside each option's Label, and a `name` in a form that is submitted. The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

Set app-wide defaults with `ThemeProvider`'s `themeDefaults`. The circle is `radio.input`, and `RadioGroup` has its own `radioGroup` node.

```tsx demo
<ThemeProvider themeDefaults={{
  radio: { input: { lg: true } },
  radioGroup: { row: true },
}}>
  <RadioGroup name="themed-plan" defaultValue="pro" aria-label="Plan">
    <Label row itemsCenter><Radio value="free"/> Free</Label>
    <Label row itemsCenter><Radio value="pro"/> Pro</Label>
  </RadioGroup>
</ThemeProvider>
```

## Frequently asked questions

### How do I lay out radio options in a row?

Add `row` to the RadioGroup. It is a flex column by default and takes the layout props of a `Col`, so `<RadioGroup row flexWrap>` puts the options side by side and wraps them on a narrow screen, and `mobileStack` returns them to a column below 768px. The arrow keys move the selection in either layout.

### How do I let the user clear a radio selection?

Give the group a way back, because a native radio cannot be unchecked by clicking it again. Add an option such as "None" with its own `value`, or a reset button. In a controlled group, set `value` to an empty string: no Radio matches it, so none is checked. In an uncontrolled form, a `type="reset"` button restores the group's `defaultValue`.

### How do I build a color picker from radios?

Pass `srOnly` to each Radio and put it inside the label that draws the swatch, such as `<Col as="label" cursorPointer>`. `srOnly` hides the whole control and keeps its input in the tab order, so the arrow keys still move the choice. Give the label an outline on `:has(:checked)` and `:has(:focus-visible)` so the choice and the keyboard focus still show. Checkbox and Switch take `srOnly` the same way.

### Can I use Radio without a RadioGroup?

Yes. Radios that share a `name` exclude each other in the browser. You then handle the group's name, value and label yourself, and a [Field](/docs/form-components/field#radio-groups) cannot label them as a group. Use RadioGroup for any set a user fills in.
