---
componentKey: alert
importPath: 'import { Alert } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/alert/Alert.tsx
since: 1.1.0
---

Alert shows messages such as a save confirmation, a failed payment or an upload error. It renders a full-width `<div>` laid out as a flex row, in the `primary` appearance (a neutral bordered strip) unless another is set. A status appearance colors its leading icon and its title, the first `Text` of the message block (a `Col` or `Stack`, also one nested inside a `Row` or `Col` of the message), and the `Text` after the title is secondary. A plain message with neither takes the status color itself. A note that is part of the page from the first render fits a [Card](/docs/layout-components/card), and an error about one input fits the `error` prop of [Field](/docs/form-components/field). A message the user must answer before continuing belongs in a [Modal](/docs/overlay-components/modal).

## Basic usage

Alert is a live region: assistive technology announces its content when it appears, without the user having to find it. Use it for messages that result from something the user just did.

```tsx demo
<Alert>Scheduled maintenance starts at 02:00 UTC.</Alert>
```

By default it renders `role="alert"`, which interrupts. For a message that can wait for a natural pause, use `polite`, which renders `role="status"`.

```tsx demo
<Alert polite success>Your changes were saved.</Alert>
```

Render an Alert only when the message appears. An Alert present on first paint is not announced, because a live region announces changes, not initial content.

## Appearances

```tsx demo
<Col>
  <Alert info>A new version is available.</Alert>
  <Alert success polite>Your changes were saved.</Alert>
  <Alert warning>Your trial ends in three days.</Alert>
  <Alert danger>Payment failed. Update your card to continue.</Alert>
</Col>
```

## Variants

```tsx demo
<Col>
  <Alert danger>Outline, the default.</Alert>
  <Alert danger filled>Filled, for the loudest messages.</Alert>
</Col>
```

## With a title and actions

A `Text`, `Col`, `Stack` or `Row` placed directly in an Alert takes the free width of the row, so a `Button` after the message sits at the end edge. `itemsCenter` centres the button on a short message.

```tsx demo
<Alert warning itemsCenter>
  <Col noGap>
    <Text fontSemibold>Your trial ends in three days</Text>
    <Text>Add a payment method to keep your projects running.</Text>
  </Col>
  <Button warning filled>Add card</Button>
</Alert>
```

For a message of several lines, or more than one button, put the buttons in the `Col`, under the text.

```tsx demo
<Alert danger>
  <Col>
    <Col noGap>
      <Text fontSemibold>Payment failed</Text>
      <Text>The card ending in 4242 was declined. Update the card or try another payment method. Your projects keep running for seven days.</Text>
    </Col>
    <Row flexWrap>
      <Button danger filled>Update card</Button>
      <Button danger ghost>Contact support</Button>
    </Row>
  </Col>
</Alert>
```

## With an icon

A leading icon spans one text line, so it centres on the first line of the message. The Alert sets its width from the size prop: 16px at `md`. An icon with a `size-*` class keeps that size.

```tsx demo
<Alert info>
  <Info />
  A new version is available. Reload to update.
</Alert>
```

## Font family

Alert text renders in the sans font (`fontSans`, the default) with body line-height, even when the page uses another font. Pass `fontMono` for a machine-style message.

```tsx demo
<Alert danger fontMono>Error 503: upstream connect error</Alert>
```

## Shapes

Alert is `squircle` by default (`rounded` draws plain round corners). `sharp` suits an alert pinned to the edge of a panel, where a radius would leave a gap against the edge.

```tsx demo
<Col>
  <Alert>Squircle, the default</Alert>
  <Alert sharp>Sharp</Alert>
  <Alert pill>Pill</Alert>
</Col>
```

## Sizes

The size prop sets the text, radius, padding, gap and icon together. Alert text runs one step below body text, so `md` renders 14px text, and the radius matches an Input of the same size. Text placed directly in the Alert is centered by the height of its capital letters, in the `<span class="vane-text-run">` that [How Button centers its label](/docs/basic-components/button#how-button-centers-its-label) explains.

A `Text` that carries the message, on its own or in a `Col`, `Stack` or `Row` of the message (at any depth: a `Col` of title and description above a `Row` of buttons counts), follows the Alert's size too: an unsized `Text` takes the Alert's text size, and `<Text sm>` sits one step below it (12px at `md`, too small for a description). Give the title and the description the same size and set the title apart with `fontSemibold`, as in the examples above. This needs `@vaneui/ui` 1.7.2 or later. Before it, such a `Text` stayed at 16px at every Alert size. From `@vaneui/ui` 1.13.0 the wrappers count at any depth; before it only a `Text` one wrapper deep took the Alert's size, title color and secondary description. Browsers without `@scope` (Firefox before 146) keep the one-wrapper rule.

| Size | Text | Radius | Padding | Gap | Icon |
|------|------|--------|---------|-----|------|
| `xs` | 12px | 6px | 8px | 6px | 14px |
| `sm` | 13px | 8px | 10px | 6px | 15px |
| `md` | 14px | 9px | 12px | 8px | 16px |
| `lg` | 16px | 10px | 16px | 12px | 18px |
| `xl` | 18px | 12px | 20px | 16px | 21px |

```tsx demo
<Col>
  <Alert xs>Extra small</Alert>
  <Alert sm>Small</Alert>
  <Alert>Medium, the default</Alert>
  <Alert lg>Large</Alert>
  <Alert xl>Extra large</Alert>
</Col>
```

## Frequently asked questions

### How do I make an Alert dismissible?

Alert has no close button of its own. Put an `IconButton` with an `aria-label`, such as `aria-label="Dismiss"`, after the message, and remove the Alert from your state in its `onClick`. Wrap the message in a `Text` so it takes the free width and the button sits at the end edge, as in [With a title and actions](#with-a-title-and-actions). Inside a form, give the IconButton `type="button"`.

### How do I stack an Alert's button under the message on phones?

Pass `mobileStack`. An Alert is a flex row and takes the same breakpoint props as `Row`, so below 768px the message and the button stack into a column, and the default `itemsStart` aligns them at the start edge. Use `tabletStack` to stack below 1024px. With your own Tailwind build, the breakpoint props need the `@vaneui/ui/tokens` import.

### Can I use Alert as a toast?

Alert is an inline message: it renders in the page flow where you place it, and VaneUI ships no toast container. For toasts, render Alerts inside a fixed container of your own. While a [Modal](/docs/overlay-components/modal#content-outside-the-dialog-that-stays-usable) is open, that container becomes inert with the rest of the page, unless it is a child of `<body>` that carries the `data-vane-overlay` attribute.
