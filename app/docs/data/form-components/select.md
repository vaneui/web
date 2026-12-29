---
componentKey: select
importPath: 'import { Select } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/select/Select.tsx
since: 1.1.0
---

Use Select to pick a value such as a country or a currency from a long list, with the options passed as `<option>` and `<optgroup>` children. A handful of options that should all stay visible reads better as a [Radio](/docs/form-components/radio) group, and commands belong in a [Menu](/docs/overlay-components/menu). Inside a [Field](/docs/form-components/field) set to `readOnly`, Select stays read-only even though a native select has no such attribute: opening and keyboard changes are blocked, while Tab still moves focus.

## Basic usage

Select renders a real `<select>`, so keyboard support, screen-reader semantics, form submission and constraint validation all come from the platform rather than from re-implemented JavaScript.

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

The native arrow is replaced with a themed chevron that scales with the size prop. The field reserves room for it, so a long option never runs underneath. The selected value stays on one line, and at the same size a Select is as tall as an `Input` or a `Button`. In a `Row`, `noShrink` keeps the Select at its natural width.

## Select, Radio or Menu: picking from a list

Select is for one value from a list too long to show in full, such as a country, a currency or a time zone. For other choices, use another control:

- Two to about five options that should stay visible: a [Radio](/docs/form-components/radio) group, or [SegmentedControl](/docs/form-components/segmented-control) for short options side by side.
- Commands such as "Duplicate" or "Delete": a [Menu](/docs/overlay-components/menu), since an option is a value, not an action.
- Several values from a list: a group of [Checkbox](/docs/form-components/checkbox) controls, which shows every choice, instead of `multiple`, which needs Ctrl or Cmd to pick a second option.

## The dropdown list

A native `<select>` hands its option list to the operating system, which draws a flat, square, unpadded menu. Page CSS reaches only the text and background color of an option, because the options get no layout box.

On engines that support both `appearance: base-select` and `overflow-clip-margin` (Chrome and Edge; Safari has the first but not the second, so it keeps the OS picker) the list becomes real DOM instead, and VaneUI styles it to match a `Menu`: themed surface, border, radius, shadow, padded rows, a hover state, and a checkmark on the selected option. Everywhere else the OS picker still appears, with `option` and `optgroup` carrying the field's surface and text colors so the list at least stays on your palette in both light and dark mode.

The list opens below the field when all of it fits there, or at least 12rem of a long list, and above it otherwise (`@vaneui/ui` 1.13.0; before, a field near the bottom of the window opened a list one option tall below it). Browsers default to whichever side has more room, which sends the list upward for any field past the middle of the window even when there is space below it, so VaneUI keeps below first. From 1.13.0, `Escape` on an open list in a Modal closes the list only, and the next `Escape` closes the dialog.

Options are children of the field, so they inherit its colors: the list follows the appearance and variant you set rather than staying pinned to the light surface. A disabled option, typically a placeholder, fades toward the list's own background instead of a fixed gray, so it stays readable on a filled list too.

You do not opt in: the styled list sits behind an `@supports` rule, and the control is the same `<select>` either way.

## Sizes

Selects come in five sizes: `xs`, `sm` (default), `md`, `lg`, `xl`. The chevron and the room reserved for it scale with the field.

```tsx demo
<Col>
  <Select aria-label="Size" xs defaultValue="sm">
    <option value="xs">Extra small</option>
    <option value="sm">Small</option>
    <option value="md">Medium</option>
    <option value="lg">Large</option>
  </Select>
  <Select aria-label="Size" defaultValue="sm">
    <option value="xs">Extra small</option>
    <option value="sm">Small</option>
    <option value="md">Medium</option>
    <option value="lg">Large</option>
  </Select>
  <Select aria-label="Size" md defaultValue="sm">
    <option value="xs">Extra small</option>
    <option value="sm">Small</option>
    <option value="md">Medium</option>
    <option value="lg">Large</option>
  </Select>
  <Select aria-label="Size" lg defaultValue="sm">
    <option value="xs">Extra small</option>
    <option value="sm">Small</option>
    <option value="md">Medium</option>
    <option value="lg">Large</option>
  </Select>
  <Select aria-label="Size" xl defaultValue="sm">
    <option value="xs">Extra small</option>
    <option value="sm">Small</option>
    <option value="md">Medium</option>
    <option value="lg">Large</option>
  </Select>
</Col>
```

## Appearances

Selects are `primary` by default and take the same appearance props as `Input`.

```tsx demo
<Row flexWrap>
  <Select aria-label="Currency" className="w-40" defaultValue="eur">
    <option value="eur">Primary</option>
    <option value="usd">US dollar</option>
  </Select>
  <Select aria-label="Currency" success className="w-40" defaultValue="eur">
    <option value="eur">Success</option>
    <option value="usd">US dollar</option>
  </Select>
  <Select aria-label="Currency" warning className="w-40" defaultValue="eur">
    <option value="eur">Warning</option>
    <option value="usd">US dollar</option>
  </Select>
  <Select aria-label="Currency" danger className="w-40" defaultValue="eur">
    <option value="eur">Danger</option>
    <option value="usd">US dollar</option>
  </Select>
</Row>
```

## Variants

`outline` is the default. The dropdown list takes its colors from the field, so a `filled` Select opens a filled list rather than a light one on a dark control. `ghost` drops the field's own surface but keeps the list opaque, since a see-through popup would render the options unreadable.

