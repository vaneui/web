---
componentKey: popup
importPath: 'import { Popup } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/popup/Popup.tsx
since: 0.9.0
---

Popup holds content that floats beside the element that opened it, and Menu and Tooltip are built on it. It renders a `<div>` with `role="dialog"` unless `role` says otherwise. For a short hover hint, use a [Tooltip](/docs/overlay-components/tooltip); for a dialog that blocks the page, use a [Modal](/docs/overlay-components/modal). Its surface defaults are `md`, `flex column`, `padding`, `gap`, `squircle`, `border`, `shadow`, `primary`, `outline`, `wFit` and `placeBottom`.

> **Browser support:** Popup uses the CSS Anchor Positioning API (Chrome/Edge 129+, for the `span-*` alignment it relies on). Browsers without it (before Safari 26 and Firefox 147) get a small script that places the popup on open, on scroll and resize, and when the popup changes size. It puts the popup on the requested side, or the other one when it does not fit and that one has more room, and keeps it in the window and no taller than the room. This script is smaller from `@vaneui/ui` 1.8.6, and it no longer watches the whole page for layout changes that move the anchor without a scroll or a resize.

## Basic usage

A controlled floating element anchored to a button. Closes on outside click or `Escape`. Pass an `anchorRef` pointing at the trigger element.

```tsx demo
const [open, setOpen] = useState(false);
const anchorRef = useRef<HTMLButtonElement>(null);

return (
  <>
    <Button ref={anchorRef} onClick={() => setOpen(!open)}>Toggle</Button>
    <Popup open={open} onClose={() => setOpen(false)} anchorRef={anchorRef}>
      <Text>Popup content</Text>
    </Popup>
  </>
);
```

## Uncontrolled with `defaultOpen`

Skip `open`/`onClose` and let Popup manage its own state. Use `onOpenChange` to react to opens/closes without owning the state.

```tsx demo
const anchorRef = useRef<HTMLButtonElement>(null);

return (
  <>
    <Button ref={anchorRef}>Trigger</Button>
    <Popup defaultOpen anchorRef={anchorRef} onOpenChange={(o) => console.log(o)}>
      <Text>Uncontrolled popup</Text>
    </Popup>
  </>
);
```

## PopupTrigger (click)

`PopupTrigger` is a convenience wrapper that manages open/close state and ref wiring automatically. No `useState` or `useRef` needed: wrap the trigger element and provide popup content via the `popup` prop. Default trigger mode is `"click"`.

```tsx demo
<PopupTrigger popup={<Text sm>Click-triggered popup</Text>}>
  <Button>Click Me</Button>
</PopupTrigger>
```

## PopupTrigger (hover)

Set `triggerOnHover` to show on mouse enter and hide on mouse leave. `openDelay` (default `0`) delays appearance; `closeDelay` (default `150`) delays dismissal so the user can move the cursor over the popup. Keyboard focus also opens it for accessibility.

```tsx demo
<PopupTrigger
  triggerOnHover
  openDelay={200}
  popup={<Text sm>Tooltip text</Text>}
>
  <Button>Hover Me</Button>
</PopupTrigger>
```

## PopupTrigger (focus)

Set `triggerOnFocus` to show on focus and hide on blur. Useful for search autocomplete, input hints, and dropdown suggestions.

```tsx demo
<PopupTrigger
  triggerOnFocus
  popup={<Text sm>Search suggestions...</Text>}
>
  <Input placeholder="Search..." />
</PopupTrigger>
```

The attributes `PopupTrigger` adds follow the element its child renders. A button or link gets `aria-haspopup`, `aria-expanded` and, while open, `aria-controls`. A text field, textarea or select gets only `aria-controls`, since ARIA does not allow the other two on a text field, and the popup is named after the field's label: its `aria-label`, its `Label` or `Field`, or its placeholder. For the combobox pattern give the `Input` `role="combobox"`; it then gets `aria-expanded` as well. `aria-haspopup` takes the value ARIA has for the popup's `role` (`dialog` for an `alertdialog`) and is left off for a role without one. This needs `@vaneui/ui` 1.13.2 or later.

## All 12 placements

