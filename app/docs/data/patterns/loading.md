A loading state tells people that the app is working and that their click or page visit was noticed. The right one depends on what you already know: the layout of what is coming, how long the job is, or only that something is running.

## Which loading cue to use

| What you know | Use |
|---------------|-----|
| The layout of the content | The `skeleton` prop |
| A button is waiting on its own action | `loading` on `Button` |
| A short wait with no known layout | `Spinner` |
| How much of a task is done | `Progress` with a `value` |
| A longer task with no known end | `Progress` with `indeterminate` |

## Placeholders for content with a known layout

Add `skeleton` to a `Card` and everything inside it becomes a placeholder of its own size. Render the real components while the data loads, so nothing moves when it arrives.

```tsx demo
const [loading, setLoading] = useState(true);
const name = loading ? undefined : 'Quarterly revenue';

return (
  <Col>
    <Label row>
      <Checkbox checked={loading} onChange={() => setLoading(!loading)} />
      Loading
    </Label>
    <Text srOnly role="status">{loading ? 'Loading report' : ''}</Text>
    <Card skeleton={loading}>
      <Text label>{name}</Text>
      <Text metric>{loading ? undefined : '$48,210'}</Text>
      <Button>Open report</Button>
    </Card>
  </Col>
);
```

A skeleton is hidden from screen readers, so announce the wait in words, as the hidden line above does. For an area with no component, such as a chart, use the [`Skeleton`](/docs/basic-components/skeleton) box.

## A button that waits for its action

`loading` shows a spinner in the button, keeps its width and name, and blocks a second click. Use it for saving, sending and other actions the user started.

```tsx demo
<Row flexWrap>
  <Button filled loading>Save changes</Button>
  <Button loading>Send invitation</Button>
</Row>
```

## A short wait, or a task with a known end

A `Spinner` suits a panel that refreshes or a check that runs as someone types. Give it an `aria-label`, and put a few words next to it when the wait is not obvious. `Progress` suits uploads, imports and setup steps.

```tsx demo
<Card>
  <Row>
    <Spinner aria-label="Checking the address" />
    <Text>Checking the address</Text>
  </Row>
  <Text label>Uploading 3 of 8 files</Text>
  <Progress value={3} max={8} aria-label="Upload, 3 of 8 files" />
  <Text label>Preparing your export</Text>
  <Progress indeterminate aria-label="Preparing your export" />
</Card>
```

## Rules for loading states

- **Keep the page in place.** A placeholder with the same layout is better than a spinner that is replaced by content of another size.
- **Load only what is waiting.** Keep the title, navigation and filters usable.
- **Say what is happening** on long waits. "Importing 1,200 contacts" tells more than a moving ring.
- **Change the cue when you learn more.** Switch from `indeterminate` to a `value` as soon as you know the total.
- **Plan for the end.** A load can finish with data, with [nothing to show](/docs/patterns/empty-states) or with [an error](/docs/patterns/errors). Design all three.

```tsx preview
<Grid2>
  <Col>
    <Card skeleton>
      <Title as="div">Team members</Title>
      <Text>Maya Okafor, Ben Ortiz and four others.</Text>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Hold the shape of the content that is coming.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Text secondary>Please wait...</Text>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Swap the whole panel for one vague line.</Text>
    </Row>
  </Col>
</Grid2>
```

## Finished block to start from

The [Loading State](/blocks/loading) block is a reports page with every number, card and avatar drawn as a placeholder. For how the pulse behaves with reduced motion, see [Motion](/docs/foundations/motion#respect-the-reduced-motion-setting).
