VaneUI components space themselves, so most screens need no spacing values at all. This page shows the five spacing steps and how to group, size and stack things with them.

## Five steps set by the size prop

The size prop, from `xs` to `xl`, sets the room inside a component and the gap between its children. `md` is the default for layout components.

```tsx preview
<Col>
  <Card xs>
    <Text fontSemibold>xs: 8px gap, 12px padding</Text>
    <Text secondary>Tight lists and small tiles</Text>
  </Card>
  <Card sm>
    <Text fontSemibold>sm: 12px gap, 16px padding</Text>
    <Text secondary>Compact panels</Text>
  </Card>
  <Card>
    <Text fontSemibold>md: 16px gap, 24px padding</Text>
    <Text secondary>Most cards</Text>
  </Card>
  <Card lg>
    <Text fontSemibold>lg: 24px gap, 32px padding</Text>
    <Text secondary>Roomy panels</Text>
  </Card>
  <Card xl>
    <Text fontSemibold>xl: 32px gap, 40px padding</Text>
    <Text secondary>Feature cards on a marketing page</Text>
  </Card>
</Col>
```

The numbers on each card are for a desktop screen.

`Row`, `Col`, `Stack`, `Card` and the grids already have a gap. `Card`, `Stack` and `Section` also have padding, while `Row` and `Col` have none. Padded surfaces tighten on tablets and phones without any prop: a `Card` at `md` pads 24px on a desktop, 20px on a tablet and 16px on a phone.

When you need another step, use a size prop, or `gapXs` to `gapXl` for the gap alone. A spacing class of your own sets one number that ignores the component size.

## Grouping without nesting cards

A small gap says that things belong together. A line says where the next item starts. A card says that something is a unit of its own.

