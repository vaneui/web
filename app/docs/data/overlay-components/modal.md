---
componentKey: modal
importPath: 'import { Modal } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/modal/Modal.tsx
since: 0.9.0
propsTables: Modal=modal.content, ModalHeader=modal.header, ModalBody=modal.body, ModalFooter=modal.footer, ModalCloseButton=modal.closeButton
---

Use Modal when the user has to finish or dismiss a task before returning to the page, such as a confirmation, a short form or a detail view. While it is open, the rest of the page gets `inert` and `aria-hidden`. A panel that leaves the page usable belongs in a [Popup](/docs/overlay-components/popup), and a message that needs no response in an [Alert](/docs/basic-components/alert).

## Basic usage

A controlled modal opened by a Button. The Modal portals to `document.body`, traps focus inside the dialog while open, locks body scroll, and closes on overlay click or `Escape`. This one has no header, so `aria-label` gives the dialog its accessible name.

Modal content defaults: `md`, `primary`, `outline`, `squircle`, `shadow`, `flex column`, `gap`, `wFull`, `overflowAuto`, `relative`, `noPadding` (sub-components own their own padding).

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Archive project</Button>
    <Modal open={open} onClose={() => setOpen(false)} aria-label="Archive project">
      <Stack>
        <Text fontBold>Archive project</Text>
        <Text>Archived projects leave your list. You can restore them later.</Text>
        <Row justifyEnd>
          <Button secondary onClick={() => setOpen(false)}>Cancel</Button>
          <Button filled onClick={() => setOpen(false)}>Archive project</Button>
        </Row>
      </Stack>
    </Modal>
  </>
);
```

## Anatomy

A Modal built from parts shows a header with its close button, a body and a footer in one panel over a backdrop.

```anatomy
modal
```

## Modal, Popup, Alert or a page: choosing the right one

A Modal is for a short task the user must finish or cancel before going on: confirming a destructive action, entering a few fields, reading a detail that would lose its place on the page. It interrupts, so keep it for moments that earn the interruption.

- A panel tied to a button, such as filters or a share box, is a [Popup](/docs/overlay-components/popup), and a list of actions is a [Menu](/docs/overlay-components/menu). Both leave the page usable.
- A message that needs no answer (saved, failed, offline) is an [Alert](/docs/basic-components/alert) in the page.
- A long form or a task of several steps is a page of its own: a dialog cannot be bookmarked, and a reader who closes it by accident loses the work.
- An action that can be undone needs no confirmation. Run it, and offer Undo in an [Alert](/docs/basic-components/alert) with `polite`.

## Compound Modal

Use `ModalHeader`, `ModalBody`, `ModalFooter`, and `ModalCloseButton` for full control over layout. When a `ModalHeader`, `ModalBody`, or `ModalFooter` is a direct child, Modal renders the children as-is without auto-wrapping. Each sub-component carries its own layout defaults:

- `ModalHeader`: `flex row`, `itemsCenter`, `justifyBetween`, `gap`, `padding`
- `ModalBody`: `flex column`, `gap`, `padding`, `overflowAuto`
- `ModalFooter`: `flex row`, `itemsCenter`, `justifyEnd`, `gap`, `padding`
- `ModalCloseButton`: `secondary`, `outline`, `transparent`, `noShadow`, `noInsetRing`, at a size one step below the Modal's

The parts meet one inset apart: `ModalBody` keeps its padding, `ModalHeader` drops its bottom padding, `ModalFooter` drops its top padding, and the Modal puts no gap between them. A header with `borderB`, a footer with `borderT` and a `filled` part keep their padding on that side.

A long body scrolls inside the Modal. Add `scrollFade` to `ModalBody` to fade the edges where more content is scrolled away (`@vaneui/ui` 1.8.6 or later, in browsers with scroll-driven animations: Chrome 115, Safari 26, Firefox 159):

```tsx
<ModalBody scrollFade>{longContent}</ModalBody>
```

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Edit profile</Button>
    <Modal open={open} onClose={() => setOpen(false)}>
      <ModalHeader>
        <Title>Edit profile</Title>
        <ModalCloseButton />
      </ModalHeader>
      <ModalBody>
        <Col>
          <Field label="Name">
            <Input />
          </Field>
          <Field label="Email">
            <Input type="email" placeholder="you@example.com" />
          </Field>
        </Col>
      </ModalBody>
      <ModalFooter>
        <Button secondary onClick={() => setOpen(false)}>Cancel</Button>
        <Button filled onClick={() => setOpen(false)}>Save profile</Button>
      </ModalFooter>
    </Modal>
  </>
);
```

