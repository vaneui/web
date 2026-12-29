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

The ring is 12, 14, 16, 20 and 24px from `xs` to `xl`, with `md` the default.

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

The ring is drawn in the current text color, so on a plain surface an appearance prop colors it directly.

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

Spinner takes `outline` (the default), `filled` and `ghost`, but it paints no surface of its own, so no variant draws a background behind the ring. A `filled` Spinner paints no fill, so its ring has the color an `outline` one has, as with a `filled` [Label](/docs/form-components/label).

On a filled surface (a filled Card, Section or Alert), a Spinner of any appearance takes the fill's text color, as text does.

```tsx demo
<Col>
  <Row flexWrap>
    <Spinner danger aria-label="Loading"/>
    <Spinner success aria-label="Loading"/>
    <Spinner info aria-label="Loading"/>
  </Row>
  <Row flexWrap>
    <Card danger filled wFit><Spinner danger aria-label="Loading"/></Card>
    <Card success filled wFit><Spinner success aria-label="Loading"/></Card>
    <Card secondary filled wFit><Spinner secondary aria-label="Loading"/></Card>
  </Row>
</Col>
```

Most of the time you need neither an appearance nor a variant. With no appearance prop the Spinner inherits the color of whatever it sits in, which is what makes it readable inside a filled Badge, Card or Button without being told anything.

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

`Button` and `IconButton` render this same component for their `loading` prop, so there is one spinner in the library and restyling `theme.spinner` restyles both. That state is documented where it is used, on [Button](/docs/basic-components/button) and [IconButton](/docs/basic-components/icon-button).

Spinner honors `prefers-reduced-motion`: the animation stops for users who ask for less motion.

## Inline with text

Give the Spinner the same size prop as the text beside it, so the ring stays in proportion with the line. In a Card, where a Text without a size prop is 14px, give the Spinner `sm`.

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

## Frequently asked questions

### Should a loading Button contain its own Spinner?

No. Set `loading` on the Button instead. It draws the Spinner, keeps the button's size and accessible name, sets `aria-busy="true"` and blocks a second click. A Spinner placed by hand leaves the button clickable and makes it grow when the ring appears, which can shift the controls beside it.

### When is a skeleton better than a Spinner?

Use the `skeleton` prop when the layout of the coming content is known, such as a profile card or a table, so nothing jumps when the data arrives. Use a Spinner for a short wait of unknown length in a small space. When the total amount of work is known, use Progress.

### Why does my Spinner lose its color on a filled surface?

A Spinner paints no surface of its own, so on a filled Card, Section or Alert it takes the fill's text color whatever its appearance. That keeps the ring visible on the fill. To show the appearance color, place the Spinner on a surface that is not filled.
