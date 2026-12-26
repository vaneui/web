Elevation shows what sits above what. VaneUI keeps the page flat and saves shadows for things that float, and this page helps you keep that difference clear.

## Four layers, from page to dialog

Each layer adds one signal to the one below it. The page uses space and lines. A card adds a border and its own surface. A menu or popup adds a shadow. A dialog also dims everything behind it.

The shadow pictures on this page stay light in both themes, because a shadow barely shows in dark mode.

```tsx preview
<Section sm primary rounded noPadding relative overflowHidden itemsStretch data-theme="light">
  <Col sm noGap padding style={{ paddingBottom: '9rem' }}>
    <Text sm fontSemibold>1. Page</Text>
    <Text sm secondary>Invoices, 12 this month</Text>
    <Card sm>
      <Text sm fontSemibold>2. Card</Text>
      <Text sm>Invoice 104</Text>
      <Text sm secondary>Due Friday</Text>
    </Card>
    <Row justifyEnd relative style={{ marginTop: '-0.75rem' }}>
      <Card sm style={{ width: '11rem', boxShadow: 'var(--shadow-overlay)' }}>
        <Text sm fontSemibold>3. Menu or popup</Text>
        <Text sm>Rename</Text>
        <Text sm>Duplicate</Text>
      </Card>
    </Row>
  </Col>
  <Col sm padding itemsCenter justifyEnd style={{ position: 'absolute', inset: 0, background: 'color-mix(in oklab, black 35%, transparent)' }}>
    <Card sm style={{ width: '13rem', maxWidth: '100%', boxShadow: 'var(--shadow-dialog)' }}>
      <Text sm fontSemibold>4. Dialog over a scrim</Text>
      <Text sm>Delete file?</Text>
      <Row>
        <Button xs filled>Delete</Button>
      </Row>
    </Card>
  </Col>
</Section>
```

You rarely set any of this yourself. `Modal`, `Popup`, `Menu` and `Tooltip` come with a shadow, while `Card`, `Section`, `Alert` and `Button` come without one.

## Keep content in the flow flat

A shadow says "this is above the page". That is false for a card in a grid, and once every card has one, the menu that really floats no longer stands out. A border and space are enough, and where space does not separate two groups, draw a line. Keep `shadow` for a card that is lifted, such as one being dragged.

Group content inside one card with lines, not with a second card: see [Grouping without nesting cards](/docs/foundations/spacing-and-layout#grouping-without-nesting-cards).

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

## Open one floating layer at a time

A menu that opens a popup that shows a tooltip piles up shadows and hides the page. Close one layer before the next opens. When a menu item needs more input, close the menu and open a `Modal`.

```tsx preview
<Section sm primary rounded itemsStretch data-theme="light">
  <Grid2>
    <Col>
      <Card sm style={{ width: '11rem', boxShadow: 'var(--shadow-overlay)' }}>
        <Col noGap>
          <Row sm tertiary filled rounded padding><Text sm>Rename</Text></Row>
          <Row sm padding><Text sm>Share</Text></Row>
          <Row sm padding><Text sm>Delete</Text></Row>
        </Col>
      </Card>
      <Row itemsStart>
        <Badge success>Do</Badge>
        <Text sm>Show one menu above the page.</Text>
      </Row>
    </Col>
    <Col>
      <Col noGap>
        <Card sm style={{ width: '14rem', boxShadow: 'var(--shadow-overlay)' }}>
          <Text sm fontSemibold>Share settings</Text>
          <Text sm>Anyone with the link can view.</Text>
          <Text sm secondary>The link expires in 7 days.</Text>
        </Card>
        <Row justifyEnd relative style={{ marginTop: '-1.5rem' }}>
          <Card sm style={{ width: '11rem', boxShadow: 'var(--shadow-overlay)' }}>
            <Col noGap>
              <Row sm tertiary filled rounded padding><Text sm>Copy link</Text></Row>
              <Row sm padding><Text sm>Send by email</Text></Row>
              <Row sm padding><Text sm>Remove access</Text></Row>
            </Col>
          </Card>
        </Row>
      </Col>
      <Row itemsStart>
        <Badge danger>Don&apos;t</Badge>
        <Text sm>Open a menu over another open popover.</Text>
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
  <Section sm primary rounded itemsStretch data-theme="light">
    <Col noGap>
      <Text sm secondary>Page: white</Text>
      <Card sm>
        <Text sm>Card: white</Text>
        <Text sm secondary>The border marks it</Text>
      </Card>
      <Row justifyEnd relative style={{ marginTop: '-0.75rem' }}>
        <Card sm style={{ width: '10rem', boxShadow: 'var(--shadow-overlay)' }}>
          <Text sm>Popup: white</Text>
        </Card>
      </Row>
    </Col>
  </Section>
  <Section sm primary rounded itemsStretch data-theme="dark">
    <Col noGap>
      <Text sm secondary>Page: neutral-950</Text>
      <Card sm>
        <Text sm>Card: neutral-900</Text>
        <Text sm secondary>One step lighter</Text>
      </Card>
      <Row justifyEnd relative style={{ marginTop: '-0.75rem' }}>
        <Card sm style={{ width: '10rem', boxShadow: 'var(--shadow-overlay)' }}>
          <Text sm>Popup: neutral-900</Text>
        </Card>
      </Row>
    </Col>
  </Section>
</Grid2>
```

There is only one raised step. A menu over a card has the same color as the card, and its border and shadow set it apart. So do not add a stronger shadow to a card that looks flat in dark mode. Keep its border.

## Give a sticky header a surface and a scroll shadow

A header that stays at the top needs its own background, or the content shows through. Add `scrollShadow` and it stays flat at the top of the page, then gains a shadow as content scrolls under it. Browsers without scroll-driven animations show no scroll shadow.

`scrollShadow` follows the page scroll, so the picture draws the two states with `shadow` off and on.

```tsx preview
<Section sm primary rounded itemsStretch data-theme="light">
  <Grid2>
    <Col>
      <Text sm fontSemibold>At the top of the page</Text>
      <Card noPadding noGap overflowHidden>
        <Row sm primary padding><Text fontSemibold>Projects</Text></Row>
        <Col sm padding>
          <Text sm>Website redesign</Text>
          <Text sm>Mobile app</Text>
        </Col>
      </Card>
    </Col>
    <Col>
      <Text sm fontSemibold>After scrolling</Text>
      <Card noPadding noGap overflowHidden>
        <Row sm primary padding shadow relative><Text fontSemibold>Projects</Text></Row>
        <Col sm padding>
          <Text sm>Mobile app</Text>
          <Text sm>Help center</Text>
        </Col>
      </Card>
    </Col>
  </Grid2>
</Section>
```

Check that the header never covers the control that has keyboard focus. See [Accessibility](/docs/foundations/accessibility).

## Elevation tokens and code

The [Elevation section of Design Tokens](/docs/foundations/design-tokens#elevation) has the shadow and surface tokens, the sticky header code and how to keep your own floating UI above a dialog. [All Tokens](/docs/foundations/all-tokens) lists every shadow and z-index value by name. See also [CSS variables](/docs/customization/css-variables) and [dark mode](/docs/customization/dark-mode).