## Customizing the close button

`ModalCloseButton` takes the props of [Button](/docs/basic-components/button) except `href`, `as` and `loading`. A prop you pass wins over its defaults, so `<ModalCloseButton lg />` or `<ModalCloseButton danger />` changes the × button. With children it renders a labelled button with Button's own look, such as a Cancel button in the footer. This needs `@vaneui/ui` 1.5.0 or later.

From `@vaneui/ui` 1.16.0, the × button takes its size from the Modal, one step down: `xs` in an `xs` or `sm` Modal, `sm` in `md`, `md` in `lg` and `lg` in `xl`. Its own size prop wins. A size chosen for the Modal (its prop, or a ThemeProvider default for `modal.content`) also wins over a ThemeProvider default for `modal.closeButton`, which in turn wins over the Modal's built-in `md`. A close button with a label keeps a Button's size.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Rename project</Button>
    <Modal open={open} onClose={() => setOpen(false)}>
      <ModalHeader>
        <Title>Rename project</Title>
        <ModalCloseButton lg />
      </ModalHeader>
      <ModalBody>
        <Field label="Project name">
          <Input />
        </Field>
      </ModalBody>
      <ModalFooter>
        <ModalCloseButton>Cancel</ModalCloseButton>
        <Button filled onClick={() => setOpen(false)}>Save</Button>
      </ModalFooter>
    </Modal>
  </>
);
```

A passed `onClick` runs before the modal closes, and `event.preventDefault()` in it keeps the modal open:

```tsx
<ModalCloseButton
  onClick={(event) => {
    if (hasUnsavedChanges) event.preventDefault();
  }}
/>
```

## Convenience props

Use the `title`, `footer`, and `withCloseButton` shorthand props to compose a structured modal without writing sub-components. A close button is shown by default regardless of `title` (toggle with `withCloseButton`): with a title it sits in the header, without one it floats top-right. A plain-text `title` renders as a `Title`. Children become the body.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Publish post</Button>
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Publish post"
      footer={
        <Row justifyEnd>
          <Button secondary onClick={() => setOpen(false)}>Cancel</Button>
          <Button filled onClick={() => setOpen(false)}>Publish post</Button>
        </Row>
      }
    >
      <Text>Readers see the post on your blog right away.</Text>
    </Modal>
  </>
);
```

## Confirmation dialog

A common pattern is a destructive action that requires explicit confirmation. Disable `closeOnOverlayClick` so users can't dismiss accidentally by clicking outside. The title and the confirm button name the same action, and `initialFocus` puts focus on the safe choice, so a stray Enter keeps the account.

```tsx demo
const [open, setOpen] = useState(false);
const keepRef = useRef<HTMLButtonElement>(null);

return (
  <>
    <Button danger onClick={() => setOpen(true)}>Delete account</Button>
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      closeOnOverlayClick={false}
      initialFocus={keepRef}
      title="Delete account"
      footer={
        <Row justifyEnd>
          <Button ref={keepRef} secondary onClick={() => setOpen(false)}>Keep account</Button>
          <Button danger filled onClick={() => setOpen(false)}>Delete account</Button>
        </Row>
      }
    >
      <Text>This deletes your projects, files and invoices. You cannot undo it.</Text>
    </Modal>
  </>
);
```

