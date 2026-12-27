---
componentKey: textarea
importPath: 'import { Textarea } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/textarea/Textarea.tsx
since: 1.1.0
---

Textarea is for comments, descriptions and other free-form text; a name, an email address or a number belongs in a single-line [Input](/docs/form-components/input). A Textarea inside a [Label](/docs/form-components/label) or a [Field](/docs/form-components/field) takes its size from that parent unless it sets its own.

## Basic usage

Textarea is an Input that wraps lines. It shares the Input size ramp and appearance props, and renders a real `<textarea>`, so every native attribute works.

```tsx demo
<Field label="Comment">
  <Textarea rows={4}/>
</Field>
```

It resizes vertically by default and has a minimum height of three lines, so an empty textarea never collapses to a single row.

## Textarea or Input: one line or several

Textarea is for text that runs over several lines: a comment, a description, release notes. Enter starts a new line in it. For other values, use another control:

- A name, an email address, a number or a search query: [Input](/docs/form-components/input), where Enter submits the form.
- A choice from a list: [Select](/docs/form-components/select), or a [Radio](/docs/form-components/radio) group for a few options.
- An address or another value made of parts: one [Field](/docs/form-components/field) and Input per part (street, city, postal code), so each takes its own `autoComplete` and error.

## Sizes

```tsx demo
<Col>
  <Field label="Extra small"><Textarea xs/></Field>
  <Field label="Small (default)"><Textarea/></Field>
  <Field label="Medium"><Textarea md/></Field>
  <Field label="Large"><Textarea lg/></Field>
  <Field label="Extra large"><Textarea xl/></Field>
</Col>
```

## Appearances

Textarea is `primary` by default and takes the same appearance props as [Input](/docs/form-components/input). A status appearance colors the line and the focus ring; it says nothing to a screen reader, so use `invalid` or a Field `error` for an error.

```tsx demo
<Col>
  <Textarea aria-label="Default note" placeholder="Primary, the default"/>
  <Textarea success aria-label="Success note" placeholder="Success"/>
  <Textarea warning aria-label="Warning note" placeholder="Warning"/>
</Col>
```

## Variants

Textarea is `outline` by default. Use `filled` for a solid background.

```tsx demo
<Grid3>
  <Field label="Outline (default)"><Textarea placeholder="Looks good to me."/></Field>
  <Field label="Outline success"><Textarea success placeholder="Looks good to me."/></Field>
  <Field label="Outline danger"><Textarea danger placeholder="Looks good to me."/></Field>
  <Field label="Filled"><Textarea filled placeholder="Looks good to me."/></Field>
  <Field label="Filled success"><Textarea filled success placeholder="Looks good to me."/></Field>
  <Field label="Filled danger"><Textarea filled danger placeholder="Looks good to me."/></Field>
</Grid3>
```

A filled field's placeholder is lighter than a value (from `@vaneui/ui` 1.13.0). On the primary and secondary fills it is the text color mixed 35% and 15% toward the fill, which reaches 4.5:1. A status or tertiary fill has text of 4.51 to 5.24:1, so its placeholder is the text color mixed 20% toward the fill, about 3.5 to 4:1; the dark danger fill is the exception, with text at 6.42:1 and a placeholder at 4.70:1. A seeded fill (a `--seed-*` color) is the seed with white or black text and the same 20% placeholder, so its ratio follows the seed (`#7c3aed`: text 5.69:1, placeholder 4.28:1). From `@vaneui/ui` 1.15.1, an outline or ghost field of an appearance other than `primary` shows its placeholder in a tone of its own text color, and a read-only field's placeholder reaches 4.5:1 on the read-only gray. The label tells the user what the field asks for. Prefer `outline` fields where an empty field should look empty.

## Shapes

```tsx demo
<Col>
  <Field label="Squircle, the default"><Textarea rows={2}/></Field>
  <Field label="Sharp"><Textarea sharp rows={2}/></Field>
  <Field label="Pill"><Textarea pill rows={2}/></Field>
</Col>
```

## States

`invalid` paints a danger border and ring and emits `aria-invalid="true"`. Unlike `Input`, a Textarea shows no overlaid alert icon: a single-line field has one obvious place to put one, a box that grows does not. The border is therefore the only *visual* cue on its own, so pair `invalid` with a `Field` and let the `error` message carry the reason. It renders in danger text below the box and is linked with `aria-describedby`.

Note that the value itself never turns red. Colouring what the user typed hurts readability and says nothing about what is wrong.

```tsx demo
<Col>
  <Textarea aria-label="Notes" placeholder="Default"/>
  <Field label="Release notes" error="Tell us at least a sentence about what changed.">
    <Textarea defaultValue="Too short"/>
  </Field>
  <Textarea aria-label="Notes" disabled defaultValue="Disabled"/>
  <Textarea aria-label="Notes" readOnly defaultValue="Read only"/>
</Col>
```

