Accessibility in VaneUI is split in two. Components handle the parts that live in a component: focus indication, contrast of the default tokens, keyboard behavior, native elements and live regions. They cannot handle what depends on your content: what a control is called, which heading comes first, whether a link says where it goes. This page lists both halves, so you know what to leave alone and what to check on every screen. It targets WCAG 2.2 level AA.

## What VaneUI does for you

### Focus, contrast and input

**Every interactive component shows a visible focus ring from the keyboard.** Components use `:focus-visible`, so a click on a button shows no ring, while a text field shows its focus on a click as well. The ring color is the focus token of the appearance (`--color-focus-*`), blue for the neutral appearances, and it reaches 3:1 against the page in light and dark. A focused `Input`, `Textarea` or `Select` draws a line along its edge and a 3px halo around it.

**Text in the default tokens reaches 4.5:1** on the light page, the dark page and a dark Card. The edges of `Checkbox`, `Radio` and `Switch` reach 3:1, because the edge is all that shows the control. Text fields keep a lighter hairline and rely on their label, placeholder and size. The [Color](/docs/foundations/color) page lists the tokens and what is guaranteed.

**The `prefers-contrast: more` layer** darkens secondary and tertiary text and moves borders and the off-Switch track to 3:1 or more, with no code on your side.

**Toggles get a 24px target.** A `Checkbox`, `Radio` or `Switch` smaller than 24px takes the pointer in an invisible area around its box, up to 24px wide and up to 24px tall within the line it sits on (WCAG 2.5.8).

### Keyboard, native elements and dialogs

**Components use native elements where they exist.** `Button` renders `<button>`, and `<a>` with `href`. `Accordion` is native `<details>`, so the browser owns open state, Enter and Space, and find-in-page. Each segment of a `SegmentedControl` is a native radio, so the arrow keys move the selection and a form submits it. `Checkbox`, `Radio` and `Switch` are native inputs.

**`Modal` traps focus, makes the page behind it inert and closes on Escape and on an outside click.** A `Popup` or `Menu` closes on Escape and outside click, and a Menu supports arrow-key navigation.

**Triggers get the ARIA that fits them.** The trigger of a `Menu` or `PopupTrigger` that renders a Button, IconButton or link receives `aria-haspopup`, `aria-expanded` and, while open, `aria-controls`. A `Tooltip` describes its trigger and shows on keyboard focus as well as hover.

### Live regions, busy state and hidden text

- `Alert` is a live region: `role="alert"`, or `role="status"` with `polite`.
- `Spinner` has `role="status"`.
- `Progress` has `role="progressbar"` with `value` and `max`, or the indeterminate state.
- `skeleton` sets `aria-busy="true"` and `inert` on the element, so a placeholder takes no focus and is hidden from screen readers. Announce the wait yourself, as shown below.
- `srOnly` hides text visually and keeps it for assistive technology. On `Checkbox`, `Radio` and `Switch` it hides the control but keeps the input in the tab order.

```tsx demo
<Col>
  <Text srOnly role="status">Loading profile</Text>
  <Card skeleton>
    <Title>Maya Okafor</Title>
    <Text>Product designer</Text>
  </Card>
</Col>
```

### User preferences and writing direction

- **Reduced motion:** transitions and animations on accordions, the segmented control, the NavLink glide and overlays stop or shorten under `prefers-reduced-motion: reduce`. See [Motion](/docs/foundations/motion).
- **RTL:** list indents, the Blockquote accent border and icon margins use logical properties and flip under `dir="rtl"`. Use `textStart` and `textEnd` for alignment that follows the direction, and `textLeft` and `textRight` only when a side is meant physically.

## What each screen needs from you

**Give every `IconButton`, `Spinner`, `Progress` and option group an `aria-label`.** A control with only an icon, a bar or a group of options has no text for a screen reader.

```tsx demo
<Row>
  <IconButton aria-label="Open settings"><Settings /></IconButton>
  <Spinner aria-label="Saving" />
  <Progress aria-label="Upload" value={60} />
</Row>
```

**Label every field through `Field` or `Label`.** `Field` generates the id, points the label at the control and links help and error text with `aria-describedby`. A bare `Input` with only a placeholder has no label. An `error` on a Field also marks the control invalid (`aria-invalid`), and a screen reader reads the message with the control.

```tsx demo
<Field label="Email" description="We never share it." error="Enter an address like name@example.com">
  <Input type="email" />
</Field>
```

**Mark buttons that do not submit.** `Button` and `IconButton` set no `type`, so inside a `<form>` each is a submit button. Pass `type="button"` on Cancel, Add row and toggles, and `type="submit"` on the one that submits.

**Describe images, or say they are decoration.** Give `Img` and `Avatar` an `alt` or `name`. Use `alt=""` when the image repeats nearby text.

**Keep one `PageTitle` (the `<h1>`) per page and headings in order.** Go `PageTitle`, `SectionTitle`, `Title` without skipping a level. To change the look, change the size with a size prop and keep the level. See [Typography](/docs/foundations/typography).

**Write link text that names the destination.** "Read the billing guide" works out of context. "Click here" does not. See [Writing UI text](/docs/foundations/writing-ui-text).

**Never show status by color alone.** A `Badge danger dot` with no text is invisible to a screen reader unless it has an `aria-label`. Prefer a visible word.

**Check with the keyboard and at 200% zoom.** Press Tab through the screen: focus moves in reading order, never disappears and never gets trapped outside a dialog. At 200% zoom and at 320px wide, nothing scrolls sideways or overlaps.

## Accessibility checklist by component

| Component | What you add |
|-----------|--------------|
| `IconButton`, `ModalCloseButton` | `aria-label` that names the action |
| `Spinner`, `Progress` | `aria-label` that names the work |
| `SegmentedControl`, `AvatarGroup` | `aria-label` that names the group |
| `Input`, `Textarea`, `Select` | A `Field` or `Label`, or an `aria-label` |
| `Checkbox`, `Radio`, `Switch` | Text inside a `Label`, or an `aria-label` |
| `Button` in a form | `type="button"` or `type="submit"` |
| `Img`, `Avatar` | `alt` or `name`, or `alt=""` for decoration |
| `Badge` with `dot` and no text | `aria-label` |
| `Modal` | A visible title, and a reachable way to close it |
| `Menu`, `PopupTrigger` | A Button, IconButton or link as the trigger, not a `Badge` or `Card` |
| `Tooltip` | A trigger that is focusable. Do not put required information only in a tooltip |
| `skeleton` | A `role="status"` message that announces the wait |

## Where components document their own checks

Three component pages have an accessibility section with the details: [IconButton](/docs/basic-components/icon-button), [Tooltip](/docs/overlay-components/tooltip) and [Modal](/docs/overlay-components/modal). For the words on buttons, labels and errors, see [Writing UI text](/docs/foundations/writing-ui-text).

## Changing the defaults that affect accessibility

If you change tokens, check them again: text needs 4.5:1, control edges and focus indicators need 3:1, in both schemes. The [contrast checker](/tools/contrast-checker) measures a pair, and [Checking Color Contrast in Light and Dark Mode](/docs/guides/color-contrast-light-dark) explains the thresholds. To change a token, see [CSS variables](/docs/customization/css-variables) and [Dark mode](/docs/customization/dark-mode).