To separate rows inside one card, use `divided` on a `Col` or add a `Divider`. A card around each row adds borders and corners that carry no meaning. Cards inside a card do suit [app frames and option cards](/docs/layout-components/card#cards-inside-a-card-app-frames-and-option-cards).

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Col divided>
        <Row paddingY justifyBetween>
          <Text>Plan</Text>
          <Text secondary>Team</Text>
        </Row>
        <Row paddingY justifyBetween>
          <Text>Seats</Text>
          <Text secondary>12</Text>
        </Row>
      </Col>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Divide the rows of one card with lines.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Card>
        <Row justifyBetween>
          <Text>Plan</Text>
          <Text secondary>Team</Text>
        </Row>
      </Card>
      <Card>
        <Row justifyBetween>
          <Text>Seats</Text>
          <Text secondary>12</Text>
        </Row>
      </Card>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Box every row and leave the reader a stack of frames.</Text>
    </Row>
  </Col>
</Grid2>
```

## One inset per surface

A `Card` already pads its content. A `Stack` pads too, so a `Stack` inside a `Card` adds a second inset and pushes the content further from the edge. Use `Col` there.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Col>
        <Title>Invoice 1042</Title>
        <Text secondary>Due on 14 January</Text>
      </Col>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Arrange card content in a Col.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Stack>
        <Title>Invoice 1042</Title>
        <Text secondary>Due on 14 January</Text>
      </Stack>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Add a second layer of padding with a Stack.</Text>
    </Row>
  </Col>
</Grid2>
```

To give a card a header or footer with its own line, use the [card parts](/docs/layout-components/card), which keep the spacing right.

## Spacing a column of NavLinks

Each `NavLink` carries its own padding. Set `noGap` on the column, or the gap adds to that padding and the links drift apart.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Col noGap>
        <NavLink active>Dashboard</NavLink>
        <NavLink>Invoices</NavLink>
        <NavLink>Settings</NavLink>
      </Col>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Set the links with no gap, so they read as one menu.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Col>
        <NavLink active>Dashboard</NavLink>
        <NavLink>Invoices</NavLink>
        <NavLink>Settings</NavLink>
      </Col>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Keep the default gap, which loosens the menu.</Text>
    </Row>
  </Col>
</Grid2>
```

## Target size and density

Keep screens dense where people work and roomy where they read. Buttons and fields default to `sm`, which suits toolbars and tables. Step up to `md` or `lg` on marketing pages.

```tsx preview
<Row flexWrap>
  <Button xs>xs</Button>
  <Button>sm</Button>
  <Button md>md</Button>
  <Button lg>lg</Button>
  <Button xl>xl</Button>
</Row>
```

Controls are 24 to 48px tall. `lg` is 40px and `xl` is 48px, so on a screen made mainly for touch, a 44px target means `xl`. `xs` is 24px, the minimum target size in WCAG 2.2, so keep it for secondary actions with room around them.

Give the controls in one row the same size. Fields and buttons share a default, so they line up until you change only one of them.

```tsx demo
<Card>
  <Row>
    <Input flex1 type="email" aria-label="Email" placeholder="you@company.com" />
    <Button filled>Subscribe</Button>
  </Row>
</Card>
```

**Do:** use one size, so heights and corners match.

```tsx preview
<Col>
  <Card>
    <Row>
      <Input xl flex1 type="email" aria-label="Email address" placeholder="you@company.com" />
      <Button xs filled>Subscribe</Button>
    </Row>
  </Card>
  <Row itemsStart>
    <Badge danger>Don&apos;t</Badge>
    <Text sm>Mix a large field with a tiny button.</Text>
  </Row>
</Col>
```

## Stacking a row on a phone

VaneUI is desktop-first: you build the wide layout, then say what changes on smaller screens. `mobileStack` turns a `Row` into a column below 768px, and `tabletStack` does it below 1024px. Add `itemsStretch` so stacked cards fill the width, and give a button `mobileWFull` when it should fill the line.

```tsx preview
<Grid2>
  <Col>
    <Col style={{ maxWidth: '16rem' }}>
      <Card sm>
        <Text fontSemibold>Billing</Text>
        <Text>We email you when a new bill is ready.</Text>
      </Card>
      <Card sm>
        <Text fontSemibold>Team</Text>
        <Text>Invite people and choose what they can do.</Text>
      </Card>
    </Col>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Stack cards at phone width, so each line has room.</Text>
    </Row>
  </Col>
  <Col>
    <Row itemsStretch style={{ maxWidth: '16rem' }}>
      <Card sm>
        <Text fontSemibold>Billing</Text>
        <Text>We email you when a new bill is ready.</Text>
      </Card>
      <Card sm>
        <Text fontSemibold>Team</Text>
        <Text>Invite people and choose what they can do.</Text>
      </Card>
    </Row>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Squeeze two cards side by side into a phone screen.</Text>
    </Row>
  </Col>
</Grid2>
```

A long name can also push a row wider than the screen. Put `minW0` on the column that holds it and `truncate` on the text.

The [responsive sections guide](/docs/guides/responsive-sections) builds a full page this way.

## Grids drop columns on smaller screens

`Grid2` to `Grid6` show fewer columns as the screen narrows, so a `Grid3` of cards ends up as one column on a phone. The frames below draw the same six tiles in a `Grid3` at three screen widths.

```tsx preview
<Row flexWrap itemsStart>
  <Col sm style={{ width: '13rem' }}>
    <Text sm fontSemibold>1280px</Text>
    <Card xs>
      <Grid3 xs noCollapse>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>1</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>2</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>3</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>4</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>5</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>6</Text></Row>
      </Grid3>
    </Card>
  </Col>
  <Col sm style={{ width: '9rem' }}>
    <Text sm fontSemibold>Below 1024px</Text>
    <Card xs>
      <Grid2 xs noCollapse>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>1</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>2</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>3</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>4</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>5</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>6</Text></Row>
      </Grid2>
    </Card>
  </Col>
  <Col sm style={{ width: '7rem' }}>
    <Text sm fontSemibold>Below 768px</Text>
    <Card xs>
      <Col xs>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>1</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>2</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>3</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>4</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>5</Text></Row>
        <Row xs tertiary filled rounded padding justifyCenter><Text xs>6</Text></Row>
      </Col>
    </Card>
  </Col>
</Row>
```

To show another number of columns on a tablet or a phone, use a prop such as `tabletCols1` or `mobileCols1`. Short figures can stay side by side on every screen with `noCollapse`. In a sidebar or other narrow area, `autoFit` picks the column count from the width of the grid itself.

```tsx preview
<Grid3 sm noCollapse divided>
  <Col sm itemsCenter paddingY>
    <Title sm>18</Title>
    <Text sm secondary>Reports</Text>
  </Col>
  <Col sm itemsCenter paddingY>
    <Title sm>6</Title>
    <Text sm secondary>Boards</Text>
  </Col>
  <Col sm itemsCenter paddingY>
    <Title sm>142</Title>
    <Text sm secondary>Notes</Text>
  </Col>
</Grid3>
```

For the page itself, `Container` centers content at a maximum width and adds no padding. Wrap it in a `Section` for the space around it, and give paragraphs `maxWProse` for a [shorter line](/docs/foundations/typography#line-length-for-reading-text).

## Spacing and layout tokens and code

The [spacing and layout section of Design Tokens](/docs/foundations/design-tokens#spacing-and-layout) shows each step, the control heights and the breakpoints, and how to change the scale. [All Tokens](/docs/foundations/all-tokens) lists every value by name. To change defaults or single components, see [CSS variables](/docs/customization/css-variables) and [theme defaults](/docs/customization/theme-defaults).
