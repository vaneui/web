An error message has one job: get the person back on track. Say what went wrong, say what to do next and put the message close to the thing it is about.

Where it goes depends on how much broke: one field, one action or the whole page.

## One field is wrong

Pass the message to the `error` prop of the [Field](/docs/form-components/field). It shows under the control, draws the field in the danger color with an icon, and tells screen readers about both together.

```tsx demo
<Card>
  <Field label="Email" error="Enter an email like name@company.com.">
    <Input type="email" defaultValue="maya@" />
  </Field>
</Card>
```

Check a value when the person leaves the field and again on submit, not while they are still typing. After a failed submit, move focus to the first field that is wrong. [Forms](/docs/form-components/forms#showing-errors-with-the-field-error-prop) has the full code.

## An action failed

A save that did not go through belongs in an [Alert](/docs/basic-components/alert) near the button that started it. Keep what the person typed, and give them a way to try again.

```tsx demo
<Alert danger mobileStack>
  <Col noGap>
    <Text fontSemibold>Your changes were not saved</Text>
    <Text>The connection dropped. Your text is still here.</Text>
  </Col>
  <Button danger>Try again</Button>
</Alert>
```

An Alert announces itself when it appears. Without `polite` it interrupts, which suits a failure the person has to act on. Render it only when the error happens: a message that is on the page at first load is not announced.

## Part of a page could not load

When one card or table fails, keep the rest of the page working. Replace only that part with a message and a retry button.

```tsx demo
<Card>
  <Title as="div">Revenue by region</Title>
  <Text secondary>We could not load this chart.</Text>
  <Row flexWrap>
    <Button>Reload chart</Button>
  </Row>
</Card>
```

An empty chart with no words looks like a result of zero. A [skeleton placeholder](/docs/patterns/loading) that never ends looks like a slow network. Say that it failed.

## The whole page is gone

A missing page or a server error takes over the screen. Say what happened in plain words, offer a way forward, and add a reference code people can copy to support. The [404 Page](/blocks/not-found) block offers search and places to go next, and the [500 Page](/blocks/server-error) block has a retry button, service status and an error ID.

## Rules for error messages

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Field label="Password" error="Use at least 12 characters.">
        <Input type="password" defaultValue="summer" />
      </Field>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Say how to fix it.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Field label="Password" error="Error 422: validation failed.">
        <Input type="password" defaultValue="summer" />
      </Field>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Show a code and leave the person to guess.</Text>
    </Row>
  </Col>
</Grid2>
```

- **Use words, not only color.** Red alone says nothing to many readers.
- **Do not blame.** "Enter a date after today" works better than "You entered an invalid date".
- **Keep the input.** Never clear a form because one value was wrong.
- **Say it once.** A field error does not also need an Alert, unless the form is long and the field is off screen.

For wording, see [Writing UI Text](/docs/foundations/writing-ui-text#messages-point-to-the-next-step). For a screen with nothing to show and nothing broken, see [Empty States](/docs/patterns/empty-states).