Placement is set via boolean props: `placeTop`, `placeTopStart`, `placeTopEnd`, `placeBottom`, `placeBottomStart`, `placeBottomEnd`, `placeLeft`, `placeLeftStart`, `placeLeftEnd`, `placeRight`, `placeRightStart`, `placeRightEnd`. Exactly one wins (first-truthy per category). Default is `placeBottom`.

```tsx demo
const ref = useRef<HTMLButtonElement>(null);
const [open, setOpen] = useState(false);

return (
  <>
    <Button ref={ref} onClick={() => setOpen(!open)}>Anchor</Button>

    {/* Above the anchor, aligned to the anchor's left edge */}
    <Popup placeTopStart open={open} onClose={() => setOpen(false)} anchorRef={ref}>
      <Text>Top Start</Text>
    </Popup>

    {/* Centered to the right of the anchor */}
    <Popup placeRight open={open} onClose={() => setOpen(false)} anchorRef={ref}>
      <Text>Right</Text>
    </Popup>

    {/* Below the anchor, aligned to the anchor's right edge */}
    <Popup placeBottomEnd open={open} onClose={() => setOpen(false)} anchorRef={ref}>
      <Text>Bottom End</Text>
    </Popup>
  </>
);
```

When the requested placement would overflow the viewport, a popup aligned to an edge of its anchor (`placeBottomStart` and the others) tries the other side, the other edge, then both, so in a corner of the screen it opens above its anchor on the other side; a centered one (`placeTop`, `placeBottom`) flips to the other side and then shifts along it. The resolved placement is in the `data-placement` attribute. The edge-aligned order needs `@vaneui/ui` 1.13.0 or later.

## Popups taller than the room

A popup taller than the room on both sides of its anchor takes the roomier side and scrolls inside itself, placed by the browser. A popup that fits on its own side or the other one goes there as before. Every popup gets this, not only a [Menu](/docs/overlay-components/menu), so a long popup no longer runs off the screen. Popups centred beside their anchor (`placeLeft`, `placeRight`) are excepted. This needs `@vaneui/ui` 1.8.6 or later; before it, Popup measured the room beside a menu's trigger on every scroll and resize and wrote it to `--popup-scroll-max-height`, a variable that no longer exists.

Add `scrollFade` to fade the edges of the scrolling content where more is scrolled away (`@vaneui/ui` 1.8.6 or later, in browsers with scroll-driven animations: Chrome 115, Safari 26, Firefox 159). Menu dropdowns fade by default.

```tsx
<Popup scrollFade open={open} onClose={onClose} anchorRef={anchorRef}>
  {longContent}
</Popup>
```

## Top layer

From `@vaneui/ui` 1.8.6, an open Popup sits in the browser's top layer, as a manual popover. No `z-index` on the page covers it, and an ancestor with `overflow: hidden` or a `transform` does not clip a popup rendered in place (`portal={false}`). The latest overlay opened is on top, so a popup opened from a [Modal](/docs/overlay-components/modal) sits above the dialog. Browsers without the popover API (before Chrome 114, Firefox 125 and Safari 17) stack by `z-index`. [Top layer and stacking](/docs/overlay-components/modal#top-layer-and-stacking) covers elements of your own that must show above an overlay.

## Size, shape, variant and appearance

Popup is `md`, `squircle`, `outline` and `primary` by default. Size drives the frame's padding, gap and radius together.

```tsx demo
const xsRef = useRef<HTMLButtonElement>(null);
const xlRef = useRef<HTMLButtonElement>(null);
const sharpRef = useRef<HTMLButtonElement>(null);
const filledRef = useRef<HTMLButtonElement>(null);

return (
  <Col gapXl itemsStart paddingY>
    <Button ref={xlRef}>xl</Button>
    <Popup xl defaultOpen placeRight anchorRef={xlRef}><Text>Extra large frame</Text></Popup>

    <Button ref={xsRef}>xs</Button>
    <Popup xs defaultOpen placeRight anchorRef={xsRef}><Text xs>Extra small frame</Text></Popup>

    <Button ref={sharpRef}>sharp</Button>
    <Popup sharp defaultOpen placeRight anchorRef={sharpRef}><Text>Sharp corners</Text></Popup>

    <Button ref={filledRef}>filled info</Button>
    <Popup filled info defaultOpen placeRight anchorRef={filledRef}><Text>Filled info surface</Text></Popup>
  </Col>
);
```

