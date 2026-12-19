UX writing for UI text covers the words in an interface, which are part of the component: a button label sets what a click does, an error message decides whether a user recovers, and a tooltip decides whether a hint helps or gets in the way. The main rule: text says what will happen or what to do, in plain sentence case. These rules apply to the text you put inside VaneUI components. Each is short enough to check in review, and most also decide what a screen reader announces (see [accessibility](/docs/foundations/accessibility)).

## Sentence case everywhere

**Write buttons, labels, titles, menu items and badges in sentence case.** Capitalize the first word and proper nouns only. Title Case slows reading and makes a label look like a heading, and ALL CAPS is harder to scan. Reserve `uppercase` for a short eyebrow above a title, and type the eyebrow itself in sentence case.

**Do:** sentence case, and `uppercase` only on a short eyebrow.

```tsx demo
<Col>
  <Text xs uppercase secondary fontSemibold>Account</Text>
  <Title>Notification settings</Title>
  <Row>
    <Button secondary>Cancel</Button>
    <Button filled>Save changes</Button>
  </Row>
</Col>
```

**Don't:** use Title Case labels ("Save Changes") or capitals on a whole button ("CANCEL").

## Buttons say what they do

**A button label is a verb, or a verb and the thing it acts on.** "Save changes", "Invite member" and "Delete project" tell the user the outcome before the click. "OK", "Yes" and "Submit" force the user to read the surrounding text to learn what they confirm. Use the same verb in the title of the dialog the button opens or confirms, so the button and the dialog match.

**A destructive confirmation names the action in its title and on its button, and focuses the safe choice.** "Delete project" beats "Delete", and the confirm button repeats the title's words. Give the destructive button `danger`, make the safe choice ("Keep project", "Cancel") a `secondary` Button, and point the `Modal`'s `initialFocus` at it, so a stray Enter does not destroy anything. See [Modal](/docs/overlay-components/modal) for the dialog parts.

**Do:** the title and the confirm button share a verb and a noun, and focus starts on the safe choice.

```tsx demo
const [open, setOpen] = useState(false);
const keepRef = useRef<HTMLButtonElement>(null);

return (
  <>
    <Button danger onClick={() => setOpen(true)}>Delete project</Button>
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      initialFocus={keepRef}
      title="Delete project"
      footer={
        <Row justifyEnd>
          <Button ref={keepRef} secondary onClick={() => setOpen(false)}>Keep project</Button>
          <Button danger filled onClick={() => setOpen(false)}>Delete project</Button>
        </Row>
      }
    >
      <Text>This removes "Apollo" and its 14 files. You cannot undo it.</Text>
    </Modal>
  </>
);
```

**Don't:** ask "Are you sure?" and answer with "Yes" and "No", or confirm with a bare "OK".

## Labels, help text and placeholders

**A label is a short noun above the field, and the help text under it says what to enter.** Help text is the `description` prop of `Field`. "Email", "Project name" and "Billing country" name the value. Help text adds the rule or an example: "Use the address you sign in with." A placeholder only shows an example value ("name@company.com"), never the label, because it disappears when the user types, and a field identified only by it has nothing left to name it.

**An error says what went wrong and how to fix it, next to the field, without blame.** Pass it to `Field` as `error`: it marks the control invalid (`aria-invalid`) and links the message with `aria-describedby`, so a screen reader reads it with the field. Reuse the label's words. "Enter an email like name@company.com" beats "Invalid input", and "No account uses that address" beats "You entered a wrong address".

**Do:** a label, one line of help, and an error that gives the fix.

```tsx demo
<Col>
  <Field label="Email" description="Receipts go to this address." type="email" />
  <Field
    label="Project name"
    description="Letters, numbers and dashes."
    error="Use 3 to 30 characters. Spaces are not allowed."
    type="text"
  />
</Col>
```

**Don't:** put the label in the placeholder ("Enter your email"), or report an error as "Invalid input".

## Empty states name the missing content

**An empty state says what will appear here and how to add the first one.** A blank area looks broken. One line on what the area holds and one button that creates the first item turns a dead end into the next step.

**Do:** name the missing content and offer the action.

```tsx demo
<Card>
  <Col itemsCenter>
    <Inbox />
    <Title>No invoices yet</Title>
    <Text secondary textCenter>Invoices you send appear here with their payment status.</Text>
    <Button filled>Create invoice</Button>
  </Col>
</Card>
```

**Don't:** show "No data", or leave the area blank.

## Status words and messages