## Form Modal

Modals can host forms. Focus trapping keeps `Tab` / `Shift+Tab` navigation inside the modal, and pressing `Escape` closes it (unless disabled). A key pressed inside an iframe never reaches the page, so two invisible focus guards sit before and after the dialog and send focus that leaves an iframe at either end back into the dialog (from `@vaneui/ui` 1.8.4). Use `initialFocus` to direct keyboard focus to a specific field on open.

```tsx demo
const [open, setOpen] = useState(false);
const nameRef = useRef(null);

return (
  <>
    <Button onClick={() => setOpen(true)}>Edit profile</Button>
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      initialFocus={nameRef}
      title="Edit profile"
      footer={
        <Row justifyEnd>
          <Button secondary onClick={() => setOpen(false)}>Cancel</Button>
          <Button filled onClick={() => setOpen(false)}>Save profile</Button>
        </Row>
      }
    >
      <Stack>
        <Field label="Name">
          <Input ref={nameRef} />
        </Field>
        <Field label="Email">
          <Input type="email" placeholder="you@example.com" />
        </Field>
        <Label row><Checkbox />Send me email updates</Label>
      </Stack>
    </Modal>
  </>
);
```

## Sizes

Size props control modal content width via `--modal-width`. Padding, gap, and border-radius scale with it: the parts pad on the [Card curve](/docs/layout-components/card#sizes), 12, 16, 24, 32 and 40px from `xs` to `xl` on a desktop, with 8, 10, 12, 14 and 16px corners. The text inside follows the [type sizes inside a Card](/docs/layout-components/card#type-sizes-inside-a-card): a `Title` in the `ModalHeader` is 18px and an unsized `Text` in the `ModalBody` 14px, at every Modal size. That holds inside `Col`, `Stack`, `Row` and `Grid` wrappers at any depth from `@vaneui/ui` 1.8.6 (earlier releases stopped at four wrappers). A browser without `@scope` (before Safari 17.4 and Firefox 146) shows the page sizes there.

```tsx demo
const [size, setSize] = useState('');
const close = () => setSize('');
const body = (
  <ModalBody>
    <Text>Width, padding, gap and border-radius all scale together.</Text>
  </ModalBody>
);

return (
  <>
    <Row flexWrap>
      <Button xs onClick={() => setSize('xs')}>xs</Button>
      <Button sm onClick={() => setSize('sm')}>sm</Button>
      <Button onClick={() => setSize('md')}>md</Button>
      <Button lg onClick={() => setSize('lg')}>lg</Button>
      <Button xl onClick={() => setSize('xl')}>xl</Button>
    </Row>
    <Modal xs open={size === 'xs'} onClose={close}>
      <ModalHeader><Title>Extra small</Title><ModalCloseButton/></ModalHeader>
      {body}
    </Modal>
    <Modal sm open={size === 'sm'} onClose={close}>
      <ModalHeader><Title>Small</Title><ModalCloseButton/></ModalHeader>
      {body}
    </Modal>
    <Modal open={size === 'md'} onClose={close}>
      <ModalHeader><Title>Medium, the default</Title><ModalCloseButton/></ModalHeader>
      {body}
    </Modal>
    <Modal lg open={size === 'lg'} onClose={close}>
      <ModalHeader><Title>Large</Title><ModalCloseButton/></ModalHeader>
      {body}
    </Modal>
    <Modal xl open={size === 'xl'} onClose={close}>
      <ModalHeader><Title>Extra large</Title><ModalCloseButton/></ModalHeader>
      {body}
    </Modal>
  </>
);
```

## Appearances

Apply appearance and variant props to style the content surface (border, text, background).

```tsx demo
const [openPrimary, setOpenPrimary] = useState(false);
const [openDanger, setOpenDanger] = useState(false);

return (
  <>
    <Row flexWrap>
      <Button primary filled onClick={() => setOpenPrimary(true)}>Primary modal</Button>
      <Button danger filled onClick={() => setOpenDanger(true)}>Danger modal</Button>
    </Row>
    <Modal
      open={openPrimary}
      onClose={() => setOpenPrimary(false)}
      aria-label="Primary appearance"
      primary
      filled
    >
      Primary modal
    </Modal>
    <Modal
      open={openDanger}
      onClose={() => setOpenDanger(false)}
      aria-label="Danger appearance"
      danger
      filled
    >
      Danger modal
    </Modal>
  </>
);
```

## Variants and shapes

These apply to the modal panel, not the backdrop. Modal is `outline` and `squircle` by default.

```tsx demo
const [shape, setShape] = useState('');
const close = () => setShape('');

return (
  <>
    <Row flexWrap>
      <Button onClick={() => setShape('sharp')}>sharp</Button>
      <Button onClick={() => setShape('pill')}>pill</Button>
      <Button onClick={() => setShape('filled')}>filled secondary</Button>
      <Button onClick={() => setShape('danger')}>danger border</Button>
    </Row>
    <Modal sharp aria-label="Sharp modal" open={shape === 'sharp'} onClose={close}>
      <ModalBody><Text>Sharp corners</Text></ModalBody>
    </Modal>
    <Modal pill aria-label="Pill modal" open={shape === 'pill'} onClose={close}>
      <ModalBody><Text>Pill corners</Text></ModalBody>
    </Modal>
    <Modal
      filled
      secondary
      aria-label="Filled secondary modal"
      open={shape === 'filled'}
      onClose={close}
    >
      <ModalBody><Text>Filled secondary panel</Text></ModalBody>
    </Modal>
    <Modal
      danger
      border
      aria-label="Danger border modal"
      open={shape === 'danger'}
      onClose={close}
    >
      <ModalBody><Text>Danger border</Text></ModalBody>
    </Modal>
  </>
);
```

## Blur overlay

Pass `overlayProps={{ backdropBlur: true }}` to add a backdrop-filter blur behind the modal.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Open modal</Button>
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      aria-label="Blur overlay example"
      overlayProps={{ backdropBlur: true }}
    >
      <Text>Blurred background</Text>
    </Modal>
  </>
);
```

## Non-dismissible Modal

Disable `closeOnOverlayClick` and `closeOnEscape` to force the user to take an explicit action (typically a button in the footer) before the modal can close.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Open modal</Button>
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      aria-label="Action required"
      closeOnOverlayClick={false}
      closeOnEscape={false}
    >
      <Text>Must click a button to close</Text>
      <Button onClick={() => setOpen(false)}>Close</Button>
    </Modal>
  </>
);
```