## Growing with the text

`autosize` makes the box grow as the user types, from its minimum height (three lines, or `rows`) up, and drops the resize handle. Browsers with `field-sizing: content` size it in CSS. In the others (before Safari 26.2 and Firefox 152), the box keeps its rows and its resize handle: since `@vaneui/ui` 1.8.6 no script fits the height to the text there. Set a `max-h-*` class to stop the growth, and the box scrolls from there. `autosize` needs `@vaneui/ui` 1.8.0 or later.

```tsx demo
<Field label="Comment" description="Type a few lines: the box grows with them.">
  <Textarea autosize rows={2}/>
</Field>
```

## Resize handle

The default `resizeY` lets the user drag the box taller. `resizeNone` removes the handle, `resizeX` resizes the width and `resize` both. These props need `@vaneui/ui` 1.8.0 or later.

```tsx demo
<Col>
  <Field label="Fixed box (resizeNone)"><Textarea resizeNone/></Field>
  <Field label="Drag in both directions (resize)"><Textarea resize/></Field>
</Col>
```

## With a label and help text

```tsx demo
<Field label="Release notes" description="Markdown is supported.">
  <Textarea rows={3} placeholder="What changed?"/>
</Field>
```

## Textarea do and don't

**Do:** give the Textarea a visible label, and state a length limit in the help text before the user starts writing.

```tsx demo
<Field label="Feedback" description="Up to 500 characters.">
  <Textarea rows={4} maxLength={500}/>
</Field>
```

**Don't:** put the question and the limit in the placeholder. Both disappear with the first keystroke, and the field has no name left.

```tsx
<Textarea placeholder="Tell us what you think (max 500 characters)"/>
```

**Do:** size the box to the answer you expect with `rows`, or `autosize`, because the space tells the user how much to write.

**Don't:** give a paragraph a two-line box, or a one-line answer a ten-line box.

**Do:** keep the resize handle (`resizeY`, the default) or `autosize` on a box that can hold long text, so the user can see what they wrote.

**Don't:** set `resizeNone` on a small box with no `autosize`, which leaves long text in a scroll area the user cannot enlarge.

## Textarea keyboard and screen reader support

Textarea renders a native `<textarea>`. VaneUI adds no keys: Enter starts a new line and never submits the form, and Tab moves focus to the next control instead of typing a tab character. A focused Textarea draws its border in the focus color with a 3px halo, as an Input does.

`invalid`, or an `error` on the Field around it, sets `aria-invalid="true"`. A Textarea shows no alert icon, so the message in the Field's `error` is the reason a user sees and hears; the Field links it, and the help text, with `aria-describedby`. A screen reader reads the help text when the field takes focus, so a character count placed there is heard too.

What you add: a visible label (Field or Label), help text for a limit or a format, and `maxLength` when the limit is strict. See the [accessibility foundations](/docs/foundations/accessibility) for the checks on a whole screen.

## Customizing

Set app-wide Textarea defaults with `ThemeProvider`'s `themeDefaults`. Textarea has one flat `textarea` node.

```tsx demo
<ThemeProvider themeDefaults={{ textarea: { md: true } }}>
  <Textarea aria-label="Comment" placeholder="Every Textarea in this provider is md"/>
</ThemeProvider>
```

## Frequently asked questions

### How do I set the height of a Textarea?

Pass `rows`. Without `rows`, a Textarea is at least three lines tall; with `rows` set, that minimum no longer applies, so `rows={2}` gives a two-line box and `rows={8}` a taller one. The text size and padding follow the size prop, so the same `rows` gives a taller box at `xl` than at `sm` (from `sm` to `lg` the text stays 14px and only the padding grows). The user can still drag the bottom edge to resize it, unless you pass `resizeNone`.

### Can a Textarea grow with its content?

Yes, with `autosize`, as [Growing with the text](#growing-with-the-text) shows. It uses `field-sizing: content` where the browser has it. Where it does not (before Safari 26.2 and Firefox 152), the box keeps its rows and its resize handle. To turn off manual resizing without the growth, pass `resizeNone`. Before `@vaneui/ui` 1.8.0, set `field-sizing: content` in a class of your own and `style={{ resize: 'none' }}`.

### How do I show a character count?

Make the Textarea controlled, set `maxLength`, and put the count in the `description` of the [Field](/docs/form-components/field) around it, for example `description={text.length + ' of 280 characters'}`. The browser stops input at `maxLength`. The description is linked to the textarea with `aria-describedby`, so a screen reader reads the count when the field gets focus.
