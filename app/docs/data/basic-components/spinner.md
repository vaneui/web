---
componentKey: spinner
importPath: 'import { Spinner } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/spinner/Spinner.tsx
since: 1.1.0
---

Spinner stands in for content that is not there yet, while data loads or a job runs. It renders an inline-block `<span>` and takes no padding, border or shape props.

## Basic usage

Spinner indicates that something is in progress. Give it an `aria-label` so the busy state has a name, since the ring itself carries no text.

```tsx demo
<Row>
  <Spinner aria-label="Payment pending"/>
  <Text>Waiting for your bank to confirm the payment…</Text>
</Row>
```

It renders `role="status"` with the `aria-label` as its name. [Spinner keyboard and screen reader support](#spinner-keyboard-and-screen-reader-support) explains when a screen reader reads it.

## Spinner, Progress or skeleton: picking a loading cue

Spinner is for a short wait of unknown length in a small space: a panel that refreshes, a list that loads its next page, a check that runs as the user types. Other waits have a better cue:

- **The total is known**, such as an upload or an import of 8 files: [Progress](/docs/basic-components/progress), which shows how far the work has gone.
- **The layout of the content is known**, such as a profile card or a table: the `skeleton` prop ([Skeleton](/docs/basic-components/skeleton)), so the page does not jump when the data arrives.
- **A button waits on its own action:** `loading` on [Button](/docs/basic-components/button), which keeps the button's size and name and blocks a second click.
- **The whole screen waits:** a Spinner on an [Overlay](/docs/overlay-components/overlay).

## Sizes

The ring is one em square, so it scales with the size prop and lines up with text of the same size.

```tsx demo
<Row flexWrap>
  <Spinner xs aria-label="Loading"/>
  <Spinner sm aria-label="Loading"/>
  <Spinner aria-label="Loading"/>
  <Spinner lg aria-label="Loading"/>
  <Spinner xl aria-label="Loading"/>
</Row>
```

## Appearances

The ring is drawn in the current text colour, so an appearance prop colours it directly.

```tsx demo
<Row flexWrap>
  <Spinner primary aria-label="Loading"/>
  <Spinner accent aria-label="Loading"/>
  <Spinner secondary aria-label="Loading"/>
  <Spinner tertiary aria-label="Loading"/>
  <Spinner success aria-label="Loading"/>
  <Spinner danger aria-label="Loading"/>
  <Spinner warning aria-label="Loading"/>
  <Spinner info aria-label="Loading"/>
</Row>
```

## Variants

An appearance only becomes a colour through a variant, so Spinner carries the same `outline` / `filled` / `ghost` axis as everything else. It has no background of its own, so the variant does one thing here: it picks which colour of the appearance the ring paints in.

`outline`, the default, uses the appearance's own colour, for a spinner on a plain surface. `filled` uses the "on this fill" colour, for a spinner sitting on a filled surface of the same appearance.

```tsx demo
<Col>
  <Row flexWrap>
    <Spinner danger aria-label="Loading"/>
    <Spinner success aria-label="Loading"/>
    <Spinner info aria-label="Loading"/>
  </Row>
  <Row flexWrap>
    <Card danger filled wFit><Spinner danger filled aria-label="Loading"/></Card>
    <Card success filled wFit><Spinner success filled aria-label="Loading"/></Card>
    <Card info filled wFit><Spinner info filled aria-label="Loading"/></Card>
  </Row>
</Col>
```

Most of the time you do not need either. With no appearance prop the Spinner inherits the colour of whatever it sits in, which is what makes it readable inside a filled Badge, Card or Button without being told anything.

```tsx demo
<Row flexWrap>
  <Badge info filled><Spinner xs aria-label="Loading"/> Syncing</Badge>
  <Card sm filled secondary wFit>
    <Row>
      <Spinner sm aria-label="Loading"/>
      <Text sm>Rebuilding index</Text>
    </Row>
  </Card>
</Row>
```

Setting an appearance that matches the surface you are on is the one thing to avoid: `<Spinner secondary>` inside a `secondary filled` Card resolves to the outline colour, which is the surface's own colour, so the ring disappears.

`Button` and `IconButton` render this same component for their `loading` prop, so there is one spinner in the library and restyling `theme.spinner` restyles both. That state is documented where it is used, on [Button](/docs/basic-components/button) and [IconButton](/docs/basic-components/icon-button).

Spinner honours `prefers-reduced-motion`: the animation stops for users who ask for less motion.

## Inline with text

Because the ring is sized in em, it matches the text beside it: give the Spinner and the Text the same size prop. In a Card, where a Text without a size prop is 14px, give the Spinner `sm`.

```tsx demo
<Row>
  <Spinner sm aria-label="Loading"/>
  <Text sm secondary>Checking availability…</Text>
</Row>
```

## Spinner do and don't

**Do:** name the work in `aria-label`, such as "Loading invoices" or "Saving draft", because the label is all a screen reader gets.

**Don't:** label every Spinner on a screen "Loading", because the reader cannot tell them apart.

**Do:** set `loading` on the Button that started the work.

```tsx demo
<Button filled loading>Save changes</Button>
```

**Don't:** put a Spinner inside the Button by hand, because the button stays clickable and grows when the Spinner appears.

```tsx
<Button filled><Spinner sm aria-label="Saving"/> Save changes</Button>
```

**Do:** add a line of text when the wait can last more than a moment, as "Checking availability…" does above.

**Don't:** leave a Spinner alone in a large empty area, because nothing tells the reader what is loading or whether it stalled.

## Spinner keyboard and screen reader support

Spinner renders a `<span role="status">` with no text of its own. It takes no focus and handles no keys.

- **Name:** the `aria-label` is the status's name. Without it, a screen reader that reaches the Spinner finds a status with nothing to read.
- **Announcement:** a live region announces changes to its text, and a Spinner has none, so a screen reader may say nothing when one appears. For a wait the user must hear about, keep a `role="status"` text on the page and change its words, as on the [Skeleton](/docs/basic-components/skeleton#skeleton-keyboard-and-screen-reader-support) page.
- **In a Button:** with `loading`, the Button renders the Spinner with no role and hidden from assistive technology, and sets `aria-busy="true"` and `disabled` on itself, so the button keeps its own label as its name.

See [Accessibility](/docs/foundations/accessibility).
