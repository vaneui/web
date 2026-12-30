---
componentKey: skeleton
propsTables: Skeleton=skeleton
importPath: 'import { Skeleton } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/skeleton/Skeleton.tsx
since: 1.8.0
---

A skeleton is a placeholder that holds the shape of content while it loads. In VaneUI it is a prop, not a separate set of components: add `skeleton` to a component and it is drawn as a placeholder in its own layout, at its own size. On a container, every component inside turns into a placeholder too. For an area that has no component of its own, such as a chart or a map, use the `Skeleton` box. Both need `@vaneui/ui` 1.8.0 or later.

```tsx setup
const photo = "/puppy.webp";
```

## Turn a card into a placeholder with one prop

`skeleton` on a [Card](/docs/layout-components/card) reaches everything inside it. Text turns into bars, one per line and as long as the line. Buttons, badges, fields and avatars turn into solid shapes of their own size and corners. The Card keeps its surface and border, so the page reads before the data arrives.

```tsx demo
<Row flexWrap itemsStart>
  <Card skeleton className="w-80 max-w-full">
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
  <Card className="w-80 max-w-full">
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
</Row>
```

## Skeleton, Spinner or Progress: choosing a loading state

The `skeleton` prop is for content whose layout you know before the data arrives: a profile card, a list, a table, a sidebar. Other waits take another cue:

- **A short wait with no known layout**, such as a search that runs as the user types: [Spinner](/docs/basic-components/spinner).
- **A task with a known end**, such as an upload or an import: [Progress](/docs/basic-components/progress).
- **A button that waits on its own action:** `loading` on [Button](/docs/basic-components/button).

## Switch between loading and loaded

Render the real components while the data loads and pass the loading state to `skeleton`. A text with no data yet draws one bar 8 to 16 characters long, so the components need no filler text. The placeholders take the size and lines of the finished content, so nothing moves when it arrives.

```tsx demo
const [loading, setLoading] = useState(true);
const user = loading ? undefined : { name: 'Biscuit', role: 'Head of snacks' };

return (
  <Col>
    <Label row>
      <Checkbox checked={loading} onChange={() => setLoading(!loading)}/>
      Loading
    </Label>
    <Card skeleton={loading} className="w-80 max-w-full">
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

For a bar closer to the loaded length, pass placeholder text of about that length, such as `{user?.role ?? 'Head of snacks'}`. It is never shown or read while `skeleton` is on, and two sentences of filler give a two-line bar where a two-line bio goes.

## Bars for text that has not loaded yet

A text with nothing in it yet draws one bar 8 to 16 characters long (`random(8ch, 16ch)`) and one line tall, at the text's own size. A bar is never wider than its container, so in a narrow Card it stops at the Card's padding (from `@vaneui/ui` 1.13.0; before, a long bar could stick out of a `w-80` Card on a 320px screen). Each element gets its own length, so a column of placeholders reads as lines of text, and a bar keeps its length while the page lives. Browsers without `random()` (before Chrome 156, Firefox 161 and Safari 26.2) draw 12 characters. Before `@vaneui/ui` 1.8.6 every bar was 12 characters. An empty Button, Badge, Chip, Code, Kbd or Mark takes the room of a 6-character label, at its usual height. This covers a Text, Title, Link, ListItem, Blockquote, table cell, NavLink, MenuItem or BreadcrumbItem whose data is still `undefined`:

```tsx demo
<Card skeleton className="w-80 max-w-full">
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

Set `--skeleton-text-width` to give those text bars one length, and `--skeleton-label-width` for the empty boxes. A Badge with `dot` and no text stays a dot.

```css
.loading-list {
  --skeleton-text-width: 100%;
}
```

## What each component turns into

| Component | Placeholder |
|------|-------------|
| Text, titles, links, labels, list items, table cells, NavLink and MenuItem text | A bar per line, as long as the line, at the text's own size |
| Button, IconButton, Badge, Chip, Code, Kbd, Mark | A solid shape of the same size and corners |
| Input, Textarea, Select, Checkbox, Radio, Switch, Progress, Spinner | A solid shape of the control, without its value, check mark, sections or chevron |
| Avatar, Img, Icon and bare `<svg>` icons | A solid shape of the same size |
| Card, Row, Col, Stack, Section, Table, Field, Alert and other containers | Their own surface and border stay; their content turns into placeholders |

Put text in a component of its own, such as `Text`, rather than straight inside a `Row`, `Col`, `Card`, `Stack`, `Section` or `Container`. Safari draws a bar over text that sits straight in one of those layout containers as a thin line, while Chrome and Firefox draw the full bar.

All placeholders share one fill, so a bar that runs over a shape adds nothing to it. A component that carries `skeleton` itself turns into a placeholder in the same way, whatever it sits in:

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

The prop works the same on any container, so a table or a sidebar keeps its rows, lines and active item while the bars stand in for the text.

