Accessibility in VaneUI is split in two. Components handle the parts that live in a component: focus indication, contrast of the default tokens, keyboard behavior, native elements and live regions. They cannot handle what depends on your content: what a control is called, which heading comes first, whether a link says where it goes. This page lists both halves, so you know what to leave alone and what to check on every screen. It targets WCAG 2.2 level AA.

## Accessibility the components handle for you

### Focus, contrast and input

**Every interactive component shows a visible focus ring from the keyboard.** Components use `:focus-visible`, so a click on a button shows no ring, while a text field shows its focus on a click as well. The ring color is the focus token of the appearance (`--color-focus-*`), blue for the neutral appearances, and it reaches 3:1 against the page in light and dark. A focused `Input`, `Textarea` or `Select` draws a line along its edge and a 3px halo around it. A ghost field draws both in the color of a ring around a control (the fill's text color on a fill). A filled field draws its line in its own text color. An invalid field keeps its danger line and shows focus by a full-strength halo. A read-only field is not faded: it paints a muted gray, and its value and edge stay at full strength.

**Text in the default tokens reaches 4.5:1** on the light page, the dark page and a dark Card. A placeholder is lighter than the value on purpose, and the [Input](/docs/form-components/input#variants) page has its figures. The edges of `Checkbox`, `Radio` and `Switch` reach 3:1, because the edge is all that shows the control. From `@vaneui/ui` 1.15.0 the line of an outline text field (`Input`, `Textarea`, `Select`) reaches 3:1 against the page, a Card and the field's own background. Still keep a visible label (`Field` or `Label`) on every field: the label identifies the field, and a placeholder does not. The [Color Tokens](/docs/foundations/color-tokens#what-the-default-colors-guarantee-for-contrast) page lists the tokens and what is guaranteed.

**The `prefers-contrast: more` layer** darkens secondary and tertiary text and moves borders and the off-Switch track to 3:1 or more, with no code on your side.

**Toggles get a 24px target.** A `Checkbox`, `Radio` or `Switch` smaller than 24px takes the pointer in an invisible area around the control, up to 24px wide and up to 24px tall within the line it sits on. The heights of the other controls are in the [WCAG 2.2 section](#wcag-2-2-criteria-for-sticky-headers-targets-and-sign-in-forms) below.

### Keyboard, native elements and dialogs

**Components use native elements where they exist.** `Button` renders `<button>`, and `<a>` with `href`. `Accordion` is native `<details>`, so the browser owns open state, Enter and Space, and find-in-page. Each segment of a `SegmentedControl` is a native radio, so the arrow keys move the selection and a form submits it. `Checkbox`, `Radio` and `Switch` are native inputs.

**`Modal` traps focus, makes the page behind it inert and closes on Escape and on an outside click.** Focus returns to the control that opened it, and `initialFocus` picks the control that takes focus first. A `Popup` or `Menu` closes on Escape and outside click, and a Menu supports arrow-key navigation.

**An open popup follows its trigger in the Tab order.** Its content renders at the end of `<body>`, but Tab from the trigger goes into it, and Tab from the last control of the popup goes on to the control after the trigger (Shift+Tab walks back the same way). A `Menu` closes on Tab and moves on from its trigger. Focus returns to the trigger when a popup closes only if it was inside the popup, so pointing at a trigger and away never moves focus.

**Triggers get the ARIA that fits them.** The trigger of a `Menu` or `PopupTrigger` that renders a Button, IconButton or link receives `aria-haspopup`, `aria-expanded` and, while open, `aria-controls`. A `Tooltip` describes its trigger and shows on keyboard focus as well as hover.

### Live regions, busy state and hidden text

- `Alert` is a live region: `role="alert"` by default, which interrupts the screen reader, or `role="status"` with `polite`, which waits for a pause.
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

- **Reduced motion:** transitions and animations on accordions, the segmented control, the NavLink glide and overlays stop under `prefers-reduced-motion: reduce`, and the change happens at once. See [Motion](/docs/foundations/motion).
- **RTL:** list indents, the Blockquote accent border and icon margins use logical properties and flip under `dir="rtl"`. `Text`, the titles, `NavLink`, `MenuItem`, `MenuLabel`, `Th`, `Td`, `Caption` and a `Field`'s messages default to `textStart` (since 1.14.0), so their text follows the direction without a prop. Use `textStart` and `textEnd` elsewhere for alignment that follows the direction, and `textLeft` and `textRight` only when a side is meant physically.
- **RTL overlays and menus:** a portaled `Modal`, `Popup`, `Menu`, `Tooltip` or `Overlay` takes the direction, `lang` and `data-theme` of the place it opens from. A submenu opens toward the inline end, and the arrow keys follow. `Code` and `Kbd` read in their own direction inside right-to-left text, so `Ctrl+/` keeps its order.
- **Forced colors** (a Windows contrast theme): edges draw in `ButtonBorder`, a field's focus in `Highlight`, and a selected, current or pressed item in `Highlight` with `HighlightText`. Marks take the text color and skeletons `GrayText`.
- **Print:** a dark page or region prints in the light scheme. Checked toggles, `Progress`, the selected segment, the `Badge` dot, `Divider` and filled components print their backgrounds.
- **Reflow:** a long token such as a URL or a key breaks inside `Link`, `Label`, `Alert`, `Tooltip`, `MenuItem` and `MenuLabel` text, so a phone page does not scroll sideways.

## Accessibility checks each screen needs from you

**Give every `IconButton`, `Spinner`, `Progress` and option group an `aria-label`.** A control with only an icon, a bar or a group of options has no text for a screen reader.

```tsx demo
<Row>
  <IconButton aria-label="Open settings"><Settings /></IconButton>
  <Spinner aria-label="Saving" />
  <Progress aria-label="Upload" value={60} />
</Row>
```

**Give every field a visible label through `Field` or `Label`.** `Field` generates the id, points the label at the control and links the help text (its `description` prop) and the error with `aria-describedby`. A bare `Input` with only a placeholder has no label: browsers use the placeholder as the field's name only as a last fallback, it is gray text, and it disappears once the field has a value, so the visitor loses what the field is for. The field's 3:1 edge shows where it is, but not what it asks for. An `error` on a Field also marks the control invalid (`aria-invalid`), and a screen reader reads the message with the control.

```tsx demo
<Field label="Email" description="Used only for sign-in and receipts." error="Enter an address like name@example.com">
  <Input type="email" />
</Field>
```

**Mark buttons that do not submit.** `Button` and `IconButton` set no `type`, so inside a `<form>` each is a submit button. Pass `type="button"` on Cancel, Add row and toggles, and `type="submit"` on the one that submits.

**Describe images, or say they are decoration.** Give `Img` and `Avatar` an `alt` or `name`. Use `alt=""` when the image repeats nearby text.

**Keep one `PageTitle` (the `<h1>`) per page and heading levels in order.** Go `PageTitle`, `SectionTitle`, `Title` without skipping a level. `tag` changes the level (`<Title tag="h2">`), and a size prop changes the look, so pick the level the outline needs and the size the design needs. See [Typography](/docs/foundations/typography).

**Write link text that names the destination.** "Read the billing guide" works out of context. "Click here" does not. See [Writing UI text](/docs/foundations/writing-ui-text).

**Never show status by color alone.** A dot next to a word is fine: `<Badge danger dot>Suspended</Badge>`. A dot alone needs an `aria-label` for a screen reader, and on screen it still shows the status by color only, so put the word next to it.

**Announce routine updates politely.** An `Alert` interrupts by default, which suits an error or something time-critical. For a message that can wait ("Changes saved", "Sync finished"), pass `polite`.

**Check with the keyboard and at 200% zoom.** Press Tab through the screen: focus moves in reading order, never disappears, never hides under a sticky header and never gets trapped outside a dialog. At 200% zoom and at 320px wide, nothing scrolls sideways or overlaps.

## WCAG 2.2 criteria for sticky headers, targets and sign-in forms

WCAG 2.2 added criteria that depend on how you build a screen more than on any one component.

**Keep a focused control visible under a sticky header ([2.4.11 Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)).** When Tab moves to a control near the top of the screen, the browser scrolls it into view, and a sticky header can cover it. VaneUI's `sticky` sets the header's position only. Set `scroll-padding-top` on the scrolling element, usually `html`, to the header's height (and `scroll-padding-bottom` for a bar stuck to the bottom), so the browser scrolls focused content clear of it.

```css
html { scroll-padding-top: 4rem; } /* the sticky header's height */
```

**Make every pointer target at least 24px, or keep small ones apart ([2.5.8 Target Size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).** A target smaller than 24 by 24px passes when a 24px circle centered on it touches no other target or its circle, and a link inside a sentence is exempt. Heights of the interactive components, measured:

| Component | Height `xs` / `sm` / `md` / `lg` / `xl` | Meets 24px |
|-----------|-------------------------------------------|------------|
| `Button`, `IconButton` (square), `Input`, `Select` | 24 / 32 / 36 / 40 / 48px | At every size |
| `Textarea` | Three lines of text plus padding, or its `rows` | At every size |
| `NavLink`, `MenuItem` | 24 / 32 / 36 / 40 / 48px | At every size |
| `Checkbox`, `Radio`, `Switch` | 14 to 26px | At every size, through the 24px pointer area |
| A segment of a `SegmentedControl` | 20 / 26 / 30 / 32 / 40px | From `sm`; at `xs` through the spacing rule, while each segment is at least 24px wide |
| `Badge` with `href` | 16 / 20 / 24 / 28 / 32px | From `md`; at the default `sm`, keep space around it |
| `Chip` with `href` | 16 / 20 / 24 / 28 / 32px | From `md`, the default; at `xs` and `sm`, keep space around it |

**Do not ask for the same information twice ([3.3.7 Redundant Entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)).** In a checkout or a multi-step form, fill in what the user already gave, or offer it as a choice: a "Same as shipping address" `Checkbox` instead of a second address form.

**Let people paste and use a password manager ([3.3.8 Accessible Authentication](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)).** Give sign-in fields an `autoComplete` token (`username`, `current-password`, `new-password`, `one-time-code`), never block paste in a password or code field, and do not make a puzzle the only way in. `Field` passes `autoComplete` to the control it renders.

**Do:** sign-in fields that a password manager fills.

```tsx demo
<Col>
  <Field label="Email" type="email" autoComplete="username" />
  <Field label="Password" type="password" autoComplete="current-password" />
</Col>
```

**Don't:** stop the user from pasting a password or a code.

```tsx
<Field label="Password">
  <Input type="password" onPaste={(event) => event.preventDefault()} />
</Field>
```

## Accessibility checklist by component

| Component | What you add |
|-----------|--------------|
| `IconButton`, `ModalCloseButton` | `aria-label` that names the action |
| `Spinner`, `Progress` | `aria-label` that names the work |
| `SegmentedControl`, `AvatarGroup` | `aria-label` that names the group |
| `Input`, `Textarea`, `Select` | A visible label through `Field` or `Label` |
| `Checkbox`, `Radio`, `Switch` | Text inside a `Label`, or an `aria-label` |
| `Button` in a form | `type="button"` or `type="submit"` |
| `Img`, `Avatar` | `alt` or `name`, or `alt=""` for decoration |
| `Badge` with `dot` | The status word next to it; a dot alone also needs an `aria-label` |
| `Alert` | `polite` unless the message is urgent |
| `Modal` | A visible title, and a reachable way to close it |
| `Menu`, `PopupTrigger` | A Button, IconButton or link as the trigger, not a `Badge` or `Card` |
| `Tooltip` | A trigger that is focusable. Do not put required information only in a tooltip |
| `skeleton` | A `role="status"` message that announces the wait |
| `sticky` header | `scroll-padding-top` on the scrolling element |

## Where components document their own checks

Three component pages have an accessibility section with the details: [IconButton](/docs/basic-components/icon-button), [Tooltip](/docs/overlay-components/tooltip) and [Modal](/docs/overlay-components/modal). For the words on buttons, labels and errors, see [Writing UI text](/docs/foundations/writing-ui-text).

## Changing the defaults that affect accessibility

If you change tokens, check them again: text needs 4.5:1, control edges and focus indicators need 3:1, in both schemes. The [contrast checker](/tools/contrast-checker) measures a pair, and [Checking Color Contrast in Light and Dark Mode](/docs/guides/color-contrast-light-dark) explains the thresholds. To change a token, see [CSS variables](/docs/customization/css-variables) and [Dark mode](/docs/customization/dark-mode).
