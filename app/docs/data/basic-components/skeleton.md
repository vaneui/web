---
componentKey: skeleton
propsTables: Skeleton=skeleton
importPath: 'import { Skeleton } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/skeleton/Skeleton.tsx
since: 1.8.0
---

A skeleton is a placeholder that holds the shape of content while it loads. In VaneUI it is a prop: add `skeleton` to a component, and it shows as a placeholder of its own size. Add it to a container, such as a Card, and everything inside turns into placeholders too. For an area with no component of its own, such as a chart or a map, use the `Skeleton` box.

```tsx setup
const photo = "/puppy.webp";
```

## Turn a card into a placeholder with one prop

Put `skeleton` on a [Card](/docs/layout-components/card). Its text turns into bars, and its buttons, badges and avatar turn into solid shapes. The Card keeps its surface and border, so the reader sees the layout before the data arrives.

```tsx demo
<Grid2 itemsStart>
  <Card skeleton>
    <Row>
      <Avatar src={photo} name="Biscuit" alt=""/>
      <Col noGap>
        <Title sm>Biscuit</Title>
        <Text sm secondary>Head of snacks</Text>
      </Col>
    </Row>
    <Text>Reviews every pull request that mentions treats, usually within the hour.</Text>
    <Row>
      <Badge success dot>Online</Badge>
      <Button filled>Follow</Button>
    </Row>
  </Card>
  <Card>
    <Row>
      <Avatar src={photo} name="Biscuit" alt=""/>
      <Col noGap>
        <Title sm>Biscuit</Title>
        <Text sm secondary>Head of snacks</Text>
      </Col>
    </Row>
    <Text>Reviews every pull request that mentions treats, usually within the hour.</Text>
    <Row>
      <Badge success dot>Online</Badge>
      <Button filled>Follow</Button>
    </Row>
  </Card>
</Grid2>
```

## Skeleton, Spinner or Progress: choosing a loading state

Use `skeleton` when you know the layout before the data arrives: a profile card, a list, a table or a sidebar. Other waits take another component:

- **A short wait with no known layout**, such as a search that runs as the user types: [Spinner](/docs/basic-components/spinner).
- **A task with a known end**, such as an upload or an import: [Progress](/docs/basic-components/progress).
- **A button that waits on its own action:** `loading` on [Button](/docs/basic-components/button).

## Switch between loading and loaded

Render your real components and pass the loading state to `skeleton`. The placeholders take the place of the finished content, so you keep one layout.

```tsx demo
const [loading, setLoading] = useState(true);
const user = loading ? undefined : { name: 'Biscuit', role: 'Head of snacks' };

return (
  <Col>
    <Label row>
      <Checkbox checked={loading} onChange={() => setLoading(!loading)}/>
      Loading
    </Label>
    <Card skeleton={loading}>
      <Row>
        <Avatar src={user ? photo : undefined} name={user?.name} alt=""/>
        <Col noGap>
          <Title sm>{user?.name}</Title>
          <Text sm secondary>{user?.role}</Text>
        </Col>
      </Row>
      <Button filled>Follow</Button>
    </Card>
  </Col>
);
```

For a bar closer to the final length, pass placeholder text of about that length, such as `{user?.role ?? 'Head of snacks'}`. It is never shown or read while `skeleton` is on.

## Bars for text that has not loaded yet

A text with nothing in it yet draws one short bar, and an empty Button or Badge a small box. So you can write `<Text>{user?.name}</Text>` before the data is there: no filler text is needed. Where the browser supports it, the bars differ in length, so they read as lines of text ([Browser support](/docs/reference/browser-support)).

```tsx demo
<Card skeleton>
  <Row>
    <Avatar/>
    <Col noGap>
      <Title sm/>
      <Text sm secondary/>
    </Col>
  </Row>
  <Text/>
  <Row>
    <Badge success/>
    <Button filled/>
  </Row>
</Card>
```

To give every empty text the same bar length, set `--skeleton-text-width`. `--skeleton-label-width` does the same for empty buttons and badges. A Badge with `dot` and no text stays a dot.

```css
.loading-list {
  --skeleton-text-width: 100%;
}
```

## What each component turns into

| Component | Placeholder |
|------|-------------|
| Text, titles, links, labels, list items, table cells, NavLink and MenuItem text | A bar for each line of text, at the text's own size |
| Button, IconButton, Badge, Chip, Code, Kbd, Mark | A solid shape of the same size and corners |
| Input, Textarea, Select, Checkbox, Radio, Switch, Progress, Spinner | A solid shape of the control, without its value, check mark or icons |
| Avatar, Img, Icon and bare `<svg>` icons | A solid shape of the same size |
| Card, Row, Col, Stack, Section, Table, Field, Alert and other containers | They keep their surface and border, and their content turns into placeholders |

Put text in a component such as `Text`, not straight inside a `Row`, `Col`, `Card`, `Stack`, `Section` or `Container`. Safari draws text placed straight in one of these as a thin line instead of a bar.

A single component can carry `skeleton` too, wherever it sits:

```tsx demo
<Row flexWrap>
  <Button skeleton>Save changes</Button>
  <Badge skeleton>Paid</Badge>
  <Input skeleton aria-label="Email" placeholder="you@example.com" wFit/>
  <Switch skeleton aria-label="Notifications" defaultChecked/>
  <Text skeleton>Last synced a minute ago</Text>
</Row>
```

## Lists, tables and navigation

A table or a sidebar keeps its rows, lines and active item, while bars stand in for the text.

