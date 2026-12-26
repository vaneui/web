Elevation shows what sits above what. VaneUI keeps the page flat and saves shadows for things that float, and this page helps you keep that difference clear.

## Four layers, from page to dialog

Each layer adds one signal to the one below it. The page uses space and lines. A card adds a border and its own surface. A menu or popup adds a shadow. A dialog also dims everything behind it.

The shadow pictures on this page stay light in both themes, because a shadow barely shows in dark mode.

```tsx preview
<Section sm primary rounded itemsStretch data-theme="light">
  <Grid4>
    <Col>
      <Text fontSemibold>Page</Text>
      <Text sm>Invoices</Text>
      <Divider />
      <Text sm secondary>12 this month</Text>
    </Col>
    <Col>
      <Text fontSemibold>Card</Text>
      <Card sm>
        <Text sm>Invoice 104</Text>
        <Text sm secondary>Due Friday</Text>
      </Card>
    </Col>
    <Col>
      <Text fontSemibold>Menu or popup</Text>
      <Card sm shadow>
        <Text sm>Rename</Text>
        <Text sm>Duplicate</Text>
      </Card>
    </Col>
    <Col>
      <Text fontSemibold>Dialog</Text>
      <Col padding rounded style={{ background: 'var(--overlay-bg)' }}>
        <Card sm shadow>
          <Text sm>Delete file?</Text>
          <Button xs filled>Delete</Button>
        </Card>
      </Col>
    </Col>
  </Grid4>
</Section>
```

You rarely set any of this yourself. `Modal`, `Popup`, `Menu` and `Tooltip` come with a shadow, while `Card`, `Section`, `Alert` and `Button` come without one.

## Keep content in the flow flat

A shadow says "this is above the page". That is false for a card in a grid, and once every card has one, the menu that really floats no longer stands out. A border and space are enough. Keep `shadow` for a card that is lifted, such as one being dragged.

```tsx preview
<Section sm primary rounded itemsStretch data-theme="light">
  <Grid2>
    <Col>
      <Col>
        <Card sm>
          <Text fontSemibold>Storage</Text>
          <Text sm secondary>42GB of 100GB used</Text>
        </Card>
        <Card sm>
          <Text fontSemibold>Members</Text>
          <Text sm secondary>8 seats in use</Text>
        </Card>
      </Col>
      <Row itemsStart>
        <Badge success>Do</Badge>
        <Text sm>Separate cards with their borders and the space between them.</Text>
      </Row>
    </Col>
    <Col>
      <Col>
        <Card sm shadow>
          <Text fontSemibold>Storage</Text>
          <Text sm secondary>42GB of 100GB used</Text>
        </Card>
        <Card sm shadow>
          <Text fontSemibold>Members</Text>
          <Text sm secondary>8 seats in use</Text>
        </Card>
      </Col>
      <Row itemsStart>
        <Badge danger>Don&apos;t</Badge>
        <Text sm>Shadow every card, so that all of them claim to float.</Text>
      </Row>
    </Col>
  </Grid2>
</Section>
```

## Group with space or a line, not a shadow

Put related things close together and leave more room between groups. Where space is not enough, draw a line. A shadow around each group adds weight without saying how the groups relate.

```tsx preview
<Section sm primary rounded itemsStretch data-theme="light">
  <Grid2>
    <Col>
      <Card>
        <Col noGap>
          <Text fontSemibold>Profile</Text>
          <Text sm secondary>Name and photo</Text>
        </Col>
        <Divider />
        <Col noGap>
          <Text fontSemibold>Security</Text>
          <Text sm secondary>Password and sign-in</Text>
        </Col>
      </Card>
      <Row itemsStart>
        <Badge success>Do</Badge>
        <Text sm>Divide the groups with a line.</Text>
      </Row>
    </Col>
    <Col>
      <Col>
        <Card sm shadow>
          <Text fontSemibold>Profile</Text>
          <Text sm secondary>Name and photo</Text>
        </Card>
        <Card sm shadow>
          <Text fontSemibold>Security</Text>
          <Text sm secondary>Password and sign-in</Text>
        </Card>
      </Col>
      <Row itemsStart>
        <Badge danger>Don&apos;t</Badge>
        <Text sm>Lift each group onto its own shadow.</Text>
      </Row>
    </Col>
  </Grid2>
</Section>
```

