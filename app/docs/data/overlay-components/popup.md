---
componentKey: popup
importPath: 'import { Popup, PopupTrigger } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/popup/Popup.tsx
since: 1.0.0
---

A Popup is a small panel that floats beside the button that opened it, such as a filter panel or a hover card. The rest of the page stays usable. Wrap your button in `PopupTrigger`, and it opens and closes the panel for you. Use `Popup` on its own when your code has to decide when the panel shows.

## Basic usage

Give `PopupTrigger` a button as its child and put the panel's content in `content`. `PopupTrigger` keeps the open state, so you need no `useState`. A click outside or `Escape` closes the popup.

```tsx demo
<PopupTrigger content={<Text>The Team plan has 10 seats, unlimited projects and email support.</Text>}>
  <Button>What is included?</Button>
</PopupTrigger>
```

## Popup, Menu, Tooltip or Modal: choosing the right one

A Popup holds content or controls tied to one button: a filter panel, a share box, a hover card, suggestions under a search field.

- A list of actions is a [Menu](/docs/overlay-components/menu): it adds arrow keys and type-to-find.
- A short hint that names or explains a control is a [Tooltip](/docs/overlay-components/tooltip).
- One choice out of a list in a form is a [Select](/docs/form-components/select).
- A task the user must finish or cancel before going on is a [Modal](/docs/overlay-components/modal).

## PopupTrigger (hover)

Set `triggerOnHover` for a preview, such as a card about a person. It also opens on keyboard focus. The popup stays open while the pointer moves onto it.

```tsx demo
<PopupTrigger
  triggerOnHover
  openDelay={200}
  content={
    <Row>
      <Avatar src="/images/avatars/maya-okafor.svg" name="Maya Okafor" />
      <Col noGap>
        <Text fontSemibold>Maya Okafor</Text>
        <Text sm secondary>Product designer</Text>
        <Text sm secondary>maya@example.com</Text>
      </Col>
    </Row>
  }
>
  <Button ghost>Maya Okafor</Button>
</PopupTrigger>
```

## PopupTrigger (focus)

Set `triggerOnFocus` to open the popup while a field has focus, for example for search suggestions. For a list the user picks from, also give the `Input` `role="combobox"`.

```tsx demo
<PopupTrigger
  triggerOnFocus
  content={<Text sm>Recent searches: Button, Card, Table</Text>}
>
  <Input aria-label="Search components" placeholder="Search components" />
</PopupTrigger>
```

## Controlled Popup with `anchorRef`

`Popup` on its own needs three things: `open`, `onClose` and `anchorRef`, a ref to the element it sits beside. Give it an `aria-label` too. It is a dialog, and a screen reader announces a dialog by its name.

```tsx demo
const [open, setOpen] = useState(false);
const anchorRef = useRef<HTMLButtonElement>(null);

return (
  <>
    <Button ref={anchorRef} onClick={() => setOpen(!open)}>Delivery times</Button>
    <Popup
      open={open}
      onClose={() => setOpen(false)}
      anchorRef={anchorRef}
      placeBottomStart
      aria-label="Delivery times"
    >
      <Text>Orders placed before noon ship the same day.</Text>
    </Popup>
  </>
);
```

## Filter panel with controls

Put fields and buttons straight into `content`. The popup already has a border, padding and a shadow, so you need no `Card` inside it. To close the popup from a button inside, pass `open` and `onOpenChange`.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <PopupTrigger
    open={open}
    onOpenChange={setOpen}
    content={
      <Col>
        <Field label="Status">
          <Select>
            <option>All</option>
            <option>Open</option>
            <option>Closed</option>
          </Select>
        </Field>
        <Label row><Checkbox />Only my items</Label>
        <Button filled onClick={() => setOpen(false)}>Apply</Button>
      </Col>
    }
  >
    <Button>Filters</Button>
  </PopupTrigger>
);
```

## All 12 placements

`placeTop`, `placeBottom`, `placeLeft` and `placeRight` pick the side. Add `Start` or `End` to line the popup up with one edge of the button. Pass one of them; the default is `placeBottom`.

```tsx demo
<Grid3>
  {ComponentKeys.placement.map((placement) => (
    <PopupTrigger
      key={placement}
      popupProps={{ [placement]: true }}
      content={<Text>{placement}</Text>}
    >
      <Button>{placement}</Button>
    </PopupTrigger>
  ))}
</Grid3>
```

When there is no room on the side you asked for, the popup opens on another side and stays inside the window. The `data-placement` attribute tells you which side it took.

## Popups taller than the room

A popup taller than the room on both sides of its button opens on the side with more room and scrolls inside itself. Popups centered beside their button (`placeLeft`, `placeRight`) are the exception.

Add `scrollFade` to fade the edges where more content is scrolled away. In browsers without scroll-driven animations there is no fade.

```tsx
<Popup scrollFade open={open} onClose={onClose} anchorRef={anchorRef} aria-label="Release notes">
  {longContent}
