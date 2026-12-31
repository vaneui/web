Accessibility in VaneUI is shared work. The components look after focus, contrast and keyboard behavior, and you supply the names, labels and words that only your screen knows. This page shows which is which, with WCAG 2.2 level AA as the target.

## A screen to try with the keyboard

Press Tab through this form. Every control shows where you are, the arrow keys change the segment and Space ticks the box.

```tsx preview
<Card>
  <Title>Invite a teammate</Title>
  <Field label="Email" type="email" description="They get a link to join." />
  <SegmentedControl aria-label="Role" defaultValue="editor">
    <SegmentedControlItem value="viewer">Viewer</SegmentedControlItem>
    <SegmentedControlItem value="editor">Editor</SegmentedControlItem>
    <SegmentedControlItem value="admin">Admin</SegmentedControlItem>
  </SegmentedControl>
  <Label row>
    <Checkbox defaultChecked />
    Send a welcome note
  </Label>
  <Row flexWrap>
    <Button secondary>Cancel</Button>
    <Button filled>Send invite</Button>
  </Row>
</Card>
```

## What the components handle for you

- **Focus:** keyboard users see [a focus ring or a highlighted field edge](/docs/foundations/interaction-states#focus).
- **Contrast:** in the default colors, text and the edges of outline fields and toggles meet the WCAG AA minimums, in light and dark. Placeholders are fainter on purpose (see [placeholder colors](/docs/form-components/input#variants)).
- **Keyboard:** buttons, checkboxes, switches, segments and accordions are native elements.
- **Overlays:** a `Modal` keeps focus inside, closes on Escape and hands focus back. Menus and popups close on Escape too.
- **Messages:** `Alert`, `Spinner` and `Progress` tell screen readers what they are.
- **Preferences:** components follow reduced motion, higher contrast, forced colors and right-to-left text.

This still picture draws the focus ring on a button, a field and a navigation link, so you can see it without a keyboard.

```tsx preview
<Row flexWrap inert>
  <Button style={{ outline: '2px solid var(--focus-color)', outlineOffset: '2px' }}>Button</Button>
  <Input aria-label="Field drawn as focused" defaultValue="Input" style={{ width: '10rem', boxShadow: 'inset 0 0 0 1px var(--focus-color), 0 0 0 3px var(--focus-color)' }} />
  <NavLink wFit style={{ outline: '2px solid var(--focus-color)', outlineOffset: '2px' }}>NavLink</NavLink>
</Row>
```

A `Field` also ties its label, help text and error to the control, so a screen reader reads them together.

```tsx demo
<Card>
  <Field label="Work email" description="Used for sign-in and receipts." error="Enter an address like name@example.com">
    <Input type="email" defaultValue="maya" />
  </Field>
</Card>
```

## Name every icon-only button

An icon means nothing to a screen reader. Give each `IconButton` an `aria-label` that says what it does. `Spinner`, `Progress` and groups of options need one too. [Names for screen readers](/docs/foundations/icons#names-for-screen-readers) covers decorative icons beside text.

The two buttons below look the same. The difference is what a screen reader says.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Row>
        <IconButton aria-label="Delete invoice"><Trash /></IconButton>
        <Text sm secondary>Read aloud: &quot;Delete invoice, button&quot;</Text>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Name the action and what it acts on.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Row>
        <IconButton aria-label="Button"><Trash /></IconButton>
        <Text sm secondary>Read aloud: &quot;Button, button&quot;</Text>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Use a name that says nothing, or none at all, so nobody listening knows what will happen.</Text>
    </Row>
  </Col>
</Grid2>
```

## Keep a visible label on every field

Name each field with `Field` or `Label`. A placeholder holds an example at most, as [Labels, help text and placeholders](/docs/foundations/writing-ui-text#labels-help-text-and-placeholders) shows.

## Say the status in words

Some people cannot tell red from green, and a screen reader does not announce color, so write the status next to it: [Status needs a word or an icon](/docs/foundations/color#status-needs-a-word-or-an-icon).

## Name the destination in link text

Screen reader users often hear a link out of its sentence, so its text says where it goes, never "click here": [Link text names the destination](/docs/foundations/writing-ui-text#link-text-names-the-destination).

## Checks to run on each screen

- Use one `PageTitle` per page, then `SectionTitle`, then `Title`, without skipping a level. Set the level with `as` and the look with a size prop.
- Press Tab through the screen. Focus follows the reading order, stays visible and gets stuck nowhere outside a dialog.
- Zoom to 200% and narrow the window to 320px. Nothing overlaps or scrolls sideways.
- Inside a form, give a button that does not submit `type="button"`.
- Announce the wait while a `skeleton` shows, with a `role="status"` text. The placeholder itself is hidden from screen readers.

## Accessibility checklist by component

| Component | What you add |
|-----------|--------------|
| [IconButton](/docs/basic-components/icon-button) | `aria-label` that names the action |
| `Spinner`, `Progress` | `aria-label` that names the work |
| `SegmentedControl`, `RadioGroup` | `aria-label` or a `Field` label that names the group |
| `AvatarGroup` | `aria-label` that names the group |
| `Input`, `Textarea`, `Select` | A visible label through `Field` or `Label` |
| `Checkbox`, `Radio`, `Switch` | Text inside a `Label`, or an `aria-label` |
| `Img`, `Avatar` | `alt` or `name`, or `alt=""` for decoration |
| `Badge` with `dot` | The status word; a dot alone also needs an `aria-label` |
| `Alert` | `polite` unless the message is urgent |
| [Modal](/docs/overlay-components/modal) | A title, or an `aria-label`, and a way to close it (its close button is already named "Close") |
| `Menu`, `PopupTrigger` | A button or link as the trigger (or a field for `PopupTrigger`), not a `Badge` or `Card` |
| [Tooltip](/docs/overlay-components/tooltip) | A focusable trigger, and nothing required only in the tooltip |

## WCAG 2.2 criteria for sticky headers, targets and sign-in forms

These depend on how you build the screen.

**Keep focus out from under a sticky header ([2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)).** `sticky` does not do this for you. Give the page scroll padding as tall as the header:

```css
html { scroll-padding-top: 4rem; }
```

**Give targets room ([2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).** Buttons, fields and navigation links are at least 24px tall at every size. A small checkbox, radio or switch also takes clicks just around it, to make up 24px. An `xs` segment and a linked `Badge` or `Chip` below `md` are smaller, so leave space around them.

**Do not ask twice ([3.3.7](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)).** Fill in what the user already gave, or offer a "Same as shipping address" checkbox.

**Let password managers work ([3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)).** Set `autoComplete` on sign-in fields (`username`, `current-password`, `new-password`, `one-time-code`), never block pasting and do not make a puzzle the only way in.

## Where to read more about accessibility

The [IconButton](/docs/basic-components/icon-button), [Tooltip](/docs/overlay-components/tooltip) and [Modal](/docs/overlay-components/modal) pages cover their own checks. If you change colors, test them with the [contrast checker](/tools/contrast-checker) and read [color contrast in light and dark mode](/docs/guides/color-contrast-light-dark). [Color](/docs/foundations/color) and [Motion](/docs/foundations/motion) cover those two subjects.
