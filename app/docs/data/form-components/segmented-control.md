---
componentKey: segmentedControl
propsTables: SegmentedControl=segmentedControl.main, SegmentedControlItem=segmentedControl.item
importPath: 'import { SegmentedControl, SegmentedControlItem } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/segmentedControl/SegmentedControl.tsx
since: 1.8.0
---

SegmentedControl picks one option out of a few short ones that sit side by side, such as a status filter, a list or grid view, or a billing period. The control is a row of segments, one per option. Each segment is a native radio inside a `<label>`, so a click anywhere on it selects it. The arrow keys move the selection, and a form submits the value.

## Basic usage

Give each `SegmentedControlItem` a `value`, and the control an `aria-label` or a [Field](/docs/form-components/field) label. `defaultValue` selects a segment without state.

```tsx demo
<SegmentedControl aria-label="Status" defaultValue="open">
  <SegmentedControlItem value="all">All</SegmentedControlItem>
  <SegmentedControlItem value="open">Open</SegmentedControlItem>
  <SegmentedControlItem value="closed">Closed</SegmentedControlItem>
</SegmentedControl>
```

The control renders `role="radiogroup"` on a neutral gray track. The selected segment stands out from the track with its own background and a shadow, and a thin line separates two segments that are not selected.

## SegmentedControl, Radio or NavLink: choosing for a few options

SegmentedControl is for one choice out of two to about five short options that change what the screen shows at once. For other choices, use another control:

- More options, or labels longer than a word or two: a [Radio](/docs/form-components/radio) group or a [Select](/docs/form-components/select).
- Moving to another page: [NavLink](/docs/basic-components/navlink) with `indicatorBottom`, so the URL changes and Back works.
- One setting that is on or off: [Switch](/docs/form-components/switch), not two segments named "On" and "Off".
- Toggles that can be on together, such as bold and italic: [IconButton](/docs/basic-components/icon-button) controls with `aria-pressed`, since only one segment can be selected.

## Filter a list with a controlled value

`value` and `onChange` work as on `RadioGroup`: `onChange` receives the change event of the radio, and `event.target.value` is the segment's `value`.

```tsx demo
const issues = [
  { title: 'Focus ring is cut off in Safari', status: 'open' },
  { title: 'Add a dark theme to the docs', status: 'closed' },
  { title: 'Table header loses its color', status: 'open' },
];
const [status, setStatus] = useState('all');
const shown = issues.filter(issue => status === 'all' || issue.status === status);

return (
  <Col>
    <SegmentedControl aria-label="Status" value={status} onChange={event => setStatus(event.target.value)}>
      <SegmentedControlItem value="all">All</SegmentedControlItem>
      <SegmentedControlItem value="open">Open</SegmentedControlItem>
      <SegmentedControlItem value="closed">Closed</SegmentedControlItem>
    </SegmentedControl>
    {shown.map(issue => <Text key={issue.title}>{issue.title}</Text>)}
  </Col>
);
```

## Sizes match Button and Input

The control is `sm` by default, as are Button and Input, and at every size it is as tall as a Button of that size, with the same corners. The size reaches the segments, so their text, padding and icons follow it.

```tsx demo
<Col>
  <Row flexWrap>
    <SegmentedControl xs aria-label="Period, xs" defaultValue="week">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
    <Button xs>Apply</Button>
  </Row>
  <Row flexWrap>
    <SegmentedControl aria-label="Period, sm" defaultValue="week">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
    <Button>Apply</Button>
  </Row>
  <Row flexWrap>
    <SegmentedControl md aria-label="Period, md" defaultValue="week">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
    <Button md>Apply</Button>
  </Row>
  <Row flexWrap>
    <SegmentedControl lg aria-label="Period, lg" defaultValue="week">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
    <Button lg>Apply</Button>
  </Row>
  <Row flexWrap>
    <SegmentedControl xl aria-label="Period, xl" defaultValue="week">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
    <Button xl>Apply</Button>
  </Row>
</Col>
```

## Appearances and variants of the selected segment

The appearance and the variant color the selected segment, and the track stays neutral. `outline`, the default, raises a segment in the page color with a border in the appearance color; `filled` fills it with the appearance color; `ghost` drops the track and tints the selected segment. A segment that is not selected changes its background under the pointer and when pressed.

```tsx demo
<Col>
  <SegmentedControl accent aria-label="View, accent outline" defaultValue="board">
    <SegmentedControlItem value="list">List</SegmentedControlItem>
    <SegmentedControlItem value="board">Board</SegmentedControlItem>
    <SegmentedControlItem value="calendar">Calendar</SegmentedControlItem>
  </SegmentedControl>
  <SegmentedControl accent filled aria-label="View, accent filled" defaultValue="board">
    <SegmentedControlItem value="list">List</SegmentedControlItem>
    <SegmentedControlItem value="board">Board</SegmentedControlItem>
    <SegmentedControlItem value="calendar">Calendar</SegmentedControlItem>
  </SegmentedControl>
  <SegmentedControl accent ghost aria-label="View, accent ghost" defaultValue="board">
    <SegmentedControlItem value="list">List</SegmentedControlItem>
    <SegmentedControlItem value="board">Board</SegmentedControlItem>
    <SegmentedControlItem value="calendar">Calendar</SegmentedControlItem>
  </SegmentedControl>
</Col>
```

