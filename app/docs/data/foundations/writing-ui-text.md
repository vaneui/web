The words on a screen are part of the components: they tell people what a click does, what a field wants and how to recover from a mistake. VaneUI leaves almost all of them to you. This page helps you write them so they read well on screen and aloud.

## The words on one screen

A title, a field with help text and two buttons that say what happens.

```tsx preview
<Card>
  <Title>Invite a teammate</Title>
  <Text secondary>They can view and edit every project.</Text>
  <Field label="Email" description="We send the invitation to this address." type="email" />
  <Row flexWrap>
    <Button secondary>Cancel</Button>
    <Button filled>Send invitation</Button>
  </Row>
</Card>
```

## Sentence case everywhere

Write buttons, labels, titles, menu items and badges in sentence case: capitalize the first word and proper nouns only. People scan it faster than Title Case or all capitals. Keep `uppercase` for a short eyebrow, the small line above a title.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Text xs uppercase secondary fontSemibold>Account</Text>
      <Title>Notification settings</Title>
      <Row>
        <Button filled>Save changes</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Use sentence case, with capitals only on the small eyebrow.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Title>Notification Settings</Title>
      <Row>
        <Button filled uppercase>Save Changes</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Capitalize every word, or shout on a button.</Text>
    </Row>
  </Col>
</Grid2>
```

## Buttons say what they do

Label a button with a verb, or a verb and its object: "Save changes", "Invite member". Words such as "OK", "Yes" or "Submit" send people back to the text above to find out what they are agreeing to.

Before something is destroyed, name the action in the title and repeat it on the button. In a [Modal](/docs/overlay-components/modal), point `initialFocus` at the safe choice, so a stray Enter destroys nothing.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Title>Delete project?</Title>
      <Text>This removes Apollo and its 14 files. You cannot undo it.</Text>
      <Row flexWrap>
        <Button secondary>Keep project</Button>
        <Button danger filled>Delete project</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Let each button make sense on its own.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Title>Are you sure?</Title>
      <Text>This action cannot be undone.</Text>
      <Row flexWrap>
        <Button secondary>No</Button>
        <Button danger filled>Yes</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Ask a vague question and answer it with yes or no.</Text>
    </Row>
  </Col>
</Grid2>
```

## Labels, help text and placeholders

A label is a short noun that names the value, such as "Project name". Help text, the `description` of a `Field`, adds the rule or an example. A placeholder only shows a sample value. It disappears as soon as someone types, so it cannot stand in for the label.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Field label="Work email" description="Receipts go to this address.">
        <Input type="email" placeholder="name@company.com" />
      </Field>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Keep the name of the field visible while people type.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Input type="email" aria-label="Work email" placeholder="Enter your work email" />
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Put the label in the placeholder, where typing erases it.</Text>
    </Row>
  </Col>
</Grid2>
```

## Messages point to the next step

An error says what went wrong and how to fix it, without blaming anyone. Pass it to `Field` as `error`: the message sits by the control, and screen readers hear the two together.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Field label="Email" error="Enter an email like name@company.com.">
        <Input type="email" defaultValue="maya@" />
      </Field>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Show what a good answer looks like.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Field label="Email" error="Invalid input.">
        <Input type="email" defaultValue="maya@" />
      </Field>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Report a failure and leave people to guess the fix.</Text>
    </Row>
  </Col>
</Grid2>
```

The same goes for an [Alert](/docs/basic-components/alert): a short title and one sentence. It interrupts a screen reader, so add `polite` when the news can wait, such as "Changes saved".

An empty area needs words too, or it looks broken. Say what will appear there and offer the way to add the first one.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Col itemsCenter>
        <Inbox />
        <Title textCenter>No invoices yet</Title>
        <Text secondary textCenter>Invoices you send appear here with their payment status.</Text>
        <Button filled>Create invoice</Button>
      </Col>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Name what is missing and give the first step.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Col itemsCenter>
        <Text secondary>No data</Text>
      </Col>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Stop at &quot;No data&quot;.</Text>
    </Row>
  </Col>
</Grid2>
```

## Link text names the destination

Link text says where the link goes. Screen reader users often list every link on a page, and a list of "click here" tells them nothing. Use a URL as the text only when the URL itself is what people need.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Text>Your receipts are ready. <Link href="#link-text-names-the-destination">View billing history</Link></Text>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Make the link readable out of context.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Text>To see your receipts, <Link href="#link-text-names-the-destination">click here</Link>.</Text>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Hide the destination behind &quot;click here&quot;.</Text>
    </Row>
  </Col>
</Grid2>
```

## Tooltips hold nothing required

A [Tooltip](/docs/overlay-components/tooltip) is a few extra words about its trigger. It shows on hover and keyboard focus, not on a tap, so phone users miss it. Put rules and warnings in help text or on the page.

An icon without text suits only familiar actions, such as close, search or menu. Give that control an `aria-label` that names the action.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Field label="New password" description="Use at least 12 characters." type="password" />
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Show the rule where everyone can read it.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Row itemsEnd>
        <Field label="New password" type="password" />
        <Tooltip content="Use at least 12 characters">
          <IconButton aria-label="Password rules"><Info /></IconButton>
        </Tooltip>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Tuck a required rule into a tooltip.</Text>
    </Row>
  </Col>
</Grid2>
```

## One word for one thing

If one screen says "project" and another says "workspace" for the same object, people wonder whether they differ. Pick a word and use it in labels, buttons and errors. Do the same with status words in a `Badge`, and keep them to one or two words.

Write the unit beside each figure and keep one format across the product. Format dates for the reader's locale, for example with `Intl.DateTimeFormat`, because 03/04/2026 means two different days. Give anything that expires an exact date.

## Changing text defaults for a product

A few built-in English strings reach only screen reader users. Change them when your product uses another language or other words.

| Built-in text | Where it appears | How to change it |
|---------------|------------------|------------------|
| "Close" | An icon-only `ModalCloseButton` | Pass your own `aria-label`. A `Modal` written without `ModalHeader`, `ModalBody` or `ModalFooter` adds its own close button, so to rename that one, build the dialog from those parts and add `ModalCloseButton` yourself |
| "Breadcrumb" | The name of the `Breadcrumb` navigation | Pass your own `aria-label` |
| "N more" | The "+N" avatar of an `AvatarGroup` | No prop changes it. Leave out `max` and `total`, and add the last `Avatar` yourself, with "+3" as its content and your own `name` |
| "(opens in new window)" | A `Link` that opens a new tab | Give the `Link` an `aria-label` with its visible text followed by your note, which replaces the built-in one |

To change how text looks across the app, such as its weight, use [theme defaults](/docs/customization/theme-defaults).

## Where to read more about UI text

[Accessibility](/docs/foundations/accessibility) covers how text reaches screen readers, and [Typography](/docs/foundations/typography) covers sizes and weights. For fonts and text colors, see [CSS variables](/docs/customization/css-variables) and [dark mode](/docs/customization/dark-mode).
