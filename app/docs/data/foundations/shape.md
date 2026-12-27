Shape is how round a component's corners are: its border radius. VaneUI gives each component a fitting shape by default, so this page helps you decide when to leave it alone and when to change it.

## The four shapes

Components with corners take one of four shape props: `squircle`, `rounded`, `pill` or `sharp`. A squircle is a soft, smooth corner, and `rounded` is a plain circular one. `pill` makes the ends fully round, and `sharp` makes the corners square.

A pill is for controls and labels, not for surfaces, so it is shown on a button and a badge only.

```tsx preview
<Grid2 noCollapse>
  <Col itemsCenter>
    <Card noPadding itemsCenter justifyCenter style={{ width: '100%', maxWidth: '10rem', height: '6rem' }}>
      <Text fontSemibold>squircle</Text>
      <Text xs secondary textCenter>28.8px squircle</Text>
    </Card>
    <Row flexWrap justifyCenter>
      <Button>Save</Button>
      <Badge squircle>New</Badge>
    </Row>
  </Col>
  <Col itemsCenter>
    <Card rounded noPadding itemsCenter justifyCenter style={{ width: '100%', maxWidth: '10rem', height: '6rem' }}>
      <Text fontSemibold>rounded</Text>
      <Text xs secondary textCenter>12px radius</Text>
    </Card>
    <Row flexWrap justifyCenter>
      <Button rounded>Save</Button>
      <Badge rounded>New</Badge>
    </Row>
  </Col>
  <Col itemsCenter>
    <Row justifyCenter style={{ width: '100%', height: '6rem' }}>
      <Button lg pill fontSemibold style={{ width: '100%', maxWidth: '10rem' }}>pill</Button>
    </Row>
    <Row flexWrap justifyCenter>
      <Button pill>Save</Button>
      <Badge>New</Badge>
    </Row>
  </Col>
  <Col itemsCenter>
    <Card sharp noPadding itemsCenter justifyCenter style={{ width: '100%', maxWidth: '10rem', height: '6rem' }}>
      <Text fontSemibold>sharp</Text>
    </Card>
    <Row flexWrap justifyCenter>
      <Button sharp>Save</Button>
      <Badge sharp>New</Badge>
    </Row>
  </Col>
</Grid2>
```

You rarely need these props. Buttons, fields and cards are squircles. Badges, avatars, radios, switches and progress bars are pills. Rows, columns and sections, which only arrange content, are sharp. Some browsers, such as Firefox and older versions of Safari, draw a squircle the same as `rounded`, so check that your design works with either.

## One shape family per product

People notice a repeated corner as a pattern. A pill button beside a squircle field looks like parts from two different products. Leave your controls on their defaults, and if you want another shape, change it for all of them.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Field label="Project">
        <Input placeholder="Website redesign" />
      </Field>
      <Row flexWrap>
        <Button filled>Search</Button>
        <Button>Reset</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Keep one shape family across a card.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Field label="Project">
        <Input pill placeholder="Website redesign" />
      </Field>
      <Row flexWrap>
        <Button filled sharp>Search</Button>
        <Button pill>Reset</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Mix pill, sharp and squircle controls.</Text>
    </Row>
  </Col>
</Grid2>
```

Controls in one row also take the same size, as [Target size and density](/docs/foundations/spacing-and-layout#target-size-and-density) shows.

## Pill for status and people, sharp for structure

A pill reads as a tag or a person. That is why `Badge` and `Avatar` are pills without any prop. A badge with the same corners as a button looks like something you can press.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Row flexWrap>
        <Avatar name="Ada Lovelace" />
        <Badge xl>Active</Badge>
        <Button>Edit</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Let the pill set a status apart from the button.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Row flexWrap>
        <Avatar name="Ada Lovelace" />
        <Badge xl squircle>Active</Badge>
        <Button>Edit</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Give a status the corners of a button.</Text>
    </Row>
  </Col>
</Grid2>
```

Page structure is the opposite case. A header, sidebar or full-width banner meets the edge of the screen, so keep it `sharp`. Rows, columns and sections are already sharp.

