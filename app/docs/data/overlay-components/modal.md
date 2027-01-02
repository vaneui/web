---
componentKey: modal
importPath: 'import { Modal, ModalHeader, ModalBody, ModalFooter, ModalCloseButton } from "@vaneui/ui"'
since: 1.0.0
propsTables: Modal=modal.content, ModalHeader=modal.header, ModalBody=modal.body, ModalFooter=modal.footer, ModalCloseButton=modal.closeButton
---

Use Modal when the user has to finish or dismiss a task before returning to the page, such as a confirmation, a short form or a detail view. While it is open, the rest of the page cannot be used. Start with the `title` and `footer` props, and build from parts when you need your own header. A panel that leaves the page usable belongs in a [Popup](/docs/overlay-components/popup), and a message that needs no response in an [Alert](/docs/basic-components/alert).

## Basic usage

Keep the open state in your component and pass it as `open`, with `onClose` to turn it off. The Modal traps focus, stops the page from scrolling, and closes on a click outside or `Escape`. The `title` also names the dialog for screen readers, so a Modal without a title needs an `aria-label`.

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

## Title, footer and close button as props

`title` fills the header, `footer` fills the footer and the children become the body. A plain-text `title` renders as a `Title`. A close button (×) shows by default, and `withCloseButton={false}` removes it. With a title it sits in the header; without one it sits in a row of its own at the top. The [first example](#basic-usage) uses `title` and `footer`.

## Build the dialog from parts

Use `ModalHeader`, `ModalBody`, `ModalFooter` and `ModalCloseButton` when you need your own layout.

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

The header puts the title and close button at opposite ends. The footer lines its buttons up at the end. When a header, body or footer is a direct child, the Modal adds no wrappers of its own, and the parts bring the padding. Add `borderB` to the header or `borderT` to the footer for a divider line.

A long body scrolls inside the Modal. Add `scrollFade` to `ModalBody` to fade the edges where more content is scrolled away. Some browsers show no fade ([Browser support](/docs/reference/browser-support)).

```tsx
<ModalBody scrollFade>{longContent}</ModalBody>
```

## Customizing the close button

The × button is one size smaller than the Modal. To change it, give it a size: `<ModalCloseButton lg />`. It takes the props of [Button](/docs/basic-components/button) except `href`, `as` and `loading`. With children it becomes a labelled button that looks like a Button, such as Cancel in the footer.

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

Your `onClick` runs before the Modal closes. Call `event.preventDefault()` in it to keep the Modal open.

```tsx
<ModalCloseButton
  onClick={(event) => {
    if (hasUnsavedChanges) event.preventDefault();
  }}
/>
```

## Confirmation dialog

Ask for confirmation before a destructive action. Set `closeOnOverlayClick={false}`, so a stray click outside does not dismiss the question. The title and the confirm button name the same action. `initialFocus` puts focus on the safe choice, so a stray `Enter` keeps the account.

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

Put a real `<form>` in the body, so `Enter` sends it and the browser checks the fields. The buttons sit in the footer, outside the form. Link the submit button to the form with its `form` attribute, and give Cancel `type="button"`. The Modal opens with the focus in the first field.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Invite teammate</Button>
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Invite a teammate"
      footer={
        <Row justifyEnd>
          <Button type="button" secondary onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" form="invite" filled>Send invite</Button>
        </Row>
      }
    >
      <form
        id="invite"
        onSubmit={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
      >
        <Col>
          <Field label="Email">
            <Input type="email" name="email" required placeholder="name@example.com" />
          </Field>
          <Label row><Checkbox name="admin" />Make them an admin</Label>
        </Col>
      </form>
    </Modal>
  </>
);
```

## Sizes

The size sets how wide the Modal is. It is never wider than the screen.

| Size | Width |
|------|-------|
| `xs` | 320px |
| `sm` | 384px |
| `md` (default) | 448px |
| `lg` | 512px |
| `xl` | 576px |

Padding and corners grow with the size. Text inside keeps the [type sizes inside a Card](/docs/layout-components/card#type-sizes-inside-a-card) at every Modal size.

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
      <Button onClick={() => setSize('sm')}>sm</Button>
      <Button md onClick={() => setSize('md')}>md</Button>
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

Appearance and variant props color the dialog's background, border and text.

```tsx demo
const [openPrimary, setOpenPrimary] = useState(false);
const [openDanger, setOpenDanger] = useState(false);

return (
  <>
    <Row flexWrap>
      <Button filled onClick={() => setOpenPrimary(true)}>primary filled</Button>
      <Button danger filled onClick={() => setOpenDanger(true)}>danger filled</Button>
    </Row>
    <Modal filled open={openPrimary} onClose={() => setOpenPrimary(false)}>
      <ModalHeader>
        <Title>New editor</Title>
        <ModalCloseButton ghost />
      </ModalHeader>
      <ModalBody>
        <Text>The new editor saves your work as you type.</Text>
      </ModalBody>
    </Modal>
    <Modal danger filled open={openDanger} onClose={() => setOpenDanger(false)}>
      <ModalHeader>
        <Title>Your trial ended</Title>
        <ModalCloseButton ghost />
      </ModalHeader>
      <ModalBody>
        <Text>Add a card to keep your projects.</Text>
      </ModalBody>
    </Modal>
  </>
);
```

## Variants and shapes

These apply to the dialog panel, not the backdrop. Modal is `outline` and `squircle` by default.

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

Pass `overlayProps={{ backdropBlur: true }}` to blur the page behind the Modal.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Show saved message</Button>
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      aria-label="Changes saved"
      overlayProps={{ backdropBlur: true }}
    >
      <Text>Your changes are saved. You can close this window.</Text>
    </Modal>
  </>
);
```

## Non-dismissible Modal

Use this only when the user must choose before going on. Set `closeOnOverlayClick={false}`, `closeOnEscape={false}` and `withCloseButton={false}`, and put the choices in the footer.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Review terms</Button>
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Accept the new terms"
      closeOnOverlayClick={false}
      closeOnEscape={false}
      withCloseButton={false}
      footer={
        <Row justifyEnd>
          <Button secondary onClick={() => setOpen(false)}>Decline</Button>
          <Button filled onClick={() => setOpen(false)}>Accept</Button>
        </Row>
      }
    >
      <Text>We updated our terms of service. Accept them to keep using your account.</Text>
    </Modal>
  </>
);
```

## Full-screen Modal

`fullScreen` makes the Modal fill the window, with square corners and no dimmed backdrop. It suits a focused view, or a task on a phone.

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

An open Modal makes everything else under `<body>` inert: it cannot be clicked or focused. VaneUI's own `Popup`, `Menu`, `Tooltip`, `Overlay` and a second `Modal` stay usable. An element VaneUI did not render, such as a toast region, becomes inert with the page. Three things keep it usable:

- `data-vane-overlay` on a child of `<body>` spares that element.
- The ref from `useOverlayRegistration()` registers an element as an overlay while it is mounted. The Modal spares the child of `<body>` that holds it.
- `inertBackground={false}` leaves the whole page active for one Modal.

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

## Top layer and stacking

An open Modal, [Overlay](/docs/overlay-components/overlay), [Popup](/docs/overlay-components/popup), [Menu](/docs/overlay-components/menu) or [Tooltip](/docs/overlay-components/tooltip) sits above everything on the page. A sticky header or a widget with a high `z-index` stays underneath, and a parent with `overflow: hidden` or a `transform` does not clip a popup rendered in place (`portal={false}`). The latest overlay opened is on top, so a Menu opened from a dialog sits above it. An `absolute` Overlay rendered in place is the exception: it covers only its parent.

An element of your own that must show above a Modal, such as a toast region, needs `data-vane-overlay` or `useOverlayRegistration()` from the section above. VaneUI then lifts it above the open overlay, and puts it back when the last one closes. A popover from another library (an element with its own `popover` attribute) is left alone.

Some older browsers stack overlays by `z-index` instead.

## Other props

These props control the content, closing, focus, mounting and animation.

| Prop | Default | Description |
|------|---------|-------------|
| `open` |   | Whether the Modal is open |
| `onClose` |   | Called on `Escape`, a click outside or the close button |
| `title` |   | Title shown in the header; names the dialog |
| `footer` |   | Content of the footer |
| `withCloseButton` | `true` | Show the × button |
| `closeOnOverlayClick` | `true` | Close on a click outside the dialog |
| `closeOnEscape` | `true` | Close on `Escape` |
| `fullScreen` | `false` | Fill the window |
| `overlayProps` |   | Props for the backdrop |
| `defaultOpen` | `false` | Open at first, when you do not pass `open` |
| `onOpenChange` |   | Called with the new open state |
| `scrollLock` | `true` | Stop the page from scrolling while open |
| `focusTrap` | `true` | Keep `Tab` and `Shift+Tab` inside the Modal |
| `inertBackground` | `true` | Make the rest of the page inert while open |
| `returnFocus` | `true` | Return focus to the trigger on close |
| `initialFocus` |   | Ref to the element that gets focus on open |
| `portal` | `true` | Render at the end of `<body>` |
| `keepMounted` | `false` | Keep the Modal in the page while closed |
| `noAnimation` | `false` | Turn off the open and close animation |
| `transitionDuration` | `200` | Animation length in ms |

```tsx
{/* Custom focus target */}
<Modal open={open} onClose={onClose} aria-label="Search" initialFocus={inputRef}>
  <Input ref={inputRef} aria-label="Search projects" />