## Full-screen Modal

Set `fullScreen` to make the modal fill the entire viewport. Full-screen modals have no border-radius (`sharp` is applied automatically) and use a transparent overlay, useful for immersive experiences or mobile-optimized views.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Open full screen</Button>
    <Modal open={open} onClose={() => setOpen(false)} fullScreen>
      <ModalHeader>
        <Title>Full-screen view</Title>
        <ModalCloseButton />
      </ModalHeader>
      <ModalBody>
        <Text>Content fills the entire viewport.</Text>
      </ModalBody>
    </Modal>
  </>
);
```

## Content outside the dialog that stays usable

An open Modal makes everything else under `<body>` inert. VaneUI's own overlays stay usable: a `Popup`, `Menu`, `Tooltip` or `Overlay` opened while the dialog is open, and a second `Modal` on top. An element VaneUI did not render, such as a toast region or a container another library portals to `<body>`, becomes inert with the rest of the page. Three things keep it usable:

- `data-vane-overlay` on a child of `<body>` spares that element.
- The ref from `useOverlayRegistration()` registers an element as an overlay while it is mounted, and the Modal spares the child of `<body>` that holds it.
- `inertBackground={false}` turns the inert pass off for one Modal.

```tsx
import { createPortal } from 'react-dom';
import { useOverlayRegistration } from '@vaneui/ui';