```tsx demo
<Row tabletStack itemsStart>
  <Col skeleton noGap wFit>
    <NavLink href="#lists-tables-and-navigation" active>Dashboard</NavLink>
    <NavLink href="#lists-tables-and-navigation">Projects</NavLink>
    <NavLink href="#lists-tables-and-navigation">Settings</NavLink>
  </Col>
  <Table skeleton>
    <Thead><Tr><Th>Name</Th><Th>Role</Th></Tr></Thead>
    <Tbody>
      <Tr><Td>Biscuit</Td><Td>Head of snacks</Td></Tr>
      <Tr><Td>Pepper</Td><Td>Night watch</Td></Tr>
    </Tbody>
  </Table>
</Row>
```

## The Skeleton box for areas with no component

`Skeleton` is a plain box for a chart, a map, an embed or anything you draw yourself. It is full width and as tall as one line of `Text` of the same size. Set its shape with an aspect prop such as `aspectVideo` or `aspectSquare`.

```tsx demo
<Grid2 itemsStart>
  <Skeleton aspectVideo/>
  <Col>
    <Skeleton xs/>
    <Skeleton/>
    <Skeleton xl/>
  </Col>
</Grid2>
```

Where VaneUI has a component, such as `Avatar`, put `skeleton` on it instead of drawing a box. It keeps the right size and shape, so nothing moves when the content arrives.

## Pulse and reduced motion

The placeholders fade out halfway and back, while the surfaces and lines around them stay still. Nothing moves for a reader who asks for reduced motion, or in forced colors.

The fade changes the element's `opacity`, so take care with two things:

- **Sticky header:** give it a `z-index`, or placeholders show above it when the page scrolls.
- **Hidden parts:** hide a part with `visibility`, or leave it out while loading. The fade replaces an `opacity` set in `style`.

## Placeholder color and dark mode

The placeholder color is a light shade that follows the theme, so it turns dark in dark mode. Set `--skeleton-color` to tint it:

```css
.brand-skeletons {
  --skeleton-color: var(--color-text-info);
}
```

## Skeleton do and don't

**Do:** put `skeleton` on the part that waits for data, so the controls around it stay usable.

```tsx demo
<Card>
  <Row justifyBetween>
    <Title>Team</Title>
    <Button>Invite member</Button>
  </Row>
  <Col skeleton>
    <Row><Avatar/><Text/></Row>
    <Row><Avatar/><Text/></Row>
  </Col>
</Card>
```

**Don't:** put it on the whole Card when only the list loads, because the Invite member button stops working too.

```tsx
<Card skeleton={loading}>
  <Row justifyBetween>
    <Title>Team</Title>
    <Button>Invite member</Button>
  </Row>
  <Col>{members}</Col>
</Card>
```

**Do:** render the real components with `skeleton={loading}`, so the placeholders take the size of the loaded content.

**Don't:** draw a second layout of `Skeleton` boxes. It drifts from the real one, and the page jumps when the data arrives (see [the question below](#do-i-need-a-separate-skeleton-layout-for-each-page)).

**Do:** end the loading state with the content, an empty state that names what is missing, or an error with a way to try again.

**Don't:** leave the placeholder pulsing when the request fails. A placeholder that never ends reads as a page that hangs.

## Skeleton keyboard and screen reader support

The element with `skeleton` gets `aria-busy="true"` and `inert`. Nothing inside it takes focus, clicks or text selection, and screen readers skip it. So announce the wait in a status message outside it:

```tsx
<Col>
  <Text srOnly role="status">{loading ? 'Loading profile' : ''}</Text>
  <Card skeleton={loading}>...</Card>
</Col>
```

Keep that status element on the page from the first render and change only its text. A screen reader may not read a message that appears together with its element.

- **The `Skeleton` box** is decorative and is hidden from screen readers (`aria-hidden`).
- **On a Modal or a Popup**, the content becomes the placeholder, not the dialog. The dialog can still take focus and close. When `skeleton` turns off, focus moves to the first control, unless the reader has moved it since.
- **An `inert` or `aria-busy` you pass yourself** wins over the one `skeleton` adds.

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Customizing

`themeDefaults` sets defaults for the `Skeleton` box under `skeleton`. It can also turn the `skeleton` prop on for a component.

```tsx demo
<ThemeProvider themeDefaults={{ skeleton: { pill: true, sm: true } }}>
  <Col>
    <Skeleton/>
    <Skeleton/>
  </Col>
</ThemeProvider>
```

## Frequently asked questions

### Do I need a separate skeleton layout for each page?

No. Render the page you already have, with `skeleton` on the container that waits for data. Text that has not arrived draws a bar by itself. There is one layout to maintain, and the page does not jump when the data arrives.

### Why is a placeholder missing?

A component that is not rendered draws nothing, as in `{user && <Text>{user.bio}</Text>}`. Render `<Text>{user?.bio}</Text>` instead, and it draws a bar while the text is empty. For an area with no text, such as a chart, use the `Skeleton` box.

### Can a part of a card stay live while the rest loads?

Yes. Put `skeleton` on the part that waits, not on the card. A `Col skeleton` inside a Card turns that column into placeholders and leaves the header and its buttons usable.

### Does `skeleton` change the HTML that is rendered?

It adds `data-skeleton`, `aria-busy="true"` and `inert` to the element that carries it. The components inside render the same elements as before. The look comes from the stylesheet, so server-rendered HTML shows it before the page becomes interactive.