```tsx demo
<Row tabletStack itemsStart>
  <Col skeleton noGap className="w-56 max-w-full">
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

`Skeleton` is a plain box. It is full width and as tall as one line of `Text` at the same size (16, 20, 24, 28 and 28px from `xs` to `xl`), with corners that follow the size. Aspect props, a height or a class set its shape. Use it for a chart, a map, an embed or any block you draw yourself.

```tsx demo
<Row itemsStart flexWrap>
  <Skeleton aspectVideo className="w-64 max-w-full"/>
  <Col className="w-64 max-w-full">
    <Skeleton xs/>
    <Skeleton/>
    <Skeleton xl/>
    <Skeleton className="h-16"/>
  </Col>
  <Skeleton pill aspectSquare className="w-12"/>
</Row>
```

For a component that VaneUI has, prefer the component with `skeleton` over a box of the same size: an `Avatar` keeps its exact size and shape, and the swap to the loaded content does not move the layout.

## Pulse and reduced motion

The placeholders fade to about half their strength and back, while the surfaces, borders and dividers around them stay as they are. Only the `opacity` changes, so the fade stays smooth on a busy page. With `prefers-reduced-motion: reduce` or in forced colors, the placeholders do not move.

The fade uses the element's own `opacity`, so two things need care:

- **Sticky header:** give it a `z-index`, or the placeholders show above it when the page scrolls.
- **Hidden parts:** hide a part with `visibility`, or leave it out while loading. The fade replaces an `opacity` set in `style`.

## Placeholder color and dark mode

The fill is a light shade of the secondary text color, mixed into the page surface, so it follows the theme: a dark subtree or a page with `data-theme="dark"` gets a dark fill. Set `--skeleton-color` to tint it:

```css
.brand-skeletons {
  --skeleton-color: var(--color-text-info);
}
```

## Skeleton do and don't

**Do:** put `skeleton` on the part that waits for data, so the controls around it stay usable.

```tsx demo
<Card className="w-80 max-w-full">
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

**Don't:** put it on the whole Card when only the list loads, because `inert` then blocks the Invite member button too.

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

**Don't:** draw a second layout of `Skeleton` boxes, because it drifts from the real one and the page jumps when the data arrives (see [the question below](#do-i-need-a-separate-skeleton-layout-for-each-page)).

**Do:** end the loading state with the content, an empty state that names what is missing, or an error with a way to try again.

**Don't:** leave the placeholder pulsing when the request fails, because a placeholder that never ends reads as a page that hangs.

## Skeleton keyboard and screen reader support

The element with `skeleton` gets `aria-busy="true"` and the `inert` attribute. Nothing inside it takes focus, clicks or text selection, so Tab skips the whole area and a placeholder button cannot be pressed. It handles no keys. `inert` also hides the placeholder from screen readers, which is right for placeholder text, so tell them about the wait in a status message outside it:

```tsx
<Col>
  <Text srOnly role="status">{loading ? 'Loading profile' : ''}</Text>
  <Card skeleton={loading}>...</Card>
</Col>
```

Keep that status element on the page from the first render and change only its text: a live region announces changes, so one that appears together with its message may not be read.

- **The `Skeleton` box** is decorative and renders `aria-hidden="true"`.
- **On a Modal or a Popup**, the attributes go to the content, not the dialog. The dialog gets only `aria-busy`, so it still takes focus and closes, and its initial focus runs again when `skeleton` turns off, unless the user has moved focus since.
- **An `inert` or `aria-busy` you pass yourself** wins over the one `skeleton` adds.

See [Accessibility](/docs/foundations/accessibility).

## Customizing

`skeleton` is a boolean prop like any other, so `themeDefaults` can turn it on for a component node, and the Skeleton box has its own `skeleton` node for its defaults.

```tsx demo
<ThemeProvider themeDefaults={{ skeleton: { pill: true, sm: true } }}>
  <Col className="w-64 max-w-full">
    <Skeleton/>
    <Skeleton className="w-1/2"/>
  </Col>
</ThemeProvider>
```

## Frequently asked questions

### Do I need a separate skeleton layout for each page?

No. Render the page you already have with `skeleton` on the container that waits for data. Text that has not arrived draws a default bar, and placeholder text of the expected length draws a closer one. The placeholders keep the same sizes and positions as the loaded content, so there is one layout to maintain and the page does not jump when the data arrives.

### Why is a placeholder missing?

A component that is not rendered draws nothing, as in `{user && <Text>{user.bio}</Text>}`. Render the component and leave its text empty while it loads, `<Text>{user?.bio}</Text>`, and it draws a default bar. For an area with no text at all, such as a chart, use the `Skeleton` box with a size or an aspect prop.

### Can a part of a card stay live while the rest loads?

Put `skeleton` on the part that waits instead of on the card. The prop reaches only the components inside the element that carries it, so a `Col skeleton` inside a Card turns that column into placeholders and leaves the header and its buttons usable.

### Does `skeleton` change the HTML that is rendered?

It adds three attributes to the element that carries it: `data-skeleton`, `aria-busy="true"` and `inert`. The components inside it render the same elements as before. The placeholder look comes from the stylesheet, so it also applies to server-rendered HTML before hydration.