</Modal>

{/* Keep mounted to keep what the user typed */}
<Modal open={open} onClose={onClose} aria-label="Notes" keepMounted transitionDuration={300}>
  <Textarea aria-label="Notes" />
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

The dialog is a `<div>` with `role="dialog"` and `aria-modal="true"`, placed at the end of `<body>`. A screen reader announces its title and body when it opens.

| Key | Action |
|-----|--------|
| `Tab`, `Shift+Tab` | Move through the dialog's controls, wrapping from the last to the first and back (`focusTrap`) |
| `Escape` | Closes the topmost layer: a Menu or Popup open in the dialog first, then the dialog (`closeOnEscape`) |
| `Enter`, `Space` | Press the focused button, as the browser does for any `<button>` |

On open, focus goes to the `initialFocus` element, else to a field with `autoFocus`, else to the first field of a form, else to the first control, else to the dialog itself. A field that is out of view when the dialog opens is skipped. In a Modal with a `title` and no field, the first control is the close button. On close, focus returns to the element that opened the dialog (`returnFocus`), or to the menu's button when that was a MenuItem. Focus stays in the dialog when you `Tab` out of an iframe inside it.

What you add:

- A name. The `title` prop or a title in `ModalHeader` provides it. A Modal built from parts ignores the `title` prop, so put the title in its `ModalHeader`. A Modal with no visible title takes `aria-label` or `aria-labelledby`. A development build logs a warning when a Modal opens with none of these.
- `initialFocus` on the safe choice of a destructive confirmation, a visible label on every field (`Field`), and `type="button"` on the buttons of a form that do not submit (see the [FAQ](#why-does-the-cancel-button-in-my-form-modal-submit-the-form)).

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

Set app-wide Modal defaults with `ThemeProvider`'s `themeDefaults`:

```tsx demo
const [open, setOpen] = useState(false);

return (
  <ThemeProvider themeDefaults={{
    modal: { content: { lg: true, border: true } },
  }}>
    <Button onClick={() => setOpen(true)}>Open modal</Button>
    <Modal open={open} onClose={() => setOpen(false)} aria-label="Export ready">
      <Text>Your export is ready. We also sent it to your email.</Text>
    </Modal>
  </ThemeProvider>
);
```

## Frequently asked questions

### Why does my Modal not pick up a token I set on a wrapper?

The Modal is placed at the end of `<body>`, outside your wrapper. It keeps the direction, `lang`, `data-theme`, seed colors, corner scales and fonts of the place it was rendered in, as described under [Overlays take the theme of where they open](/docs/customization/dark-mode#overlays-take-the-theme-of-where-they-open). Other tokens set under a class of your own stay behind. Set them on a `data-theme` selector or on `:root`, or use `portal={false}`. The same holds for `Popup`, `Menu` and `Tooltip`.

### How do I make a Modal wider than `xl`?

Set the width token of a size in your own stylesheet, for example `:root { --modal-width-xl: 48rem; }`, and use `<Modal xl>`. Every `xl` Modal then takes the new width. It still keeps a small margin on a phone. For a dialog that fills the window, use `fullScreen` instead.

### Why does the Cancel button in my form Modal submit the form?

Inside a `<form>`, a Button without a `type` is a submit button, Cancel included. Give Cancel `type="button"` and the main action `type="submit"`; `ModalCloseButton` already renders `type="button"`. When the form sits in the `ModalBody` and the buttons in the `ModalFooter`, link the submit button to the form with its `form` attribute, as described in the [Forms FAQ](/docs/form-components/forms#how-do-i-submit-a-form-from-a-button-outside-it).
