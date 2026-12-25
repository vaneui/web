Accessibility in VaneUI is shared work. The components look after focus, contrast and keyboard behavior, and you supply the names, labels and words that only your screen knows. This page shows which is which and aims at WCAG 2.2 level AA.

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

- **Focus:** keyboard users see a focus ring or a highlighted field edge.
- **Contrast:** text and control edges in the default colors are readable in light and dark. Placeholders are fainter on purpose (see [placeholder colors](/docs/form-components/input#variants)).
- **Keyboard:** buttons, checkboxes, switches, segments and accordions are native elements.
- **Overlays:** a `Modal` keeps focus inside, closes on Escape and hands focus back. Menus and popups close on Escape too.
- **Messages:** `Alert`, `Spinner` and `Progress` tell screen readers what they are.
- **Preferences:** components follow reduced motion, higher contrast, forced colors and right-to-left text.

A `Field` also ties its label, help text and error to the control, so a screen reader reads them together.

```tsx preview
<Card>
  <Field label="Work email" description="Used for sign-in and receipts." error="Enter an address like name@example.com">
    <Input type="email" defaultValue="maya" />
  </Field>
</Card>
```

## Name every icon-only button

An icon means nothing to a screen reader. Give each `IconButton` an `aria-label` that says what it does. `Spinner`, `Progress` and groups of options need one too.

The two buttons below look the same. The difference is what a screen reader says.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Row>
        <IconButton aria-label="Delete invoice"><Trash2 /></IconButton>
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
        <IconButton aria-label="Button"><Trash2 /></IconButton>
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

A placeholder disappears as soon as there is a value, and with it the question the field asked. Use `Field` or `Label`, and keep the placeholder for an example at most.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Field label="Billing email">
        <Input type="email" defaultValue="maya@example.com" />
      </Field>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>The label stays, so the value can be checked later.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Input type="email" placeholder="Billing email" defaultValue="maya@example.com" />
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Use the placeholder as the label, which leaves an unexplained address.</Text>
    </Row>
  </Col>
</Grid2>
```

## Say the status in words

Some people cannot tell red from green, and a screen reader does not announce color. Write the status, and let the color help people scan.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Row justifyBetween>
        <Text>Payments API</Text>
        <Badge success dot>Running</Badge>
      </Row>
      <Row justifyBetween>
        <Text>Email service</Text>
        <Badge danger dot>Down</Badge>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Put the word next to the color.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Row justifyBetween>
        <Text>Payments API</Text>
        <Badge success dot aria-label="Running" />
      </Row>
      <Row justifyBetween>
        <Text>Email service</Text>
        <Badge danger dot aria-label="Down" />
      </Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Show a dot alone, even with a hidden name, because sighted readers only get the color.</Text>
    </Row>
  </Col>
</Grid2>
```

## Name the destination in link text

Screen reader users often move from link to link and hear each one out of its sentence. "Read the input guide" still makes sense there. "Click here" does not. See [Writing UI text](/docs/foundations/writing-ui-text).

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Text>Forms need labels. <Link href="/docs/form-components/input">Read the input guide</Link>.</Text>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Say where the link goes.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Text>For the input guide, <Link href="/docs/form-components/input">click here</Link>.</Text>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Use words that could point anywhere.</Text>
    </Row>
  </Col>
</Grid2>
```

## Checks to run on each screen

- Use one `PageTitle` per page, then `SectionTitle`, then `Title`, without skipping a level. Set the level with `tag` and the look with a size prop.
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

**Give targets room ([2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).** Buttons, fields and navigation links are at least 24px tall at every size, and a small checkbox, radio or switch takes clicks on an area around it, up to 24px. Keep space around an `xs` segment, a linked `Badge` below `md` and a linked `Chip` below `md`.

**Do not ask twice ([3.3.7](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)).** Fill in what the user already gave, or offer a "Same as shipping address" checkbox.

**Let password managers work ([3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)).** Set `autoComplete` on sign-in fields (`username`, `current-password`, `new-password`, `one-time-code`), never block pasting and do not make a puzzle the only way in.

## Where to read more about accessibility

The [IconButton](/docs/basic-components/icon-button), [Tooltip](/docs/overlay-components/tooltip) and [Modal](/docs/overlay-components/modal) pages cover their own checks. If you change colors, test them with the [contrast checker](/tools/contrast-checker) and read [color contrast in light and dark mode](/docs/guides/color-contrast-light-dark). [Color](/docs/foundations/color) and [Motion](/docs/foundations/motion) cover those two subjects.