</Popup>
```

## Match anchor width

`matchWidth` makes the popup as wide as its button, as in a dropdown under a full-width button.

```tsx demo
<PopupTrigger
  popupProps={{ matchWidth: true }}
  content={<Text>Your three latest projects appear here.</Text>}
>
  <Button wFull>Recent projects</Button>
</PopupTrigger>
```

## Arrow indicator

`arrow` adds a pointer from the popup to its button. `offset` sets the gap between them (`4` pixels by default), measured from the tip of the arrow.

```tsx demo
<PopupTrigger
  popupProps={{ arrow: true }}
  content={<Text>Only admins can change the billing email.</Text>}
>
  <Button>Why is this locked?</Button>
</PopupTrigger>
```

## Size, shape, variant and appearance

Pass these in `popupProps`. A larger size has more padding and rounder corners. Text in a Popup is smaller than on the page, on the same [scale as inside a Card](/docs/foundations/typography#panel-scale-inside-cards-dialogs-and-popups).

```tsx demo
<Row flexWrap>
  <PopupTrigger popupProps={{ xs: true }} content={<Text xs>Extra small popup</Text>}>
    <Button>xs</Button>
  </PopupTrigger>
  <PopupTrigger content={<Text>Medium popup, the default</Text>}>
    <Button>md</Button>
  </PopupTrigger>
  <PopupTrigger popupProps={{ xl: true }} content={<Text>Extra large popup</Text>}>
    <Button>xl</Button>
  </PopupTrigger>
  <PopupTrigger popupProps={{ sharp: true }} content={<Text>Sharp corners</Text>}>
    <Button>sharp</Button>
  </PopupTrigger>
  <PopupTrigger popupProps={{ filled: true, info: true }} content={<Text>Filled info popup</Text>}>
    <Button>filled info</Button>
  </PopupTrigger>
</Row>
```

## Closing only from inside

A click outside and `Escape` close a popup. Turn both off with `closeOnClickOutside={false}` and `closeOnEscape={false}`, and put a close button inside.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <PopupTrigger
    open={open}
    onOpenChange={setOpen}
    popupProps={{ closeOnClickOutside: false, closeOnEscape: false }}
    content={
      <Col itemsStart>
        <Text>Copy your recovery code before you close this.</Text>
        <Button onClick={() => setOpen(false)}>I copied it</Button>
      </Col>
    }
  >
    <Button>Show recovery code</Button>
  </PopupTrigger>
);
```

## Top layer