function Toasts({ message }: { message: string }) {
  const overlayRef = useOverlayRegistration();
  return createPortal(
    <div ref={overlayRef} role="status">{message}</div>,
    document.body,
  );
}
```

All three need `@vaneui/ui` 1.6.0 or later.

## Top layer and stacking

From `@vaneui/ui` 1.8.6, an open Modal, [Overlay](/docs/overlay-components/overlay) or [Popup](/docs/overlay-components/popup) (with the [Menu](/docs/overlay-components/menu) and [Tooltip](/docs/overlay-components/tooltip) built on it) sits in the browser's top layer, as a manual popover. No `z-index` on the page covers it, so a sticky header or a widget with a high `z-index` stays under an open dialog. An ancestor with `overflow: hidden` or a `transform` does not clip a popup rendered in place (`portal={false}`). An Overlay rendered in place with `absolute` is the exception: from `@vaneui/ui` 1.13.0 it stays in the page and covers its positioned ancestor. The latest overlay opened is on top, so a Menu opened from a dialog sits above it. Focus, the inert background, `Escape` and outside clicks work as before.

Because everything outside the top layer paints under an open overlay, an element of your own that must show above a Modal, such as a toast region, needs the `data-vane-overlay` attribute or `useOverlayRegistration()` from the section above. While a VaneUI overlay is open, that element is lifted into the top layer above it, and it goes back when the last overlay closes. A popover from another library (an element with its own `popover` attribute) is left alone.

Browsers without the popover API (before Chrome 114, Firefox 125 and Safari 17) stack the overlays by `z-index`, as earlier releases did. The `--z-index` stacking variable and the `zIndex` style an overlay accepts still apply there.

## Other props

These props control focus, the page behind the dialog, mounting and animation.

| Prop | Default | Description |
|------|---------|-------------|
| `scrollLock` | `true` | Lock body scroll when modal is open |
| `focusTrap` | `true` | Trap `Tab` / `Shift+Tab` focus inside the modal |
| `inertBackground` | `true` | Make the rest of the page inert while the modal is open |
| `returnFocus` | `true` | Return focus to the trigger element on close |
| `initialFocus` |   | Ref to the element that should receive focus on open |
| `portal` | `true` | Render via portal into `document.body` |
| `keepMounted` | `false` | Keep DOM node mounted when closed |
| `noAnimation` | `false` | Disable enter/exit transitions |
| `transitionDuration` | `200` | Animation duration in ms |

```tsx
{/* Custom focus target */}
<Modal open={open} onClose={onClose} aria-label="Search" initialFocus={inputRef}>
  <Input ref={inputRef} aria-label="Search projects" />
</Modal>

{/* Keep mounted for animation or state preservation */}
<Modal open={open} onClose={onClose} aria-label="Details" keepMounted transitionDuration={300}>
  <Text>Stays in DOM when closed</Text>