**Use one or two words in a `Badge`, and do not rely on color alone.** "Active", "Past due" and "Draft" read without the color, which fails for color-blind users and in forced-color modes. A `dot` next to the word is fine. A dot alone needs an `aria-label` and still shows the status by color only on screen, so put the word next to it. Keep the same word for the same state on every screen.

**An `Alert` has a short title and one sentence.** The title says what happened ("Payment failed"), the sentence says what to do ("Update your card to keep your plan."). A long paragraph in an alert goes unread. An `Alert` is `role="alert"` by default, which interrupts a screen reader: keep that for errors and time-critical news, and pass `polite` (`role="status"`) for a message that can wait, such as "Changes saved". See [Alert](/docs/basic-components/alert).

```tsx demo
<Col>
  <Row>
    <Badge success dot>Active</Badge>
    <Badge warning dot>Past due</Badge>
    <Badge danger dot>Suspended</Badge>
  </Row>
  <Alert danger>
    <Col noGap>
      <Text fontSemibold>Payment failed</Text>
      <Text>Update your card to keep your plan.</Text>
    </Col>
  </Alert>
  <Alert success polite>
    <Text>Changes saved.</Text>
  </Alert>
</Col>
```

## Link text names the destination

**Link text says where the link goes.** Screen reader users often list every link on a page, and a list of "click here" and "read more" says nothing. "View invoice history" and "Read the migration guide" work in a list and in a sentence. Never use a URL as the link text unless the URL is the content.

**Do:** `<Link href="/billing">View billing history</Link>`

**Don't:** `<Link href="/billing">Click here</Link>`

## Tooltips describe, and hold nothing required

**A `Tooltip` is a short description of its trigger, and nothing a user needs to finish a task goes in the `Tooltip`.** A `Tooltip` shows on hover and keyboard focus, never on a tap, so a phone user does not see it. Keep it to a few words ("Copy link"), and put required rules and warnings in help text or the page itself. Do not repeat the visible label.

**Keep text on controls, and give an icon-only control a name.** Use an icon without text only when the icon is universal (close, search, menu), and give the control an `aria-label` that names the action ("Close dialog", not "X"). A less familiar icon (an arrow, a bolt) needs the text.

## Numbers, dates and consistent words

**Show units, align figures and pick one format.** Write the unit next to every figure ("42GB", "3 seats"), keep one unit format across the product, and give numbers in columns the `tabularNums` prop so digits line up, with `textRight` on amount columns.

**Format dates and times for the reader's locale.** Use `Intl.DateTimeFormat` or `toLocaleDateString` rather than a fixed pattern, because 03/04/2026 is two different dates depending on the reader. Say "Today" or "2 hours ago" only where the exact time does not matter, and give an exact date for anything that expires.

**Use one word for one thing.** If a screen says "project", another says "workspace" and a third says "space" for the same object, users wonder if they are different. Choose a word, use it in labels, buttons, errors and help text, and change all of them together.

## Changing text defaults for a product

Words live in your markup, apart from four built-in English strings that only a screen reader hears. Replace each one where your product uses another language or another word:

| String | Where it comes from | How to replace it |
|--------|---------------------|-------------------|
| "Close" | The name of an icon-only `ModalCloseButton` | Pass your own `aria-label`. The `Modal` `title` shortcut renders its own close button, so build the header from `ModalHeader` and `ModalCloseButton` to label it |
| "Breadcrumb" | The `aria-label` of the `Breadcrumb` navigation | Pass your own `aria-label` |
| "N more" | The name of the "+N" avatar that `max` or `total` adds to an `AvatarGroup` | No prop changes it. Leave out `max` and `total`, and render the last `Avatar` yourself with a `name` in your words |
| "(opens in new window)" | Hidden text a `Link` adds when it opens a new tab (`external` or `target="_blank"`) | Give the `Link` an `aria-label` that starts with its visible text and ends with your note; the hidden text is then left out |

If your product says "tab" where the library says "window", replace the `Link` note so one word names one thing. What you can set once is how text looks: `uppercase`, `fontSemibold` and other typography props through `themeDefaults`, and size and color tokens in CSS. See [typography](/docs/foundations/typography) for the scale, and these customization pages for the mechanics:

- [Theme defaults](/docs/customization/theme-defaults) for typography defaults per component.
- [CSS variables](/docs/customization/css-variables) for font and color tokens.
- [Dark mode](/docs/customization/dark-mode) for text colors in the dark scheme.
