---
componentKey: switch
importPath: 'import { Switch } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/switch/Switch.tsx
since: 1.1.0
---

Switch takes the same `checked`, `defaultChecked`, `onChange`, `name` and `readOnly` props as [Checkbox](/docs/form-components/checkbox), so choosing between the two comes down to when the change applies. Its knob is decorative markup marked `aria-hidden`. Pass `switch` to a [Field](/docs/form-components/field) to render a Switch with its label beside it.

## Basic usage

Switch toggles a setting that takes effect immediately. It renders a real checkbox input with `role="switch"`, so it is operable with the keyboard and announced correctly.

```tsx demo
<Label row itemsCenter>
  <Switch defaultChecked/>
  Email notifications
</Label>
```

## Switch or Checkbox: when the change applies

Switch turns one setting on or off, and the setting takes effect the moment it flips, such as notifications or a compact layout. For other choices, use another control:

- A choice that waits for a Save or Submit button, such as accepting terms: [Checkbox](/docs/form-components/checkbox).
- Several items picked from a list: a group of [Checkbox](/docs/form-components/checkbox) controls.
- Two named options that are not on and off, such as monthly or yearly billing: [SegmentedControl](/docs/form-components/segmented-control) or a [Radio](/docs/form-components/radio) group.

## Sizes

A Switch inside a Label inherits the Label's size, so set it once.

```tsx demo
<Col>
  <Label row itemsCenter xs><Switch defaultChecked/> Extra small</Label>
  <Label row itemsCenter><Switch defaultChecked/> Small (default)</Label>
  <Label row itemsCenter md><Switch defaultChecked/> Medium</Label>
  <Label row itemsCenter lg><Switch defaultChecked/> Large</Label>
  <Label row itemsCenter xl><Switch defaultChecked/> Extra large</Label>
</Col>
```

### Explicit size on the control

The Switch takes its own size prop, which wins over the size inherited from the Label.

```tsx demo
<Col>
  <Label row itemsCenter lg><Switch xs defaultChecked/> xs track, lg label</Label>
  <Label row itemsCenter lg><Switch defaultChecked/> inherited lg</Label>
  <Label row itemsCenter lg><Switch xl defaultChecked/> xl track, lg label</Label>
</Col>
```

## Appearances

The appearance colors the track when the switch is on, and the focus ring. A Switch is blue (`accent`) by default. A filled Switch that is off is a gray track with a white knob, and the track is 32x18px on its own (`md`) and about 28x16px inside a `Label` (`sm`).

```tsx demo
<Row flexWrap>
  <Label row itemsCenter><Switch defaultChecked/> accent (default)</Label>
  <Label row itemsCenter primary><Switch primary defaultChecked/> primary</Label>
  <Label row itemsCenter secondary><Switch secondary defaultChecked/> secondary</Label>
  <Label row itemsCenter tertiary><Switch tertiary defaultChecked/> tertiary</Label>
  <Label row itemsCenter success><Switch success defaultChecked/> success</Label>
  <Label row itemsCenter danger><Switch danger defaultChecked/> danger</Label>
  <Label row itemsCenter warning><Switch warning defaultChecked/> warning</Label>
  <Label row itemsCenter info><Switch info defaultChecked/> info</Label>
</Row>
```

## Variants

Switch is `filled` by default: the track fills with the appearance color when on. `outline` and `ghost` look the same here: both keep the track unfilled and draw its border and the knob in the appearance color when on.

```tsx demo
<Col>
  <Label row itemsCenter><Switch defaultChecked/> filled, the default</Label>
  <Label row itemsCenter><Switch outline defaultChecked/> outline</Label>
  <Label row itemsCenter><Switch ghost defaultChecked/> ghost</Label>
</Col>
```

## Shapes

Switch is `pill` by default. The shape applies to the track and the knob together: the knob's corner radius insets from the track's by the track padding, so the two stay concentric instead of a round knob sitting in a square track.