</Modal>
```

## Modal do and don't

**Do:** name a destructive action in the title and on the confirm button, make the safe choice a `secondary` Button and give it focus with `initialFocus`, as in [Confirmation dialog](#confirmation-dialog).

**Don't:** ask "Are you sure?" and answer with "Yes" and "No", because the buttons then do not say what they do, and the user has to read the body to learn what "Yes" deletes.

**Do:** give the footer one `filled` Button, labelled with the verb of the title ("Edit profile" saves with "Save profile"), and make Cancel `secondary`.

**Don't:** put two `filled` Buttons or a bare "OK" in the footer, because the user cannot see which button finishes the task.

**Do:** keep a way out: `Escape`, the close button and a Cancel button, unless the user has to decide before going on.

**Don't:** turn off `closeOnEscape` and the close button on a dialog that only informs, because a keyboard user is then held in it until they find the one button that closes it.

## Modal keyboard and screen reader support

Modal renders a scrim `<div>` and, inside it, the dialog: a `<div>` with `role="dialog"` and `aria-modal="true"`, portaled to the end of `<body>` and shown in the top layer. `aria-labelledby` points at the title in a `ModalHeader`, and `aria-describedby` at the `ModalBody`, so a screen reader announces the title and the body when the dialog opens.

| Key | Action |
|-----|--------|
| `Tab`, `Shift+Tab` | Move through the dialog's controls, wrapping from the last to the first and back (`focusTrap`) |
| `Escape` | Closes the topmost layer: a Menu or Popup open in the dialog first, then the dialog (`closeOnEscape`) |
| `Enter`, `Space` | Press the focused button, as the browser does for any `<button>` |

On open, focus goes to the `initialFocus` element, else to a field that set `autoFocus`, else to the first control (the close button of a Modal with a `title`), else to the dialog itself. On close it returns to the element that opened the dialog (`returnFocus`), or to the menu's trigger when that was a MenuItem. While the dialog is open, the rest of the page gets `inert` and `aria-hidden` and stops scrolling; [Content outside the dialog that stays usable](#content-outside-the-dialog-that-stays-usable) covers the exceptions.

What you add:

- A name. A `ModalHeader` with title content provides it, and so does the `title` prop on a Modal without sub-components. A compound Modal does not render `title`, so put the title in its `ModalHeader`. A Modal with no visible title, like the bare examples on this page, takes `aria-label` or `aria-labelledby`. A development build logs a console warning when a Modal opens with none of these.
- `initialFocus` on the safe choice of a destructive confirmation, a visible label on every field (`Field`), and `type="button"` on the buttons of a form that do not submit (see the [FAQ](#why-does-the-cancel-button-in-my-form-modal-submit-the-form)).

The [Accessibility](/docs/foundations/accessibility) page lists the checks for every screen.

## Customizing

Set app-wide Modal defaults with `ThemeProvider`'s `themeDefaults`:

```tsx demo
const [open, setOpen] = useState(false);

return (
  <ThemeProvider themeDefaults={{
    modal: { content: { lg: true, border: true } },
  }}>
    <Button onClick={() => setOpen(true)}>Open modal</Button>
    <Modal open={open} onClose={() => setOpen(false)} aria-label="Themed modal">
      Content
    </Modal>
  </ThemeProvider>
);
```

## Frequently asked questions

### Why does my Modal not pick up a token I set on a wrapper?

Modal renders through a portal at the end of `<body>`, outside the wrapper. From `@vaneui/ui` 1.14.0 it takes the direction, `lang`, `data-theme`, seed colors, corner scales and font stacks of the place it was rendered in, as described under [Overlays take the theme of where they open](/docs/customization/dark-mode#overlays-take-the-theme-of-where-they-open). Other tokens re-declared under a class of your own stay behind: declare them on a `data-theme` selector or on `:root`, or use `portal={false}`. Before 1.14.0, put `data-theme="dark"` on `<html>`. The same holds for `Popup`, `Menu` and `Tooltip`, which render through a portal too.

### How do I make a Modal wider than `xl`?

Re-declare the width token of a size in your own stylesheet, for example `:root { --modal-width-xl: 48rem; }`, and use `<Modal xl>`. Every `xl` Modal then takes the new width. The size still caps the dialog at the viewport width minus 2rem, so it keeps a margin on a phone. For a dialog that fills the whole viewport, use `fullScreen` instead.

### Why does the Cancel button in my form Modal submit the form?

Inside a `<form>`, a Button without a `type` is a submit button, Cancel included. Give Cancel `type="button"` and the main action `type="submit"`; `ModalCloseButton` already renders `type="button"`. When the form sits in the `ModalBody` and the buttons in the `ModalFooter`, link the submit button to the form with its `form` attribute, as described in the [Forms FAQ](/docs/form-components/forms#how-do-i-submit-a-form-from-a-button-outside-it).
