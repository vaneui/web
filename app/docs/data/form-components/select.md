---
componentKey: select
importPath: 'import { Select } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/select/Select.tsx
since: 1.1.0
---

Use Select to pick one value from a long list, such as a country or a currency. If a few options should all stay visible, use a [Radio](/docs/form-components/radio) group. For commands, use a [Menu](/docs/overlay-components/menu).

## Basic usage

Pass the choices as `<option>` and `<optgroup>` children. Select is a real `<select>`, so the keyboard, screen readers and forms work as they do in plain HTML.

```tsx demo
<Field label="Country">
  <Select placeholder="Choose a country">
    <option>Austria</option>
    <option>Cyprus</option>
    <option>Estonia</option>
    <option>Ireland</option>
    <option>Japan</option>
    <option>Portugal</option>
  </Select>
</Field>
```

At the same size, a Select is as tall as an `Input` or a `Button`. The selected value stays on one line and never runs under the arrow. In a `Row`, `noShrink` keeps the Select at its natural width.

## Select, Radio or Menu: picking from a list

Select suits a list too long to show in full, such as countries or time zones. For other choices, use another control:

- Two to about five options that should stay visible: a [Radio](/docs/form-components/radio) group, or [SegmentedControl](/docs/form-components/segmented-control) for short options side by side.
- Commands such as "Duplicate" or "Delete": a [Menu](/docs/overlay-components/menu), since an option is a value, not an action.
- Several values from a list: a group of [Checkbox](/docs/form-components/checkbox) controls. With `multiple`, a user has to hold Ctrl or Cmd to pick a second option.

## The dropdown list

In Chrome and Edge the open list looks like a VaneUI [Menu](/docs/overlay-components/menu) and takes the colors of the field. Other browsers, Safari and Firefox included, show the system's own list. You set nothing for this. See [Browser support](/docs/reference/browser-support).

The list opens below the field when there is enough room, and above it otherwise.

## Sizes

Selects come in five sizes: `xs`, `sm` (default), `md`, `lg`, `xl`. The arrow grows with the text.

```tsx demo
<Col>
  <Field label="Extra small">
    <Select xs>
      <option>Austria</option>
      <option>Cyprus</option>
      <option>Estonia</option>
    </Select>
  </Field>
  <Field label="Small (default)">
    <Select>
      <option>Austria</option>
      <option>Cyprus</option>
      <option>Estonia</option>
    </Select>
  </Field>
  <Field label="Medium">
    <Select md>
      <option>Austria</option>
      <option>Cyprus</option>
      <option>Estonia</option>
    </Select>
  </Field>
  <Field label="Large">
    <Select lg>
      <option>Austria</option>
      <option>Cyprus</option>
      <option>Estonia</option>
    </Select>
  </Field>
  <Field label="Extra large">
    <Select xl>
      <option>Austria</option>
      <option>Cyprus</option>
      <option>Estonia</option>
    </Select>
  </Field>
</Col>
```

## Appearances

Selects are `primary` by default and take the same appearance props as [Input](/docs/form-components/input).

```tsx demo
<Grid4>
  <Field label="Primary (default)">
    <Select defaultValue="eur">
      <option value="eur">Euro</option>
      <option value="usd">US dollar</option>
    </Select>
  </Field>
  <Field label="Success">
    <Select success defaultValue="eur">
      <option value="eur">Euro</option>
      <option value="usd">US dollar</option>
    </Select>
  </Field>
  <Field label="Warning">
    <Select warning defaultValue="eur">
      <option value="eur">Euro</option>
      <option value="usd">US dollar</option>
    </Select>
  </Field>
  <Field label="Danger">
    <Select danger defaultValue="eur">
      <option value="eur">Euro</option>
      <option value="usd">US dollar</option>
    </Select>
  </Field>
</Grid4>
```

## Variants

`outline` is the default. A `filled` Select opens a filled list to match. `ghost` removes the field's background, and its list stays solid so the options are readable.

```tsx demo
<Grid3>
  <Field label="Outline (default)">
    <Select defaultValue="eur">
      <option value="eur">Euro</option>
      <option value="usd">US dollar</option>
    </Select>
  </Field>
  <Field label="Filled">
    <Select filled defaultValue="eur">
      <option value="eur">Euro</option>
      <option value="usd">US dollar</option>
    </Select>
  </Field>
  <Field label="Ghost">
    <Select ghost defaultValue="eur">
      <option value="eur">Euro</option>
      <option value="usd">US dollar</option>
    </Select>
  </Field>
</Grid3>
```

## Shapes

`squircle` is the default, and `rounded` draws plain round corners. The open list follows the shape of the field. `pill` is the exception: it rounds the field only.

```tsx demo
<Grid3>
  <Field label="Rounded">
    <Select rounded defaultValue="eur">
      <option value="eur">Euro</option>
      <option value="usd">US dollar</option>
    </Select>
  </Field>
  <Field label="Pill">
    <Select pill defaultValue="eur">
      <option value="eur">Euro</option>
      <option value="usd">US dollar</option>
    </Select>
  </Field>
  <Field label="Sharp">
    <Select sharp defaultValue="eur">
      <option value="eur">Euro</option>
      <option value="usd">US dollar</option>
    </Select>
  </Field>
</Grid3>
```

## States

`invalid` adds a danger border and ring and sets `aria-invalid`. Put the Select in a [Field](/docs/form-components/field) to show a message with it.

A `required` Select that the user leaves empty also turns red on its own. That sets no `aria-invalid`, so pass `invalid` or a Field `error` to tell screen readers.