## Match anchor width

`matchWidth` makes the popup track the anchor's width, useful for select-like dropdowns. It sets the popup width to the anchor's width, overriding the default `wFit`.

```tsx demo
const [open, setOpen] = useState(false);
const anchorRef = useRef<HTMLButtonElement>(null);

return (
  <>
    <Button ref={anchorRef} onClick={() => setOpen(!open)} wFull>Select option</Button>
    <Popup matchWidth open={open} onClose={() => setOpen(false)} anchorRef={anchorRef}>
      <Text>Same width as the anchor</Text>
    </Popup>
  </>
);
```

## Rich content

Children render directly inside the Popup surface. Use layout primitives (`Col`, `Row`, `Stack`) to compose multi-element content. Avoid nesting another `Card` inside; Popup already provides the bordered, padded, shadowed surface.

```tsx demo
const [open, setOpen] = useState(false);
const anchorRef = useRef<HTMLButtonElement>(null);

return (
  <>
    <Button ref={anchorRef} onClick={() => setOpen(!open)}>Account</Button>
    <Popup open={open} onClose={() => setOpen(false)} anchorRef={anchorRef}>
      <Text fontBold>User Menu</Text>
      <Divider />
      <Button>Profile</Button>
      <Button danger>Sign Out</Button>
    </Popup>
  </>
);
```

## Tooltip pattern

Pair `triggerOnHover` with `arrow` for a classic tooltip. The arrow auto-rotates to match the resolved placement.

```tsx demo
<PopupTrigger
  triggerOnHover
  openDelay={300}
  popupProps={{ placeTop: true, arrow: true, role: "tooltip", sm: true }}
  popup={<Text sm>Save your changes to the server</Text>}
>
  <Button>Save</Button>
</PopupTrigger>
```

## Dropdown via Popup

Popup is a low-level primitive. For action menus with keyboard navigation, focus management, and item semantics, prefer the dedicated [`Menu`](./menu) component. It wraps Popup and adds `MenuItem`/`MenuLabel` with full arrow-key navigation. Reach for raw `Popup` only when you need a non-menu surface (filter panels, custom autocompletes, info cards).

```tsx demo
<PopupTrigger popup={
  <>
    <Button transparent justifyStart>Edit</Button>
    <Button transparent justifyStart>Duplicate</Button>
    <Divider />
    <Button transparent justifyStart danger>Delete</Button>
  </>
}>
  <Button>Actions</Button>
</PopupTrigger>
```

## Arrow indicator

Set `arrow` to render a pointer that visually links the popup to its anchor. The arrow is positioned automatically based on the resolved placement. With an arrow, `offset` is measured from the arrow tip, so the tip sits `offset` pixels from the anchor and never overlaps it (`@vaneui/ui` 1.5.0 or later).

```tsx demo
const [open, setOpen] = useState(false);
const anchorRef = useRef<HTMLButtonElement>(null);

return (
  <>
    <Button ref={anchorRef} onClick={() => setOpen(!open)}>Toggle Arrow Popup</Button>
    <Popup arrow open={open} onClose={() => setOpen(false)} anchorRef={anchorRef}>
      <Text sm>Arrow points at the anchor.</Text>
    </Popup>
  </>
);
```

## Click-outside behavior

By default, clicking anywhere outside the popup or anchor closes it. Set `closeOnClickOutside={false}` to require an explicit dismiss (e.g., a close button inside the popup). `closeOnEscape={false}` similarly disables the keyboard dismiss.

```tsx demo
const [open, setOpen] = useState(false);
const anchorRef = useRef<HTMLButtonElement>(null);

return (
  <>
    <Button ref={anchorRef} onClick={() => setOpen(true)}>Open Sticky Popup</Button>
    <Popup
      open={open}
      onClose={() => setOpen(false)}
      anchorRef={anchorRef}
      closeOnClickOutside={false}
      closeOnEscape={false}
    >
      <Text>Stays open until dismissed.</Text>
      <Button onClick={() => setOpen(false)}>Close</Button>
    </Popup>
  </>
);
```

## Disabled trigger

