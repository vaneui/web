---
componentKey: overlay
importPath: 'import { Overlay } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/overlay/Overlay.tsx
since: 1.0.0
---

Use Overlay for a dimmed or clear layer over the page, such as behind an enlarged photo. It covers the window and centers its content. It is not a dialog. For a dialog, use [Modal](/docs/overlay-components/modal), which has its own backdrop; for a panel attached to a button, use a [Popup](/docs/overlay-components/popup).

## Basic usage

Pass `open` and `onClose`. A click on the dimmed area or `Escape` closes the Overlay.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>View photo</Button>
    <Overlay open={open} onClose={() => setOpen(false)}>
      <Img src="/puppy.webp" alt="A puppy on the grass" />
    </Overlay>
  </>
);
```

## Overlay, Modal or Popup: choosing the right one

Overlay is the dimmed layer under something you build yourself: a full-size photo, the backdrop of a side drawer, a shade over one card while it saves. It adds no role and does not move focus. Use another component when:

- The layer asks the user to read, answer or fill something in: a [Modal](/docs/overlay-components/modal), which is a named dialog that holds focus and makes the page behind it inert.
- The content belongs to a button and the page stays usable: a [Popup](/docs/overlay-components/popup), which closes on an outside click without dimming the page.
- One area is loading: the `skeleton` prop or a [Spinner](/docs/basic-components/spinner) in place, which leaves the rest of the page usable.

## Overlay with content

A click on the content does not close the Overlay; only a click on the dimmed area around it does. Give a close button `autoFocus`, so a keyboard user lands on it.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Enlarge photo</Button>
    <Overlay open={open} onClose={() => setOpen(false)}>
      <Col itemsCenter>
        <Img src="/puppy.webp" alt="A puppy on the grass" />
        <Button autoFocus onClick={() => setOpen(false)}>Close photo</Button>
      </Col>
    </Overlay>
  </>
);
```

## Blur effect

`backdropBlur` blurs the page behind the Overlay. The `--overlay-blur` CSS variable sets how strong the blur is.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>View photo over a blur</Button>
    <Overlay open={open} onClose={() => setOpen(false)} backdropBlur>
      <Img src="/puppy.webp" alt="A puppy on the grass" />
    </Overlay>
  </>
);
```

## Custom backdrop color

Set the `--overlay-bg` variable for another color. In your own Tailwind build a class such as `bg-red-500/40` works too. `transparent` removes the color altogether.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Show tinted overlay</Button>
    <Overlay
      open={open}
      onClose={() => setOpen(false)}
      style={{ '--overlay-bg': 'rgb(220 38 38 / 40%)' } as React.CSSProperties}
    >
      <Img src="/puppy.webp" alt="A puppy on the grass" />
    </Overlay>
  </>
);
```

A gradient goes in `background`:

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Show gradient overlay</Button>
    <Overlay
      open={open}
      onClose={() => setOpen(false)}
      style={{ background: 'linear-gradient(to bottom right, rgb(0 0 0 / 80%), transparent)' }}
    >
      <Img src="/puppy.webp" alt="A puppy on the grass" />
    </Overlay>
  </>
);
```

## Loading shade that cannot be closed

Leave out `onClose`: the Overlay then ignores clicks and `Escape` and still covers the page. That stops a second click on Save while the first one runs. Name the wait with a `Spinner` that has an `aria-label`.

```tsx demo
const [saving, setSaving] = useState(false);

useEffect(() => {
  if (!saving) return;
  const timer = setTimeout(() => setSaving(false), 2000);
  return () => clearTimeout(timer);
}, [saving]);

return (
  <>
    <Button onClick={() => setSaving(true)}>Save report</Button>
    <Overlay open={saving}>
      <Card>
        <Spinner aria-label="Saving report" />
      </Card>
    </Overlay>
  </>
);
```

`pointerEventsNone` does the opposite: clicks reach the page behind.

## Transparent Overlay

`transparent` removes the dimming. The Overlay still covers the page, and a click beside the content still closes it.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>View photo without dimming</Button>
    <Overlay open={open} onClose={() => setOpen(false)} transparent>
      <Img src="/puppy.webp" alt="A puppy on the grass" />
    </Overlay>
  </>
);
```

## Covering one card instead of the window

Overlay renders at the end of `<body>`. To cover one card instead, set `portal={false}` and `absolute`, and put `relative` on the card.

```tsx demo
const [saving, setSaving] = useState(false);

useEffect(() => {
  if (!saving) return;
  const timer = setTimeout(() => setSaving(false), 2000);
  return () => clearTimeout(timer);
}, [saving]);

return (
  <Card relative overflowHidden>
    <Title>Monthly report</Title>
    <Text>Revenue, costs and open invoices.</Text>
    <Button onClick={() => setSaving(true)}>Save changes</Button>
    <Overlay open={saving} portal={false} absolute>
      <Card>
        <Spinner aria-label="Saving changes" />
      </Card>
    </Overlay>
  </Card>
);
```

`overflowHidden` on the Card keeps the square shade inside its rounded corners. With `onClose`, such an Overlay also closes on `Escape` and on a click on the shade.

## Top layer and z-index

