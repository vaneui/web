A state is how a control looks while something is true about it: the pointer is over it, the keyboard is on it, it is switched off or its value is wrong. VaneUI draws these for you. This page shows what each one looks like, so you can recognize it and leave it working.

## Rest, hover and pressed

Point at these controls, then hold the mouse button down. On a phone, touch and hold.

```tsx preview
<Card>
  <Row flexWrap>
    <Button>Save draft</Button>
    <Button filled>Publish</Button>
    <Button ghost>Discard</Button>
  </Row>
  <Field label="Project name">
    <Input filled defaultValue="Apollo" />
  </Field>
  <Col noGap>
    <NavLink href="#rest-hover-and-pressed">Reports</NavLink>
  </Col>
</Card>
```

The background moves one step in lightness on hover and a further step when pressed. It goes darker or lighter depending on the color and the scheme, and the text keeps a contrast of at least 4.5:1 in both states. An outline field does not tint on hover.

Hover is never the only sign that something can be clicked. A phone has no hover, so a button or link has to look like one at rest.

## Focus

Press `Tab` to move through the controls below. Focus marks where the keyboard is.

```tsx preview
<Card>
  <Row flexWrap>
    <Button>Cancel</Button>
    <Button filled>Invite</Button>
  </Row>
  <Field label="Email">
    <Input type="email" placeholder="name@company.com" />
  </Field>
  <Col noGap>
    <NavLink href="#focus">Members</NavLink>
  </Col>
</Card>
```

A button or link draws a ring around itself, at a contrast of at least 3:1 against what is behind it. A field draws a line along its edge and a halo around it, both in its focus color. From the next `@vaneui/ui` release, the halo of a valid field is drawn at full strength, so it reaches 3:1 too, and the focus color shows at once instead of fading in.

Keep the ring. If you style a control yourself, never remove its outline without putting an equally clear one in its place.

## Selected and current

A selected or current item stays marked when the pointer is elsewhere.

```tsx preview
<Card>
  <Col as="nav" aria-label="Settings example" noGap>
    <NavLink href="#selected-and-current" active indicatorStart>Profile</NavLink>
    <NavLink href="#selected-and-current" indicatorStart>Billing</NavLink>
  </Col>
  <SegmentedControl aria-label="Status" defaultValue="open">
    <SegmentedControlItem value="all">All</SegmentedControlItem>
    <SegmentedControlItem value="open">Open</SegmentedControlItem>
    <SegmentedControlItem value="closed">Closed</SegmentedControlItem>
  </SegmentedControl>
  <Label row>
    <Checkbox defaultChecked />
    Email me a weekly summary
  </Label>
</Card>
```

`active` on a `NavLink` with `href` tints it and tells screen readers it is the current page. An indicator adds a mark that does not rely on the tint alone.

## Disabled

A disabled control cannot be used right now. It is dimmed once and shows a not-allowed cursor.

```tsx preview
<Card>
  <Row flexWrap>
    <Tooltip content="Add a payment method first">
      <Button filled disabled>Upgrade plan</Button>
    </Tooltip>
    <Button disabled>Export</Button>
  </Row>
  <Field label="Team size" disabled>
    <Input defaultValue="12" />
  </Field>
  <Col noGap>
    <NavLink href="#disabled" disabled>Audit log</NavLink>
  </Col>
</Card>
```

A `Tooltip` around a disabled `Button` still opens on hover, so it can say why. Hover the first button. A keyboard user cannot focus a disabled button, so put an important reason in text on the page as well.

Dim a control once. Do not add your own faded color to a disabled control, or to the card around it.

## Read-only

A read-only field shows a value that cannot be edited here. It is not dimmed: people can still focus it, select the text and copy it, and it is sent with the form.

```tsx preview
<Card>
  <Field label="Account ID" description="Set when the account was made." readOnly>
    <Input defaultValue="acct_4821" />
  </Field>
</Card>
```

Use `readOnly` for a value people may need. Use `disabled` for a control that does not apply at the moment.

## Invalid

An invalid field shows a danger line on every surface, in light and dark.

```tsx preview
<Grid2>
  <Card>
    <Field label="Email" error="Enter an email like name@company.com.">
      <Input type="email" defaultValue="maya@" />
    </Field>
  </Card>
  <Card data-theme="dark">
    <Field label="Email" error="Enter an email like name@company.com.">
      <Input type="email" defaultValue="maya@" />
    </Field>
  </Card>
</Grid2>
```

The `error` prop of `Field`, or `invalid` on a control, also adds an icon and tells screen readers. A field with `required` or a `type` such as `email` gets the danger line by itself after someone leaves it wrong, but without the icon or the announcement. Always say what is wrong in words, as [Errors](/docs/patterns/errors) shows.

## Loading

A loading control is busy with its own action.

```tsx preview
<Row flexWrap>
  <Button filled loading>Saving</Button>
  <Button loading>Refreshing</Button>
</Row>
```

`loading` shows a spinner, keeps the button's width and blocks a second click. To choose between a spinner, a progress bar and placeholders, see [Loading](/docs/patterns/loading).

## State colors and code

[Design Tokens](/docs/foundations/design-tokens) lists the color tokens behind these states, and [CSS variables](/docs/customization/css-variables) shows how to change the focus and hover colors. What the components handle for keyboard and screen reader users is on [Accessibility](/docs/foundations/accessibility).