```tsx demo
<Col>
  <Label row itemsCenter><Switch defaultChecked/> pill, the default</Label>
  <Label row itemsCenter><Switch rounded defaultChecked/> rounded</Label>
  <Label row itemsCenter><Switch sharp defaultChecked/> sharp</Label>
</Col>
```

## States

A `readOnly` switch keeps its value when clicked and keeps its colors, with the default cursor; `Checkbox` and `Radio` behave the same way. Before `@vaneui/ui` 1.14.0 they faded like a read-only text field, which now turns gray instead.

```tsx demo
<Col>
  <Label row itemsCenter><Switch/> Off</Label>
  <Label row itemsCenter><Switch defaultChecked/> On</Label>
  <Label row itemsCenter><Switch disabled/> Disabled</Label>
  <Label row itemsCenter><Switch disabled defaultChecked/> Disabled and on</Label>
  <Label row itemsCenter><Switch readOnly defaultChecked/> Read-only</Label>
</Col>
```

## Switch do and don't

**Do:** apply the change as soon as the Switch flips, and show the result on the screen, because a Switch reads as "on now".

**Don't:** put a Switch in a form that saves only on submit. A user who flips it and leaves expects the setting to stay; use a Checkbox there.

**Do:** name the setting in the label, in sentence case ("Email notifications"), so the label reads the same in both states.

**Don't:** write "On" or "Off" in the label, or change the label with the state ("Turn off notifications"). A screen reader already says on or off, and a label that flips leaves the user unsure which state is shown.

**Do:** when the change can fail, show the new state at once, and if the request fails, turn the Switch back and say why in an [Alert](/docs/basic-components/alert) next to it.

**Don't:** disable the Switch while the request runs, which takes it out of the Tab order and moves keyboard focus away.

## Switch keyboard and screen reader support

Switch renders a native `<input type="checkbox">` with `role="switch"`, under a styled track. The knob is decoration (`aria-hidden`). A screen reader announces the name, "switch" and on or off.

| Key | Action |
|-----|--------|
| Tab | Moves focus to the Switch, and on to the next control |
| Space | Turns it on or off |

A Switch shows a focus ring from the keyboard. `readOnly` cancels the click, so Space and a pointer leave it as it is, and adds `aria-readonly`; `invalid` adds `aria-invalid`. A Switch smaller than 24px takes the pointer in an invisible area around the track, up to 24px.

What you add: the setting name as text inside a Label, or an `aria-label` (see the questions below), and a visible message when the change does something elsewhere on the screen. The [accessibility foundations](/docs/foundations/accessibility) list the checks for a whole screen.

## Customizing

Set app-wide Switch defaults with `ThemeProvider`'s `themeDefaults`. The control is `switch.input`; `switch.thumb` is the knob and `switch.wrapper` the element around them.

```tsx demo
<ThemeProvider themeDefaults={{ switch: { input: { lg: true } } }}>
  <Label row itemsCenter>
    <Switch defaultChecked/>
    Every Switch in this provider is lg
  </Label>
</ThemeProvider>
```

## Frequently asked questions

### How do I put the Switch at the end of a settings row?

Put the text first and the Switch last in `<Label row itemsCenter justifyBetween wFull>`. The row fills its container and pushes the Switch to the end edge, and a click anywhere on the text still toggles it. For a description under the setting name, wrap the two lines in `<Col noGap as="span">` and give each line `<Text as="span">`, since a label holds no `<p>` or `<div>`.

### How do I name a Switch that has no visible text?

Pass `aria-label`, for example `<Switch aria-label="Email notifications"/>`. Switch hands it to the native input, so a screen reader announces the name, the switch role and whether it is on. When the setting name is visible elsewhere, such as in the first cell of a table row, point `aria-labelledby` at that text instead of repeating it.

### What does a Switch send with the form?

The same as a Checkbox: its `value`, or `"on"` without one, when it is on, and no entry when it is off. A Switch usually applies its setting at once through `checked` and `onChange` instead of waiting for a submit, as in the controlled example under [Values of Checkbox, RadioGroup, Switch and Select](/docs/form-components/forms#values-of-checkbox-radiogroup-switch-and-select).