`readOnly`, on the Select or on a Field around it, stops the list from opening and the value from changing. Tab still moves focus.

```tsx demo
<Col>
  <Select aria-label="Currency" defaultValue="eur">
    <option value="eur">Euro</option>
    <option value="usd">US dollar</option>
    <option value="gbp">Pound sterling</option>
  </Select>
  <Select aria-label="Currency" invalid placeholder="Select a currency">
    <option value="eur">Euro</option>
    <option value="usd">US dollar</option>
    <option value="gbp">Pound sterling</option>
  </Select>
  <Select aria-label="Currency" disabled defaultValue="eur">
    <option value="eur">Euro</option>
    <option value="usd">US dollar</option>
    <option value="gbp">Pound sterling</option>
  </Select>
</Col>
```

## Placeholder

`placeholder` shows a prompt until the user picks an option. The user cannot pick the prompt again, and with `required` an untouched Select fails validation. `<Field select placeholder="...">` passes it through, and a `multiple` Select ignores it.

```tsx demo
<Col>
  <Select aria-label="Currency" placeholder="Choose a currency">
    <option value="eur">Euro</option>
    <option value="usd">US dollar</option>
    <option value="gbp">Pound sterling</option>
  </Select>
  <Field select required placeholder="Choose a region" label="Region" description="Required.">
    <option>Cyprus</option>
    <option>Estonia</option>
    <option>Portugal</option>
  </Field>
</Col>
```

## Option groups

An `optgroup` puts a heading over related options. The placeholder stays above the groups.

```tsx demo
<Field label="Region" description="Sets your default currency.">
  <Select placeholder="Choose a region">
    <optgroup label="Europe">
      <option>Cyprus</option>
      <option>Estonia</option>
    </optgroup>
    <optgroup label="Americas">
      <option>Canada</option>
    </optgroup>
  </Select>
</Field>
```

## Icon or prefix at the start

`prefix` puts an icon or a short text inside the field, before the selected option. A Select has no `suffix`, because the arrow sits at its end.

```tsx demo
<Select aria-label="Region" prefix={<Globe/>}>
  <option>Europe</option>
  <option>North America</option>
  <option>Asia Pacific</option>
</Select>
```

## Fitting the selected option

`autosize` makes the Select as wide as its selected option, which suits a control inside a sentence. A browser that cannot do this keeps the field at full width. See [Browser support](/docs/reference/browser-support).

```tsx demo
<Row>
  <Text>Show</Text>
  <Select autosize aria-label="Rows per page" defaultValue="10">
    <option>10</option>
    <option>100</option>
  </Select>
  <Text>rows</Text>
</Row>
```

## Select do and don't

**Do:** start on a `placeholder` such as "Choose a region", with `required`, when the user must make a choice and no option is a safe default.

**Don't:** start a required choice on its first real option, which a user can submit without looking at the list.

**Do:** order the options the way readers look for them (countries by name, sizes from small to large), and group a long list with `optgroup`.

**Don't:** list options in the order they were added to the database, which makes the user read the whole list.

**Do:** apply the value when the user submits the form or moves on, or update only the content next to the Select.

**Don't:** navigate to another page from `onChange`. On some platforms the arrow keys change the value of a closed Select one option at a time, so each key press would leave the page.

## Select keyboard and screen reader support

Select renders a native `<select>`, and its arrow is decoration (`aria-hidden`). A screen reader reads the label, "combo box" or "pop-up button" depending on the platform, and the selected option.

| Key | Action |
|-----|--------|
| Tab | Moves focus to the Select, and on to the next control |
| Arrow keys | Move through the options; on some platforms they open the list first |
| A letter | Jumps to the next option that starts with it |
| Escape | Closes the open list; inside a Modal it closes the list only, and the next Escape closes the dialog |

Which key opens the list (Space, Enter or Alt+Down Arrow) depends on the platform. A Select shows a focus ring from the keyboard.

What you add: a visible label (Field or Label; some examples on this page use `aria-label` only to stay short), and `required` when a choice is needed. The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

Set app-wide Select defaults with `ThemeProvider`'s `themeDefaults`. Select has one flat `select` node.

```tsx demo
<ThemeProvider themeDefaults={{ select: { md: true } }}>
  <Select aria-label="Currency" defaultValue="eur">
    <option value="eur">Euro</option>
    <option value="usd">US dollar</option>
  </Select>
</ThemeProvider>
```

## Frequently asked questions

### Can a Select filter its options as the user types?

No. Typing jumps to the first option that starts with those letters, but nothing is filtered. VaneUI has no combobox yet, and the [Roadmap](/docs/reference/roadmap#planned-components) lists one as planned. To build a searchable list, combine an `Input`, a `Popup` and options with `role="option"`, such as NavLinks with `aria-selected` as in [Selected options in a listbox](/docs/basic-components/navlink#selected-options-in-a-listbox). Add the keyboard handling of the combobox pattern.

### How do I make a Select narrower?

A Select fills the width of its container. To make it as wide as its value, use `autosize`. To give it a fixed width, put it in a narrower layout, or use a class such as `w-48`, which needs your own Tailwind build (see [Installation](/docs/getting-started/installation)). The width, `className` and the flex props such as `flex1` apply to the whole field, arrow included.

### How do I clear a Select back to its placeholder?

Set its `value` to an empty string. With `required`, the Select then fails validation until the user picks an option. A Select without a `placeholder` needs its own `<option value="">` to return to. In an uncontrolled form, a reset button restores `defaultValue`.