An open Popup sits above everything on the page, so you need no `z-index`. A parent with `overflow: hidden` or a `transform` does not clip it. A popup opened from a [Modal](/docs/overlay-components/modal) sits above the dialog. [Top layer and stacking](/docs/overlay-components/modal#top-layer-and-stacking) covers your own elements that must show above an overlay.

## Other props

`Popup` takes these props. With `PopupTrigger`, pass them in `popupProps`. The exceptions are `anchorRef` and `onClose`, which `PopupTrigger` sets itself, and `open`, `defaultOpen`, `onOpenChange` and `disabled`, which go on `PopupTrigger`.

| Prop | Default | Description |
|------|---------|-------------|
| `anchorRef` |   | Ref to the element the popup sits beside. Required |
| `open` |   | Whether the popup is open |
| `onClose` |   | Called on `Escape` or a click outside |
| `defaultOpen` | `false` | Open at first, when you do not pass `open` |
| `onOpenChange` |   | Called with the new open state |
| `offset` | `4` | Gap to the button in pixels; with `arrow`, measured from the arrow tip |
| `arrow` | `false` | Show a pointer to the button |
| `matchWidth` | `false` | Make the popup as wide as its button |
| `style` |   | Added to the positioning styles, which win on a conflict |
| `closeOnEscape` | `true` | Close on `Escape` |
| `closeOnClickOutside` | `true` | Close on a click outside the popup and its button |
| `modal` | `false` | Keep `Tab` inside, move focus in and back, and set `aria-modal` |
| `autoFocus` | `false` | Move focus into the popup when it opens (`modal` does this too, and so does a click `PopupTrigger`) |
| `role` | `"dialog"` | ARIA role |
| `portal` | `true` | Render at the end of `<body>` |
| `keepMounted` | `false` | Keep the popup in the page while closed |
| `hideWhenDetached` | `false` | Hide when the button scrolls out of view |
| `disabled` | `false` | Keep the popup from opening |
| `noAnimation` | `false` | Turn off the open and close animation |
| `transitionDuration` | `200` | Animation length in ms |
| `onEnterComplete` |   | Called when the open animation ends |
| `onExitComplete` |   | Called when the close animation ends |

`PopupTrigger` takes these:

| Prop | Default | Description |
|------|---------|-------------|
| `content` |   | What the popup shows. Required |
| `open` |   | Whether the popup is open |
| `defaultOpen` | `false` | Open at first. The button can close and reopen it |
| `onOpenChange` |   | Called with the new open state |
| `disabled` | `false` | Keep the popup from opening |
| `triggerOnClick` | `true` if no other trigger is set | Open and close on click |
| `triggerOnHover` | `false` | Open on pointer hover and keyboard focus |
| `triggerOnFocus` | `false` | Open on focus |
| `openDelay` | `0` | Milliseconds before it opens on hover |
| `closeDelay` | `150` | Milliseconds before it closes after the pointer leaves |
| `popupProps` |   | Props for the `Popup` inside |
| `popupId` | generated | Id of the popup, used by `aria-controls` |

This popup sits a little farther from its button and opens without an animation.

```tsx demo
<PopupTrigger
  popupProps={{ offset: 8, noAnimation: true }}
  content={<Text>Exports include the last 90 days.</Text>}
>
  <Button>About exports</Button>
</PopupTrigger>
```

## Popup do and don't

**Do:** open a Popup from a `Button` or `IconButton`, because a keyboard can reach it and a screen reader says that it opens something.

```tsx demo
<PopupTrigger content={<Text sm>Three filters applied: status, owner and date.</Text>}>
  <Button>Active filters</Button>
</PopupTrigger>
```

**Don't:** put the trigger on a `Badge`, `Avatar` or `Card`, because a keyboard cannot reach it; `PopupTrigger` warns in development. Wrap it in an `IconButton` instead.

```tsx
<PopupTrigger content={<Text sm>Three filters applied</Text>}>
  <Badge>Filters</Badge>
</PopupTrigger>
```

**Do:** use a click `PopupTrigger` for a panel with controls, because it moves focus into the popup and back to the button. **Don't:** open a `Popup` with controls and neither `autoFocus` nor `modal`, because focus then stays on the button.

**Do:** give a `Popup` used on its own an `aria-label` or `aria-labelledby`. **Don't:** leave it unnamed. `PopupTrigger` names its popup after the button, but a `Popup` cannot name itself.

**Do:** keep a close button inside a popup that ignores outside clicks and `Escape`. **Don't:** leave the trigger as the only way out.

## Popup keyboard and screen reader support

A Popup is a `<div>` with `role="dialog"`, or the `role` you pass, placed at the end of `<body>`. A long popup with no control in it can be reached with `Tab`, so a keyboard can scroll it.

| Key | Action |
|-----|--------|
| `Escape` | Closes the topmost open popup (`closeOnEscape`) |
| `Tab` | With `modal`, stays inside the popup; otherwise moves through the page as usual |
| `Enter`, `Space` | On the button, opens or closes a click `PopupTrigger` |

- **Focus in.** A click `PopupTrigger` moves focus to the first control inside, or to the popup itself. Hover and focus modes leave focus on the trigger, and the popup stays open while focus moves from the trigger into it. A `Popup` on its own moves focus only with `autoFocus` or `modal`.
- **Focus back.** When a `PopupTrigger` popup closes with focus inside it, focus returns to the button. A `Popup` on its own does this only with `modal`.
- **What VaneUI adds.** A button or link gets `aria-haspopup`, `aria-expanded` and, while open, `aria-controls`. A text field, textarea or select gets only `aria-controls`, and the popup takes the field's label as its name. An `Input` with `role="combobox"` gets `aria-expanded` too.
- **What you add.** A name for a `Popup` on its own, `role="combobox"` on an `Input` with suggestions to pick from, and a close button when you turn off both ways to dismiss.

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

Set app-wide Popup defaults with `ThemeProvider`'s `themeDefaults`, under `popup`. Menu dropdowns and tooltips have their own nodes, `menu.popup` and `tooltip`.

```tsx demo
<ThemeProvider themeDefaults={{ popup: { sm: true } }}>
  <PopupTrigger content={<Text>Every Popup in this provider is sm</Text>}>
    <Button>Open popup</Button>
  </PopupTrigger>
</ThemeProvider>
```

## Frequently asked questions

### Does focus move into a Popup when it opens?

It depends on how you open it. A click `PopupTrigger` moves focus to the first control inside. A `Popup` on its own leaves focus where it is unless you set `autoFocus` or `modal`. In both cases `Tab` from the button goes into the open popup, and `Tab` from its last control goes on to the control after the button.

### Why don't the styles of the surrounding element reach my Popup?

The Popup is placed at the end of `<body>`, not inside your element. A selector such as `.sidebar .vane-popup`, or a color or font set on a parent, does not apply to it. It does keep the direction, `lang`, `data-theme`, seed colors, corner scales and fonts of the place it opened from. Style it with its own props and `className`, or set `portal={false}` to render it in place.

### How do I close a PopupTrigger popup from a button inside it?

Keep the open state in your component. Pass it as `open`, update it in `onOpenChange`, and set it to `false` in the button's `onClick`, as in the [filter panel](#filter-panel-with-controls). A click on the trigger, an outside click and `Escape` then keep working.

### Which browsers does Popup work in?

Popup works in every current browser. Where CSS anchor positioning is missing, a small script places it. [Browser support](/docs/reference/browser-support) lists what older browsers do differently.
