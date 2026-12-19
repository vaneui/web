UX writing for UI text covers the words in an interface, which are part of the component: a button label sets what a click does, an error message decides whether a user recovers, and a tooltip decides whether a hint helps or gets in the way. The main rule: text says what will happen or what to do, in plain sentence case. These rules apply to the text you put inside VaneUI components. Each is short enough to check in review, and most also decide what a screen reader announces (see [accessibility](/docs/foundations/accessibility)).

## Sentence case everywhere

**Write buttons, labels, titles, menu items and badges in sentence case.** Capitalize the first word and proper nouns only. Title Case slows reading and makes a label look like a heading, and ALL CAPS is harder to scan, and some screen readers read a word typed in capitals as an abbreviation. Reserve `uppercase` for a short eyebrow above a title.

**Do:** sentence case, and `uppercase` only on a short eyebrow.

```tsx demo
<Col>
  <Text xs uppercase secondary fontSemibold>Account</Text>
  <Title>Notification settings</Title>
  <Row>
    <Button>Cancel</Button>
    <Button filled>Save changes</Button>
  </Row>
</Col>
```

**Don't:** use Title Case labels ("Save Changes") or capitals on a whole button ("CANCEL").

## Buttons say what they do

**A button label is a verb, or a verb and the thing it acts on.** "Save changes", "Invite member" and "Delete project" tell the user the outcome before the click. "OK", "Yes" and "Submit" force the user to read the surrounding text to learn what they confirm. Use the same verb in the title of the dialog the button opens or confirms, so the button and the dialog match.

**A destructive action names what it destroys.** "Delete project" beats "Delete", and a confirm button in a dialog repeats it. Give the destructive button `danger`, and keep the safe choice ("Cancel", "Keep project") one clear step away. See [Modal](/docs/overlay-components/modal) for the dialog parts.

**Do:** the dialog title and the confirm button share a verb and a noun.

```tsx demo
<Card>
  <Title>Delete project</Title>
  <Text>This removes "Apollo" and its 14 files. You cannot undo it.</Text>
  <Row justifyEnd>
    <Button secondary>Keep project</Button>
    <Button danger filled>Delete project</Button>
  </Row>
</Card>
```

**Don't:** ask "Are you sure?" and answer with "Yes" and "No", or confirm with a bare "OK".

## Labels, help text and placeholders

**A label is a short noun above the field, and the help text under it says what to enter.** "Email", "Project name" and "Billing country" name the value. Help text adds the rule or an example: "Use the address you sign in with." A placeholder is an example of the value ("name@company.com"), never the label, because it disappears when the user types and fails contrast in many themes.

**An error says what went wrong and how to fix it, next to the field, without blame.** Pass it to `Field` as `error`: it marks the control invalid (`aria-invalid`) and links the message with `aria-describedby`, so a screen reader reads it with the field. "Enter an email like name@company.com" beats "Invalid input", and "We could not find that address" beats "You entered a wrong address". See [Field](/docs/form-components/field).

**Do:** a label, one line of help, and an error that gives the fix.

```tsx demo
<Col>
  <Field label="Email" description="We send receipts to this address." type="email" />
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

**An empty state says what will appear here and how to add the first one.** A blank panel looks broken. One line on what the area holds and one button that creates the first item turns a dead end into the next step.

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

**Use one or two words in a `Badge`, and do not rely on color alone.** "Active", "Past due" and "Draft" read without the color, which fails for color-blind users and in forced-color modes. Add `dot` only as a supplement to the word, and keep the same word for the same state on every screen.

**An `Alert` has a short title and one sentence.** The title says what happened ("Payment failed"), the sentence says what to do ("Update your card to keep your plan."). A long paragraph in an alert goes unread. See [Alert](/docs/basic-components/alert).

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

**Format dates and times for the reader's locale.** Use `Intl.DateTimeFormat` or `toLocaleDateString` rather than a fixed pattern, because 03/04/2026 is two different dates depending on the reader. Say "Today" or "2 hours ago" only where the exact time does not matter.

**Use one word for one thing.** If a screen says "project", another says "workspace" and a third says "space" for the same object, users wonder if they are different. Choose a word, use it in labels, buttons, errors and help text, and change all of them together.

## Changing text defaults for a product

Words live in your markup, apart from three built-in English names: "Close" on an icon-only `ModalCloseButton` and "Breadcrumb" on `Breadcrumb`, which your own `aria-label` replaces, and "N more" on the overflow avatar of an `AvatarGroup`. What you can set once is how text looks: `uppercase`, `fontSemibold` and other typography props through `themeDefaults`, and size and color tokens in CSS. See [typography](/docs/foundations/typography) for the scale, and these customization pages for the mechanics:

- [Theme defaults](/docs/customization/theme-defaults) for typography defaults per component.
- [CSS variables](/docs/customization/css-variables) for font and color tokens.
- [Dark mode](/docs/customization/dark-mode) for text colors in the dark scheme.
