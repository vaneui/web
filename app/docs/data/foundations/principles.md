VaneUI's defaults follow a few design principles, so a bare `<Card>`, `<Title>` or `<Button>` already gets you most of the way. This page shows each principle as a picture, to help you decide what to add to a screen and what to leave alone.

## A screen that follows the principles

One title, gray supporting text, a status in words, amounts that line up and one solid button.

```tsx preview
<Card>
  <Row justifyBetween flexWrap>
    <Title>Invoice 104</Title>
    <Badge warning dot>Pending</Badge>
  </Row>
  <Text secondary>Sent to Maya Okafor on December 12</Text>
  <Table tabularNums>
    <Thead><Tr><Th>Item</Th><Th textRight>Amount</Th></Tr></Thead>
    <Tbody>
      <Tr><Td>Team seats</Td><Td textRight>$1,111.00</Td></Tr>
      <Tr><Td>Storage</Td><Td textRight>$88.50</Td></Tr>
    </Tbody>
  </Table>
  <Row flexWrap>
    <Button secondary>Download</Button>
    <Button filled>Send reminder</Button>
  </Row>
</Card>
```

## One focal point per region

Give the main action of a card, dialog or form `filled` and keep the other buttons quiet, so the reader knows where to start. See [one filled action per region](/docs/foundations/color#one-filled-action-per-region).

```tsx preview
<Card sm>
  <Title>New article</Title>
  <Row flexWrap>
    <Button secondary>Cancel</Button>
    <Button>Save draft</Button>
    <Button filled>Publish</Button>
  </Row>
</Card>
```

## Weight and gray before size

To show that one line matters less than another, make it gray with `secondary` before you make it smaller. See [weight and color before size](/docs/foundations/typography#weight-and-color-carry-hierarchy-before-size).

```tsx preview
<Card sm>
  <Title>Maya Okafor</Title>
  <Text>Product designer</Text>
  <Text secondary>Joined in March</Text>
</Card>
```

## Space groups, lines separate, cards hold

Let space group related things and lines separate rows, and keep a `Card` for something the reader treats as one object. See [grouping without nesting cards](/docs/foundations/spacing-and-layout#grouping-without-nesting-cards).

```tsx preview
<Card sm>
  <Title>Team plan</Title>
  <Col divided>
    <Row sm paddingY justifyBetween><Text>Seats</Text><Text secondary>12</Text></Row>
    <Row sm paddingY justifyBetween><Text>Storage</Text><Text secondary>80GB</Text></Row>
  </Col>
</Card>
```

## Size with props, and match neighbors

A size prop such as `lg` scales a component as a whole, and controls that share a row take the same size. See [target size and density](/docs/foundations/spacing-and-layout#target-size-and-density).

```tsx preview
<Card sm>
  <Row flexWrap itemsEnd>
    <Field label="Email"><Input type="email" placeholder="name@company.com" /></Field>
    <Button filled>Subscribe</Button>
  </Row>
</Card>
```

## Color carries meaning

Most of a screen stays gray, and a status color always comes with a word or an icon. See [status needs a word or an icon](/docs/foundations/color#status-needs-a-word-or-an-icon).

```tsx preview
<Card sm>
  <Row justifyBetween><Text>Website</Text><Badge>Design</Badge></Row>
  <Row justifyBetween><Text>Mobile app</Text><Badge danger dot>Blocked</Badge></Row>
</Card>
```

## Shadows are for what floats

Cards and buttons sit flat in the page, while menus, popups and dialogs sit above it and bring their own shadow. [Elevation](/docs/foundations/elevation) shows the layers, also in dark mode.

This picture stays light in both schemes, because a shadow barely shows in dark mode. Open the menu to see it float over the flat cards.

```tsx preview
<Section sm primary rounded itemsStretch data-theme="light">
  <Card sm>
    <Row justifyBetween>
      <Text>Website redesign</Text>
      <Menu trigger={<Button>Actions</Button>}>
        <MenuItem>Rename</MenuItem>
        <MenuItem>Duplicate</MenuItem>
      </Menu>
    </Row>
  </Card>
  <Card sm>
    <Text>Mobile app</Text>
  </Card>
</Section>
```

## Numbers line up

Add `tabularNums` to figures in a column and align amounts to the right with `textRight`. See [numbers that line up in columns](/docs/foundations/typography#numbers-that-line-up-in-columns).

```tsx preview
<Card sm>
  <Table tabularNums>
    <Thead><Tr><Th>Month</Th><Th textRight>Revenue</Th></Tr></Thead>
    <Tbody>
      <Tr><Td>May</Td><Td textRight>$11,111.00</Td></Tr>
      <Tr><Td>June</Td><Td textRight>$8,880.50</Td></Tr>
    </Tbody>
  </Table>
</Card>
```

To change a default instead of working within it, see [theming](/docs/customization/theming-overview). To hand a screen over to a developer, see [For Designers](/docs/getting-started/for-designers).