A segment with its own appearance or variant keeps it, which suits a choice where each option has a meaning of its own:

```tsx demo
<SegmentedControl filled aria-label="Result" defaultValue="passed">
  <SegmentedControlItem value="passed" success>Passed</SegmentedControlItem>
  <SegmentedControlItem value="failed" danger>Failed</SegmentedControlItem>
  <SegmentedControlItem value="skipped">Skipped</SegmentedControlItem>
</SegmentedControl>
```

## Shapes

`squircle` is the default. `rounded`, `pill` and `sharp` reach the track and the segments together.

```tsx demo
<Col>
  <SegmentedControl pill aria-label="Billing, pill" defaultValue="year">
    <SegmentedControlItem value="month">Monthly</SegmentedControlItem>
    <SegmentedControlItem value="year">Yearly</SegmentedControlItem>
  </SegmentedControl>
  <SegmentedControl sharp aria-label="Billing, sharp" defaultValue="year">
    <SegmentedControlItem value="month">Monthly</SegmentedControlItem>
    <SegmentedControlItem value="year">Yearly</SegmentedControlItem>
  </SegmentedControl>
</Col>
```

## States

### Disabled segments and controls

`disabled` on a segment dims it and the arrow keys skip it. `disabled` on the control dims every segment and keeps the selection.

```tsx demo
<Col>
  <SegmentedControl aria-label="Period" defaultValue="week">
    <SegmentedControlItem value="day">Day</SegmentedControlItem>
    <SegmentedControlItem value="week">Week</SegmentedControlItem>
    <SegmentedControlItem value="month" disabled>Month</SegmentedControlItem>
  </SegmentedControl>
  <SegmentedControl disabled aria-label="Period, disabled" defaultValue="week">
    <SegmentedControlItem value="day">Day</SegmentedControlItem>
    <SegmentedControlItem value="week">Week</SegmentedControlItem>
    <SegmentedControlItem value="month">Month</SegmentedControlItem>
  </SegmentedControl>
</Col>
```

## Sliding selection

The highlight slides to the segment you pick. With reduced motion, or in an older browser, it moves at once. It also moves at once to a disabled segment, or to one with its own appearance, size, variant or shape. See [Browser support](/docs/reference/browser-support).

```tsx demo
<SegmentedControl aria-label="Period" defaultValue="week">
  <SegmentedControlItem value="day">Day</SegmentedControlItem>
  <SegmentedControlItem value="week">Week</SegmentedControlItem>
  <SegmentedControlItem value="month">Month</SegmentedControlItem>
</SegmentedControl>
```

## Icons in segments

An icon takes the size of the segment's text. A segment with only an icon needs an `aria-label`, which goes to its radio.

```tsx demo
<Row flexWrap>
  <SegmentedControl md aria-label="Color scheme" defaultValue="light">
    <SegmentedControlItem value="light"><Sun /> Light</SegmentedControlItem>
    <SegmentedControlItem value="dark"><Moon /> Dark</SegmentedControlItem>
    <SegmentedControlItem value="system"><Monitor /> System</SegmentedControlItem>
  </SegmentedControl>
  <SegmentedControl md aria-label="Layout" defaultValue="grid">
    <SegmentedControlItem value="rows" aria-label="Rows"><Rows3 /></SegmentedControlItem>
    <SegmentedControlItem value="grid" aria-label="Grid"><LayoutGrid /></SegmentedControlItem>
  </SegmentedControl>
</Row>
```

## Fill the width

The control is as wide as its segments, also in a Card, a `Col` or a Field, which stretch their other children. In a narrow container, such as a Card on a phone, the segments shrink and a long label ends in an ellipsis. `wFull` stretches the control across its container and shares the width between the segments.

```tsx demo
<SegmentedControl wFull aria-label="Billing" defaultValue="year">
  <SegmentedControlItem value="month">Monthly</SegmentedControlItem>
  <SegmentedControlItem value="year">Yearly</SegmentedControlItem>
</SegmentedControl>
```

## In a form or a Field

Inside a [Field](/docs/form-components/field), the control is labelled by the Field's label and described by its help text, and it takes the Field's `disabled`, `required` and `readOnly`, and its `error` as a danger ring. `name` is the key the form submits; without one the control generates a name, so its segments still act as one group.

You can also set `readOnly` and `invalid` on the control itself, where they win over the Field's. `readOnly` keeps the selection: a click or an arrow key changes nothing. `invalid` draws the danger ring and sets `aria-invalid`.