Set `disabled` on `Popup` (or `PopupTrigger`) to suppress opening regardless of `open` state. Useful for conditional UI where the trigger remains rendered but inactive.

```tsx demo
<PopupTrigger disabled popup={<Text>Hidden</Text>}>
  <Button disabled>Cannot open</Button>
</PopupTrigger>
```

## Advanced props

`Popup` supports additional configuration props:

| Prop | Default | Description |
|------|---------|-------------|
| `offset` | `4` | Distance from anchor in pixels; with `arrow`, measured from the arrow tip |
| `style` |   | Merged with the positioning styles, which win on a conflict (before 1.5.0 it replaced them) |
| `closeOnEscape` | `true` | Close on `Escape` key press |
| `closeOnClickOutside` | `true` | Close when clicking outside the popup or anchor |
| `portal` | `true` | Render via portal into `document.body` |
| `keepMounted` | `false` | Keep DOM node mounted when closed |
| `noAnimation` | `false` | Disable enter/exit transitions |
| `transitionDuration` | `200` | Animation duration in ms |
| `disabled` | `false` | Prevent popup from opening |
| `hideWhenDetached` | `false` | Hide when anchor scrolls out of view (uses `IntersectionObserver`) |
| `role` | `"dialog"` | ARIA role (set `"tooltip"` for tooltip patterns) |
| `arrow` | `false` | Render arrow pointer |
| `onEnterComplete` |   | Called when the enter transition finishes |
| `onExitComplete` |   | Called when the exit transition finishes |

`PopupTrigger` additionally accepts:

| Prop | Default | Description |
|------|---------|-------------|
| `triggerOnClick` | `true` (when no other trigger set) | Toggle on click |
| `triggerOnHover` | `false` | Open on mouse enter / focus |
| `triggerOnFocus` | `false` | Open on focus only |
| `openDelay` | `0` | ms before opening on hover |
| `closeDelay` | `150` | ms before closing on hover-out |
| `popupProps` |   | Props forwarded to the internal `Popup` |
| `popupId` | auto | Override generated id for `aria-controls` |

```tsx demo
const [open, setOpen] = useState(false);
const anchorRef = useRef<HTMLButtonElement>(null);

return (
  <>
    <Button ref={anchorRef} onClick={() => setOpen(!open)}>Custom Config</Button>
    <Popup
      open={open}
      onClose={() => setOpen(false)}
      anchorRef={anchorRef}
      offset={8}
      noAnimation
      closeOnEscape={false}
    >
      <Text>Custom config</Text>
    </Popup>
  </>
);
```

## Frequently asked questions

### Does focus move into a Popup when it opens?

Only when you ask for it. `PopupTrigger` in click mode moves focus to the first focusable element inside, but a Popup used on its own leaves focus on its trigger unless you set `autoFocus`. From `@vaneui/ui` 1.14.0 an open Popup's content comes right after its trigger in the Tab order, although it renders at the end of `<body>`: `Tab` from the trigger goes into it, and `Tab` from its last control goes on to the control after the trigger. `modal` also traps `Tab` inside the Popup, returns focus on close and sets `aria-modal`.

### Why don't the styles of the surrounding element reach my Popup?

The Popup renders through a portal at the end of `<body>`, so a selector such as `.sidebar .vane-popup`, the color or font a parent sets, and tokens re-declared on a wrapper under a class of your own do not apply to it. From `@vaneui/ui` 1.14.0 it does take from its anchor the direction, `lang`, `data-theme`, seed colors, the corner scales and font stacks where they differ from `<body>`. Style it with its own props and `className`. `portal={false}` renders it in place. From 1.8.6 an open Popup sits in the top layer, so an ancestor with `overflow: hidden` or a `transform` no longer clips it. Browsers without the popover API (before Chrome 114, Firefox 125 and Safari 17) still treat an ancestor with a `transform` or `filter` as its containing block, which can shift or clip it.

### How do I close a PopupTrigger popup from a button inside it?

Control the PopupTrigger: keep the open state in your component, pass it as `open`, update it in `onOpenChange`, and set it to `false` in the button's `onClick`. A click on the trigger, an outside click and `Escape` still call `onOpenChange` with the new state, so setting your state there keeps them working. Uncontrolled, PopupTrigger offers no close function to call.