You need no `z-index`: an open Overlay is above the whole page, and the last overlay opened is on top. The exception is the `absolute` one rendered in place, which stays in its card (see [Covering one card](#covering-one-card-instead-of-the-window)). An element of your own that must show above an Overlay takes `data-vane-overlay` or `useOverlayRegistration()`, as described under [Top layer and stacking](/docs/overlay-components/modal#top-layer-and-stacking). Some older browsers stack by `z-index` instead: see [Browser support](/docs/reference/browser-support).

## Custom animation duration

`transitionDuration` sets how long the fade takes, in milliseconds (`200` by default). `noAnimation` opens and closes at once.

```tsx demo
const [openSlow, setOpenSlow] = useState(false);
const [openInstant, setOpenInstant] = useState(false);

return (
  <>
    <Row flexWrap>
      <Button onClick={() => setOpenSlow(true)}>Slow fade (500ms)</Button>
      <Button onClick={() => setOpenInstant(true)}>Instant</Button>
    </Row>

    {/* Slow fade - 500ms */}
    <Overlay open={openSlow} onClose={() => setOpenSlow(false)} transitionDuration={500}>
      <Img src="/puppy.webp" alt="A puppy on the grass" />
    </Overlay>

    {/* Instant - no animation */}
    <Overlay open={openInstant} onClose={() => setOpenInstant(false)} noAnimation>
      <Img src="/puppy.webp" alt="A puppy on the grass" />
    </Overlay>
  </>
);
```

## Other props

| Prop | Default | Description |
|------|---------|-------------|
| `open` | `true` | Whether the overlay is visible |
| `onClose` |   | Called on a click on the dimmed area or `Escape` |
| `portal` | `true` | Render at the end of `<body>` |
| `keepMounted` | `false` | Keep the content in the page while closed, so it keeps its state |
| `noAnimation` | `false` | Turn off the open and close animation |
| `transitionDuration` | `200` | Animation length in ms |
| `onEnterComplete` |   | Called when the open animation ends |
| `onExitComplete` |   | Called when the close animation ends |

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>View kept photo</Button>
    <Overlay
      open={open}
      onClose={() => setOpen(false)}
      keepMounted
      transitionDuration={300}
      onExitComplete={() => console.log('overlay closed')}
    >
      <Img src="/puppy.webp" alt="A puppy on the grass" />
    </Overlay>
  </>
);
```

## Overlay do and don't

**Do:** use a [Modal](/docs/overlay-components/modal) for a layer that asks for a decision or input.

**Don't:** build a dialog from an Overlay and a Card, because it has no dialog role or name and Tab still reaches the page behind it (see the [FAQ](#does-overlay-trap-focus-or-lock-page-scrolling)).

**Do:** name the wait on a loading shade with a [Spinner](/docs/basic-components/spinner) and an `aria-label` such as "Saving report", which has `role="status"`.

**Don't:** cover the page with a shade and an animation alone, because a screen reader user is not told that anything is happening.

**Do:** use a [Popup](/docs/overlay-components/popup) for a dropdown or a panel tied to a button: it closes on an outside click and on `Escape` without a backdrop.

**Don't:** put a `transparent` Overlay under your own dropdown to catch outside clicks, because the first click outside then closes it and never reaches what the user clicked.

## Overlay keyboard and screen reader support

Overlay is a `<div>` with no role, placed at the end of `<body>`. Its only key:

| Key | Action |
|-----|--------|
| `Escape` | Calls `onClose` when it is set, on the topmost layer only. An Overlay at the end of `<body>` without `onClose` stays open, and a dialog beneath it does not close instead |

It does not move or trap focus, make the page inert or lock scrolling. It stays usable while a Modal is open. A closed one that stays mounted (`keepMounted`) is hidden from screen readers.

What you add:

- Semantics for the content: an `alt` on an enlarged photo, a heading or a label on a panel.
- A way to reach and close it from the keyboard. The content sits at the end of `<body>`, so `Tab` from the button reaches it last: give its close Button `autoFocus`, or use a Modal, which moves focus for you.

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

Set app-wide Overlay defaults with `ThemeProvider`'s `themeDefaults`, under `overlay`. The backdrop of a Modal is themed through `modal.overlay` instead.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <ThemeProvider themeDefaults={{ overlay: { backdropBlur: true } }}>
    <Button onClick={() => setOpen(true)}>View photo</Button>
    <Overlay open={open} onClose={() => setOpen(false)}>
      <Img src="/puppy.webp" alt="A puppy on the grass" />
    </Overlay>
  </ThemeProvider>
);
```

## Frequently asked questions

### Does Overlay trap focus or lock page scrolling?

No. Overlay closes on `Escape` and on a backdrop click when it has an `onClose`, but it does not move focus, trap `Tab`, lock the page scroll, make the page inert or set a dialog role. Keyboard users can still tab to the page behind it. For content that takes input or must be dismissed first, use [Modal](/docs/overlay-components/modal), which does all of these.

### How do I show a backdrop that blocks clicks but never closes?

Leave out `onClose`, as in the [loading shade](#loading-shade-that-cannot-be-closed). The Overlay then ignores clicks and `Escape` and still covers the page, so a click cannot reach the content behind it. Keyboard focus can still reach the page, since Overlay makes nothing inert.

### Why is my Overlay missing from the server-rendered HTML?

An Overlay at the end of `<body>` renders nothing on the server, because there is no `document.body` there. It appears right after the page loads, and React reports no hydration mismatch. An Overlay with `portal={false}` renders in place, so it is part of the server HTML.