```tsx demo
<form onSubmit={event => event.preventDefault()}>
  <Col>
    <Field label="Delivery" description="Express arrives the next working day.">
      <SegmentedControl name="delivery" defaultValue="standard">
        <SegmentedControlItem value="standard">Standard</SegmentedControlItem>
        <SegmentedControlItem value="express">Express</SegmentedControlItem>
        <SegmentedControlItem value="pickup">Pickup</SegmentedControlItem>
      </SegmentedControl>
    </Field>
    <Button type="submit" filled>Continue</Button>
  </Col>
</form>
```

## Loading placeholder

`skeleton` on the control, or on a container around it, draws it as one solid shape of its own size until the data arrives. See [Skeleton](/docs/basic-components/skeleton).

```tsx demo
<SegmentedControl skeleton aria-label="Status" defaultValue="all">
  <SegmentedControlItem value="all">All</SegmentedControlItem>
  <SegmentedControlItem value="open">Open</SegmentedControlItem>
  <SegmentedControlItem value="closed">Closed</SegmentedControlItem>
</SegmentedControl>
```

## Other props

`SegmentedControl` takes these besides the boolean props. Each `SegmentedControlItem` takes the attributes of a native radio input, and its `value` is what the control matches.

| Prop | Default | Description |
|------|---------|-------------|
| `value` |  | Value of the selected segment. Makes the control controlled, so pair it with `onChange` |
| `defaultValue` |  | Value of the segment selected at first, for an uncontrolled control |
| `onChange` |  | Fires when the selection changes, with `event.target.value` set to the segment's value |
| `name` | generated | Name shared by the radios, and the key the value is submitted under |
| `disabled` | `false` | Disables every segment. A segment's own `disabled` wins |
| `readOnly` | `false` | Keeps the selection. The segments stay focusable |
| `required` | `false` | Requires a selection when the control is in a form |
| `invalid` | `false` | Draws a danger ring and sets `aria-invalid` |

## SegmentedControl do and don't

**Do:** keep each label to one or two words of similar length ("List", "Board", "Calendar"), because on a phone a label without room ends in an ellipsis.

**Don't:** write a sentence in a segment, or more segments than fit a 320px screen.

**Do:** name the control with `aria-label` or a Field label that says what the options choose ("Status", "View").

**Don't:** leave it unnamed. A screen reader then announces a radio group with no question, and the segments alone ("All", "Open") do not say what they filter.

**Do:** keep every segment in the control's appearance, and give a segment its own appearance only when its option carries a meaning, as in the Passed and Failed example above.

**Don't:** color segments for decoration, which reads as a status that is not there.

## SegmentedControl keyboard and screen reader support

Each segment is a native `<input type="radio">` inside a `<label>`, and the control renders `role="radiogroup"`. Screen readers announce the control as a radio group with its label, and each segment as a radio button with its text and its position, such as "Open, radio button, 2 of 3".

| Key | Action |
|-----|--------|
| Tab | Moves focus to the selected segment, and on out of the control |
| Arrow keys | Select the previous or next segment, skipping disabled ones |
| Space | Selects the focused segment when none is selected |

The focus ring is drawn on the segment itself, inside the track. The control sets `aria-disabled`, `aria-readonly`, `aria-required` and `aria-invalid` on the group from its props or the Field around it, and `readOnly` cancels the click that a pointer or an arrow key sends, so the selection stays.

A segment's `className` and `style` go to its `<label>`, so they change how the segment looks. `ref`, `aria-label`, `id` and the other attributes go to its radio.

What you add: a name for the control (`aria-label`, or a Field label), an `aria-label` on each segment that shows only an icon, and a `name` in a form that is submitted. The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

SegmentedControl has two theme nodes: `segmentedControl.main` for the track and `segmentedControl.item` for the segments. Set app-wide defaults with `ThemeProvider`'s `themeDefaults`. A size, appearance, variant or shape set on `main` reaches the segments.

```tsx demo
<ThemeProvider themeDefaults={{ segmentedControl: { main: { md: true, pill: true }, item: { fontSemibold: true } } }}>
  <SegmentedControl aria-label="Status" defaultValue="all">
    <SegmentedControlItem value="all">All</SegmentedControlItem>
    <SegmentedControlItem value="open">Open</SegmentedControlItem>
    <SegmentedControlItem value="closed">Closed</SegmentedControlItem>
  </SegmentedControl>
</ThemeProvider>
```

## Frequently asked questions

### Should I use SegmentedControl for tabs?

Use it when the choice changes how the same data is shown, such as a list or board view, or a filter. It is a radio group, so it has no tab roles and no panels tied to it. When each option is a page of its own, use `NavLink` with `indicatorBottom`, so the URL changes and Back works.

### How many segments fit in one control?

Two to about five short labels. The control never runs past its container: on a narrow screen the segments shrink and a label without room ends in an ellipsis. Check the longest set at 320px, and switch to a `Select` when labels get cut or the list grows with the data.

### Controlled or uncontrolled?

Pass `value` and `onChange` when something else on the screen reads the choice, such as a filtered list. Pass `defaultValue` and a `name` when a form only needs the value on submit, since the radios keep the selection themselves. Both work inside a `Field`.