```tsx demo
<Row flexWrap>
  <Select aria-label="Currency" className="w-40" defaultValue="eur">
    <option value="eur">Outline</option>
    <option value="usd">US dollar</option>
  </Select>
  <Select aria-label="Currency" filled className="w-40" defaultValue="eur">
    <option value="eur">Filled</option>
    <option value="usd">US dollar</option>
  </Select>
  <Select aria-label="Currency" ghost className="w-40" defaultValue="eur">
    <option value="eur">Ghost</option>
    <option value="usd">US dollar</option>
  </Select>
</Row>
```

## Shapes

`squircle` is the default (`rounded` draws plain round corners), and the shape carries through to the dropdown: a `sharp` Select opens a sharp list rather than a rounded one on a square field.

`pill` is the exception. It reshapes the field only, because a pill radius is effectively infinite and a tall list box given that radius swallows its own first and last rows.

```tsx demo
<Row flexWrap>
  <Select aria-label="Currency" rounded className="w-40" defaultValue="eur">
    <option value="eur">Rounded</option>
    <option value="usd">US dollar</option>
  </Select>
  <Select aria-label="Currency" pill className="w-40" defaultValue="eur">
    <option value="eur">Pill</option>
    <option value="usd">US dollar</option>
  </Select>
  <Select aria-label="Currency" sharp className="w-40" defaultValue="eur">
    <option value="eur">Sharp</option>
    <option value="usd">US dollar</option>
  </Select>
</Row>
```

## States

`invalid` adds a danger border and ring, turns the chevron danger, and emits `aria-invalid`. Pair it with `Field` to attach the message.

A Select the user has left invalid (a `required` field with no choice) takes the danger border, ring and chevron through `:user-invalid` without the `invalid` prop, from `@vaneui/ui` 1.8.6. It sets no `aria-invalid`, so pass `invalid` or a Field `error` to announce it.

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

`placeholder` adds a muted first option that prompts for a choice. It is disabled and hidden from the list, so it can't be picked again, and an uncontrolled Select starts on it; with `required`, the empty value fails validation. `multiple` ignores it, and `<Field select placeholder="...">` passes it through. The prop needs `@vaneui/ui` 1.5.0 or later.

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

An `optgroup` labels a run of related options, and the placeholder stays above the groups.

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

`prefix` puts an icon or a short text in a section inside the field, before the selected option. The field reserves the measured width of the section, and the section takes the field's size. The end of a Select holds its chevron, so it takes no `suffix`. `prefix` needs `@vaneui/ui` 1.17.0 or later.

```tsx demo
<Select aria-label="Region" className="max-w-xs" prefix={<Globe/>}>
  <option>Europe</option>
  <option>North America</option>
  <option>Asia Pacific</option>
</Select>
```

## Fitting the selected option

`autosize` makes the Select as wide as its selected option instead of filling the line, which suits a control inside a sentence. Browsers without `field-sizing` (before Safari 26.2 and Firefox 152) keep the field at full width. `autosize` needs `@vaneui/ui` 1.8.6 or later.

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

Select renders a native `<select>` in a wrapper that draws the chevron, which is decoration (`aria-hidden`). A screen reader reads the label, "combo box" or "pop-up button" depending on the platform, and the selected option.

| Key | Action |
|-----|--------|
| Tab | Moves focus to the Select, and on to the next control |
| Arrow keys | Move through the options; on some platforms they open the list first |
| A letter | Jumps to the next option that starts with it |
| Escape | Closes the open list; inside a Modal it closes the list only, and the next Escape closes the dialog |

Which key opens the list (Space, Enter or Alt+Down Arrow) depends on the platform. A Select shows a focus ring from the keyboard. `readOnly`, on the Select or a Field around it, blocks opening and every key but Tab. The `placeholder` option is disabled and hidden from the list, and `invalid` or a Field's `error` sets `aria-invalid`.

What you add: a visible label (Field or Label; several examples on this page use `aria-label` only to stay short), and `required` when a choice is needed. The [accessibility foundations](/docs/foundations/accessibility) list the checks for a whole screen.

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

No. Select is a native `<select>`: typing jumps to the first option that starts with those letters, but nothing is filtered. VaneUI ships no combobox, and the [Roadmap](/docs/reference/roadmap#planned-components) lists one as planned. A searchable list needs one built from an `Input`, a `Popup` and options with `role="option"`, such as NavLinks with `aria-selected` as in [Selected options in a listbox](/docs/basic-components/navlink#selected-options-in-a-listbox), plus the keyboard handling of the combobox pattern.

### How do I make a Select narrower?

Pass the width in `className`, for example `className="w-48"`. Select is `wFull` by default, and `className` and the width props go to the wrapper that holds the field and its chevron, so the chevron stays at the field's edge. Since `@vaneui/ui` 1.8.0 the sizing part of `style` (width, margin, flex) goes to that wrapper too, so `style={{ width: 200 }}` narrows the field and keeps the chevron with it. Since 1.11.0 the flex props (`flex1`, `flexAuto`, `flexNone`) go to the wrapper as well, so `<Select flex1>` grows in a `Row` like an Input next to it, and since 1.12.1 `alignSelfCenter` and the other `alignSelf*` props go there too. The rest of `style` stays on the `<select>`.

### How do I clear a Select back to its placeholder?

Set its `value` to an empty string. The `placeholder` renders as a first option with an empty value, so a controlled Select with `value=""` shows the prompt again, and with `required` it fails validation until the user picks an option. A Select without a `placeholder` needs its own `<option value="">` to return to. In an uncontrolled form, a reset button restores `defaultValue`.