## Don't nest a card in a card to group content

A card inside a card adds a second border and more padding, which squeezes the content, and it suggests a layer that is not there. A nested card is fine when it is a thing of its own, such as an option the reader picks, or when the outer card frames the whole app.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Title>Billing</Title>
      <Divider />
      <Row justifyBetween>
        <Text>Pro plan</Text>
        <Text tabularNums>$24.00</Text>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Divide the content inside one card.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Title>Billing</Title>
      <Card>
        <Row justifyBetween>
          <Text>Pro plan</Text>
          <Text tabularNums>$24.00</Text>
        </Row>
      </Card>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Wrap one row in a second card to set it apart.</Text>
    </Row>
  </Col>
</Grid2>
```

## Open one floating layer at a time

A menu that opens a popup that shows a tooltip piles up shadows and hides the page. Close one layer before the next opens. When a menu item needs more input, close the menu and open a `Modal`.

```tsx preview
<Section sm primary rounded itemsStretch data-theme="light">
  <Grid2>
    <Col>
      <Card sm shadow>
        <Text sm>Rename</Text>
        <Text sm>Share</Text>
        <Text sm>Delete</Text>
      </Card>
      <Row itemsStart>
        <Badge success>Do</Badge>
        <Text sm>Show one short list above the page.</Text>
      </Row>
    </Col>
    <Col>
      <Card sm shadow>
        <Text sm>Share</Text>
        <Card sm shadow>
          <Text sm>Invite people</Text>
          <Card xs shadow>
            <Text sm>Copy link</Text>
          </Card>
        </Card>
      </Card>
      <Row itemsStart>
        <Badge danger>Don&apos;t</Badge>
        <Text sm>Stack one floating surface on another.</Text>
      </Row>
    </Col>
  </Grid2>
</Section>
```

You never need `z-index` for this. An open menu, popup or dialog sits above the page, and the one opened last is on top.

## Dark mode raises with a lighter surface

A black shadow barely shows on a near-black page. In dark mode, cards, menus and dialogs are therefore a step lighter than the page, and components do this on their own. In light mode, the border or shadow marks the edge.

```tsx preview
<Grid2>
  <Section primary rounded itemsStretch data-theme="light">
    <Card>
      <Text>Card</Text>
    </Card>
    <Card shadow>
      <Text>Floating surface</Text>
    </Card>
  </Section>
  <Section primary rounded itemsStretch data-theme="dark">
    <Card>
      <Text>Card</Text>
    </Card>
    <Card shadow>
      <Text>Floating surface</Text>
    </Card>
  </Section>
</Grid2>
```

There is only one raised step. A menu over a card has the same color as the card, and its border and shadow set it apart. So do not add a stronger shadow to a card that looks flat in dark mode. Keep its border.

## Give a sticky header a surface and a scroll shadow

A header that stays at the top needs its own background, or the content shows through. Add `scrollShadow` and it stays flat at the top of the page, then gains a shadow as content scrolls under it. Browsers without scroll-driven animations show no scroll shadow.

Check that the header never covers the control that has keyboard focus. See [Accessibility](/docs/foundations/accessibility).

## Elevation tokens and code

The [Elevation section of Design Tokens](/docs/foundations/design-tokens#elevation) has the shadow and surface tokens, the sticky header code and how to keep your own floating UI above a dialog. [All Tokens](/docs/foundations/all-tokens) lists every shadow and z-index value by name. See also [CSS variables](/docs/customization/css-variables) and [dark mode](/docs/customization/dark-mode).
