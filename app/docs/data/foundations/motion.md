Motion in VaneUI shows what changed: a color eases in under the pointer, a panel opens, a selection slides to its new place. The components already do this, so this page helps you keep it and add your own with care.

## Where the built-in motion appears

Hover and press these. Button colors ease, the selected surface slides to the segment you pick, and the accordion opens. A table row tints at once.

```tsx preview
<Col>
  <Row flexWrap>
    <Button>Save draft</Button>
    <Button filled>Publish</Button>
    <Button ghost>Discard</Button>
  </Row>
  <SegmentedControl aria-label="Time range" defaultValue="week">
    <SegmentedControlItem value="day">Day</SegmentedControlItem>
    <SegmentedControlItem value="week">Week</SegmentedControlItem>
    <SegmentedControlItem value="month">Month</SegmentedControlItem>
  </SegmentedControl>
  <Accordion>
    <AccordionItem title="Who can see this report?">
      <Text>Everyone in your workspace.</Text>
    </AccordionItem>
    <AccordionItem title="How often does it update?">
      <Text>Once an hour.</Text>
    </AccordionItem>
  </Accordion>
  <Table hoverable>
    <Thead>
      <Tr><Th>Page</Th><Th>Views</Th></Tr>
    </Thead>
    <Tbody>
      <Tr><Td>Pricing</Td><Td>1,204</Td></Tr>
      <Tr><Td>Changelog</Td><Td>388</Td></Tr>
    </Tbody>
  </Table>
</Col>
```

Menus, popups and dialogs also fade in and out. Some browsers skip the sliding and the height change and switch at once, and nothing is lost.

## Move only to explain a change

Motion earns its place when it answers a question: where did this come from, what is selected now, is the app still working? Movement that only decorates pulls the eye away from the task.

On a navigation list, `glide` slides one highlight from link to link, so the eye can follow it.

```tsx demo
<Card>
  <Col as="nav" aria-label="Settings" noGap glide>
    <NavLink href="#move-only-to-explain-a-change" active>Profile</NavLink>
    <NavLink href="#move-only-to-explain-a-change">Billing</NavLink>
    <NavLink href="#move-only-to-explain-a-change">Security</NavLink>
  </Col>
</Card>
```

A spinner answers whether the app is still working, so it belongs only where work is running.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Title>Report</Title>
      <Row>
        <Spinner aria-label="Building the report" />
        <Text>Building the report</Text>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Spin while work is running, and say what the work is.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Row>
        <Spinner aria-hidden="true" />
        <Title>Report</Title>
        <Spinner aria-hidden="true" />
      </Row>
      <Text>Ready to read.</Text>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Add movement as ornament, which looks like something is still loading.</Text>
    </Row>
  </Col>
</Grid2>
```

## Leave the built-in transitions on

The 200ms color change under the pointer tells the reader that a control reacted. You can switch it off with `noTransition`, but keep that for cases where a color has to change exactly, such as a swatch that reports a value.

Hover or press both buttons: the first eases to its new color and the second jumps.

```tsx preview
<Grid2>
  <Col>
    <Row>
      <Button>Default transition</Button>
    </Row>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Let hover and press colors ease in.</Text>
    </Row>
  </Col>
  <Col>
    <Row>
      <Button noTransition>No transition</Button>
    </Row>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Switch transitions off to make a screen feel faster.</Text>
    </Row>
  </Col>
</Grid2>
```

## Keep it short and never in the way

Interface motion should be over before the reader thinks about it. Keep your own to 300ms at most. Small, frequent changes such as a hover are the quickest, and a panel that crosses the screen can take a little longer. What leaves can go faster than what arrives, because the reader has moved on.

Let people click and type while something is still moving. Never hold a page change or a button back until an animation ends.

## Respect the reduced motion setting

Many people ask their device to reduce motion, and for some of them movement causes real discomfort. VaneUI components follow that setting with no code from you. Colors change at once, overlays appear without fading, and spinners and loading placeholders hold still.

Your own animation needs the same care. Remove travel, zoom and spin. A short fade is fine, and it keeps the sense that something changed. Because movement may be missing, pair it with words.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Text>Uploading 3 photos</Text>
      <Progress indeterminate aria-label="Uploading 3 photos" />
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Say what is happening, so a still bar makes sense.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Progress indeterminate aria-label="Uploading" />
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Let movement be the only message.</Text>
    </Row>
  </Col>
</Grid2>
```

The same goes for results. A saved form needs a message such as "Changes saved", not only a button that flashes. A `polite` [Alert](/docs/basic-components/alert) says it on screen and to a screen reader.

## Give your own animation the same timing

A toast or a custom panel feels like part of the product when it moves like the components around it. Start from the library's duration and easing tokens instead of picking new numbers: `--transition-duration` and `--transition-timing`, which the components use, and `--transition-duration-fast`, `--transition-duration-slow`, `--transition-timing-enter` and `--transition-timing-exit` for your own. Animate fading and moving rather than width or height, which can stutter on a phone. Avoid loops, except as a loading cue that stops under reduced motion.

## Effects that follow the scroll

Four props tie an effect to the reader's scrolling instead of a timer:

- [`scrollHighlight`](/docs/basic-components/mark#sweeping-the-highlight-in-on-scroll) sweeps a highlight across a `Mark` as it comes into view.
- [`scrollProgress`](/docs/basic-components/progress#page-scroll-position-with-scrollprogress) fills a bar as the page scrolls.
- [`scrollShadow`](/docs/layout-components/row#shadow-when-the-page-scrolls) fades in a shadow under a sticky header as the page scrolls.
- [`scrollFade`](/docs/layout-components/col#fading-the-edges-of-a-scrolling-column) fades the edge of a scrolling box where there is more to see.

```tsx preview
<Card>
  <Text>Scroll this page and the <Mark scrollHighlight>important phrase</Mark> lights up.</Text>
  <Col scrollFade overflowYAuto tabIndex={0} role="region" aria-label="Recent activity" style={{ height: '7rem' }}>
    <Text>Ana uploaded a file</Text>
    <Text>Ben left a comment</Text>
    <Text>Chloe closed a task</Text>
    <Text>Dev invited a teammate</Text>
    <Text>Eli renamed the project</Text>
    <Text>Fay shared a report</Text>
  </Col>
</Card>
```

A browser that cannot run them shows the component without the effect, and hides the `scrollProgress` bar. Treat all four as extras, never as the only way to learn something.

## Motion tokens and code

The [Design Tokens](/docs/foundations/design-tokens#motion) page lists the duration and timing tokens, what moves by default and the code for your own animation. [All Tokens](/docs/foundations/all-tokens) lists every motion token by name. To change them or switch transitions off per component, see [CSS variables](/docs/customization/css-variables) and [theme defaults](/docs/customization/theme-defaults).
