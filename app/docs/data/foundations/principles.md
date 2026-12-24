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

A region is a group the reader treats as one task, such as a card, a dialog or a form. Give its main action `filled` and leave the other buttons quiet, so the reader knows where to start. A plain `<Button>` is already quiet, and `secondary` makes it quieter still. [Color](/docs/foundations/color) shows how loud each style is.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Title>New article</Title>
      <Row flexWrap>
        <Button secondary>Cancel</Button>
        <Button>Save draft</Button>
        <Button filled>Publish</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Fill the one action the card exists for.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Title>New article</Title>
      <Row flexWrap>
        <Button filled>Cancel</Button>
        <Button filled>Save draft</Button>
        <Button filled>Publish</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Fill every button, so they all ask for the first click.</Text>
    </Row>
  </Col>
</Grid2>
```

## Weight and gray before size

To show that one line matters less than another, make it gray with `secondary` before you make it smaller. Titles are already heavier than body text. Many sizes on one screen read as noise, while weight and gray keep the layout calm. Save the smallest size for details such as a timestamp. [Typography](/docs/foundations/typography) shows the sizes.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Title>Maya Okafor</Title>
      <Text>Product designer</Text>
      <Text secondary>Joined in March</Text>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Use a heavier title and one gray line.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Text xl>Maya Okafor</Text>
      <Text sm>Product designer</Text>
      <Text xs>Joined in March</Text>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Give every line its own size.</Text>
    </Row>
  </Col>
</Grid2>
```

## Space groups, lines separate, cards hold

Put related things close together and let space part the groups. Add a line, with `Divider` or `divided`, when rows would otherwise run into each other. Use a `Card` for something the reader treats as one object, such as a plan or a person, not only to group content. [Spacing and Layout](/docs/foundations/spacing-and-layout) has the steps.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Title>Team plan</Title>
      <Col divided>
        <Row sm paddingY justifyBetween><Text>Seats</Text><Text secondary>12</Text></Row>
        <Row sm paddingY justifyBetween><Text>Storage</Text><Text secondary>80GB</Text></Row>
      </Col>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Keep one card and separate its rows with lines.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Title>Team plan</Title>
      <Card sm><Text>Seats: 12</Text></Card>
      <Card sm><Text>Storage: 80GB</Text></Card>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Box every row, which adds borders and no meaning.</Text>
    </Row>
  </Col>
</Grid2>
```

## Size with props, and match neighbors

A size prop such as `lg` scales a component as a whole, so its proportions stay right. Give controls that share a row the same size. Inputs and buttons start at the same one, so change both or neither.

App screens work well with the default sizes. A page that people read once, such as a landing page, can take `lg` or `xl` on its titles and sections. A section's size changes its own spacing, not the components inside it. [Shape](/docs/foundations/shape) covers how corners follow along.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Row itemsEnd>
        <Field label="Email"><Input md type="email" placeholder="name@company.com" /></Field>
        <Button md filled>Subscribe</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Use one size for the field and its button.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Row itemsEnd>
        <Field label="Email"><Input lg type="email" placeholder="name@company.com" /></Field>
        <Button xs filled>Subscribe</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Mix sizes, which leaves a tall field next to a tiny button.</Text>
    </Row>
  </Col>
</Grid2>
```

## Color carries meaning

Most of a screen stays gray. The accent marks what is checked or current, and the status colors are for things that have a status. Always pair a status color with a word or an icon, because some people cannot tell the colors apart. [Color](/docs/foundations/color) explains each one.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Row justifyBetween><Text>Website</Text><Badge>Design</Badge></Row>
      <Row justifyBetween><Text>Mobile app</Text><Badge danger dot>Blocked</Badge></Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Color only the project that needs attention, and name its status.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Row justifyBetween><Text>Website</Text><Badge success filled>Design</Badge></Row>
      <Row justifyBetween><Text>Mobile app</Text><Badge danger filled>Research</Badge></Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Give every stage a status color, so nothing stands out.</Text>
    </Row>
  </Col>
</Grid2>
```

## Shadows are for what floats

Cards and buttons sit flat in the page. Menus, popups and dialogs sit above it and bring their own shadow. A shadow on flat content claims a height it does not have and adds weight to every row. [Elevation](/docs/foundations/elevation) shows the layers, also in dark mode.

These two pictures stay light in both themes, because a shadow barely shows in dark mode.

```tsx preview
<Section sm primary rounded itemsStretch data-theme="light">
  <Grid2>
    <Col>
      <Card>
        <Row justifyBetween>
          <Text>Website redesign</Text>
          <Menu trigger={<Button>Actions</Button>}>
            <MenuItem>Rename</MenuItem>
            <MenuItem>Duplicate</MenuItem>
          </Menu>
        </Row>
      </Card>
      <Card>
        <Text>Mobile app</Text>
      </Card>
      <Row itemsStart>
        <Badge success>Do</Badge>
        <Text sm>Keep cards flat. Open the menu to see it float over them.</Text>
      </Row>
    </Col>
    <Col>
      <Card shadow>
        <Text>Website redesign</Text>
      </Card>
      <Card shadow>
        <Text>Mobile app</Text>
      </Card>
      <Row itemsStart>
        <Badge danger>Don&apos;t</Badge>
        <Text sm>Add a shadow to every card in a list.</Text>
      </Row>
    </Col>
  </Grid2>
</Section>
```

## Numbers line up

Add `tabularNums` to figures that sit in a column or change in place. Every digit then takes the same width, so columns stay even and counters do not jitter. Align amounts to the right with `textRight`, and do the same for their column heading.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Table tabularNums>
        <Thead><Tr><Th>Month</Th><Th textRight>Revenue</Th></Tr></Thead>
        <Tbody>
          <Tr><Td>May</Td><Td textRight>$11,111.00</Td></Tr>
          <Tr><Td>June</Td><Td textRight>$8,880.50</Td></Tr>
        </Tbody>
      </Table>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Line up the digits so the amounts compare at a glance.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Table>
        <Thead><Tr><Th>Month</Th><Th>Revenue</Th></Tr></Thead>
        <Tbody>
          <Tr><Td>May</Td><Td>$11,111.00</Td></Tr>
          <Tr><Td>June</Td><Td>$8,880.50</Td></Tr>
        </Tbody>
      </Table>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Align amounts to the left, so place values drift apart.</Text>
    </Row>
  </Col>
</Grid2>
```

## Where each foundation is documented

- [Color](/docs/foundations/color): appearances, variants and dark mode.
- [Typography](/docs/foundations/typography): text sizes, weights and titles.
- [Spacing and Layout](/docs/foundations/spacing-and-layout): gaps, padding and responsive layout.
- [Shape](/docs/foundations/shape): corner styles.
- [Elevation](/docs/foundations/elevation): shadows and layers.
- [Motion](/docs/foundations/motion): transitions and animation.
- [Accessibility](/docs/foundations/accessibility): keyboard, contrast and screen readers.
- [Writing UI Text](/docs/foundations/writing-ui-text): the words on buttons, fields and messages.
- [Design Tokens](/docs/foundations/design-tokens): the values behind the foundations.

To change a default instead of working within it, see [theming](/docs/customization/theming-overview).