```tsx preview
<Grid2>
  <Col>
    <Card sharp noPadding noGap>
      <Row primary filled padding>
        <Text fontSemibold>Projects</Text>
      </Row>
      <Col padding>
        <Text sm>Website redesign</Text>
      </Col>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Run a header flush into the edges around it.</Text>
    </Row>
  </Col>
  <Col>
    <Card sharp noPadding noGap>
      <Row primary filled padding rounded>
        <Text fontSemibold>Projects</Text>
      </Row>
      <Col padding>
        <Text sm>Website redesign</Text>
      </Col>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Round a header, which leaves gaps in the corners.</Text>
    </Row>
  </Col>
</Grid2>
```

## Concentric corners on nested surfaces

When one surface sits inside another, the inner corner should be tighter than the outer one. Otherwise the two curves fight, and the gap between them looks uneven. Give the inner surface a smaller size, or make it `rounded` inside a squircle parent.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Alert rounded polite>
        <Text>Your export is ready.</Text>
      </Alert>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Keep the inner corner tighter than the outer one.</Text>
    </Row>
  </Col>
  <Col>
    <Card rounded style={{ borderRadius: '8px' }}>
      <Alert rounded polite style={{ borderRadius: '28px' }}>
        <Text>Your export is ready.</Text>
      </Alert>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Make the inside rounder than the outside.</Text>
    </Row>
  </Col>
</Grid2>
```

VaneUI handles this for you where it builds the nesting itself: segments in a `SegmentedControl`, items in a menu, and an image that opens or closes a card made of parts.

## Let the size set the radius

Corners grow with the size prop, so a large button and a small one look equally round. A `Card`'s base radius is 10px at `sm`, 12px at `md` and 14px at `lg`. A radius you fix by hand breaks that balance, so change the size and let the corner follow.

```tsx demo
<Col>
  <Row flexWrap>
    <Button xs>xs</Button>
    <Button>sm</Button>
    <Button md>md</Button>
    <Button lg>lg</Button>
    <Button xl>xl</Button>
  </Row>
  <Grid3>
    <Card sm>
      <Text>sm card</Text>
    </Card>
    <Card>
      <Text>md card</Text>
    </Card>
    <Card lg>
      <Text>lg card</Text>
    </Card>
  </Grid3>
</Col>
```

## Sharpen or soften the whole library at once

You can make corners sharper or rounder with one CSS variable, `--br-scale` (1 by default), without adding a prop anywhere. Use it when your brand calls for crisper or friendlier corners. Below 1 it sharpens every component. Above 1 only surfaces such as cards and dialogs get rounder, because a squircle control is already as round as it gets. Pills stay pills, and sharp boxes stay square.

```css
:root { --br-scale: 0.5; }
```

```tsx preview
<Grid3>
  <Col style={{ '--br-scale': 0 } as React.CSSProperties}>
    <Card>
      <Title>Square</Title>
      <Button filled>Save</Button>
    </Card>
    <Text sm secondary textCenter>--br-scale: 0</Text>
  </Col>
  <Col style={{ '--br-scale': 1 } as React.CSSProperties}>
    <Card>
      <Title>Default</Title>
      <Button filled>Save</Button>
    </Card>
    <Text sm secondary textCenter>--br-scale: 1</Text>
  </Col>
  <Col style={{ '--br-scale': 2 } as React.CSSProperties}>
    <Card>
      <Title>Rounder</Title>
      <Button filled>Save</Button>
    </Card>
    <Text sm secondary textCenter>--br-scale: 2</Text>
  </Col>
</Grid3>
```

Compare the corners of the cards. A button stops at half its height, so it looks the same at 1 and 2.

## Shape tokens and code

The [Shape section of Design Tokens](/docs/foundations/design-tokens#shape) lists each component's default shape and the radius at each size, with the code to change them. [All Tokens](/docs/foundations/all-tokens) lists every radius token by name. See also [CSS variables](/docs/customization/css-variables#corner-radius-for-the-whole-library) and [theming with ThemeProvider](/docs/customization/using-theme-provider).
