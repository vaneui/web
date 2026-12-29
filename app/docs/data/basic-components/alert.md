---
componentKey: alert
importPath: 'import { Alert } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/alert/Alert.tsx
since: 1.1.0
---

Alert shows messages such as a save confirmation, a failed payment or an upload error. It renders a full-width `<div>` laid out as a flex row, in the `primary` appearance (light gray with a border) unless another is set. A status appearance tints the Alert and colors its border, leading icon and title, and the `Text` after the title is secondary. The title is the first `Text` of the message block (a `Col` or `Stack`, also one nested inside a `Row` or `Col` of the message). A plain message with neither an icon nor such a block takes the status color itself.

## Basic usage

Alert is a live region: assistive technology announces its content when it appears, without the user having to find it. Use it for messages that result from something the user just did. Most need three things: a title that says what happened, a sentence that says what to do next, and a `Button` when there is something to press.

```tsx demo
<Alert danger>
  <CircleExclamationPoint />
  <Col>
    <Col noGap>
      <Text fontSemibold>Upload failed</Text>
      <Text>The file is over 10MB. Choose a smaller one.</Text>
    </Col>
    <Button danger filled>Choose file</Button>
  </Col>
</Alert>
```

Alert adds no icon of its own. The one here is from the `lucide-react` package. Any SVG that draws in `currentColor` takes the same size and color (see [Icons](/docs/foundations/icons)).

By default Alert renders `role="alert"`, which interrupts. For a message that can wait for a natural pause, use `polite`, which renders `role="status"`. A confirmation that leaves the user nothing to do can be one line of text.

```tsx demo
<Alert polite success>Your changes were saved.</Alert>
```

Render an Alert only when the message appears. An Alert present on first paint is not announced, because a live region announces changes, not initial content.

## Alert, Card, Field error or Modal: where a message belongs

Alert is for a message about something that just happened, often as a result of what the user did: a failed payment, a finished import, a lost connection. It is gray, or tinted with its status color, so it stands apart from a Card with no color set. Other messages take another component:

- **A note that is part of the page from the first render**, such as an explanation above a form: a [Card](/docs/layout-components/card) or a [Text](/docs/typography-components/text).
- **An error about one input:** the `error` prop of [Field](/docs/form-components/field), which sits next to the field and is read with it.
- **A choice the user must make before continuing:** a [Modal](/docs/overlay-components/modal).
- **A status word on an item in a list**, such as "Paid" or "Overdue": a [Badge](/docs/basic-components/badge).

## Sizes

The size prop sets the text, radius, padding, gap and icon together. Alert text runs one step below body text, so `md` renders 14px text, and the corners are tighter than those of a Card of the same size. Text placed directly in the Alert is centered by the height of its capital letters, in the `<span class="vane-text-run">` that [How Button centers its label](/docs/basic-components/button#how-button-centers-its-label) explains.

A `Text` that carries the message, on its own or in a `Col`, `Stack` or `Row` of the message (at any depth: a `Col` of title and description above a `Row` of buttons counts), follows the Alert's size too: an unsized `Text` takes the Alert's text size, and `<Text sm>` sits one step below it (12px at `md`, too small for a description). Give the title and the description the same size and set the title apart with `fontSemibold`, as in the examples on this page. This needs `@vaneui/ui` 1.7.2 or later. Before it, such a `Text` stayed at 16px at every Alert size. From `@vaneui/ui` 1.13.0 the wrappers count at any depth; before it only a `Text` one wrapper deep took the Alert's size, title color and secondary description. Browsers without `@scope` (Firefox before 146) keep the one-wrapper rule.

| Size | Text | Radius (at `rounded`) | Padding | Gap | Icon |
|------|------|--------|---------|-----|------|
| `xs` | 12px | 6px | 8px | 4px | 14px |
| `sm` | 14px | 7px | 12px | 6px | 16px |
| `md` | 14px | 8px | 16px | 8px | 16px |
| `lg` | 16px | 10px | 20px | 12px | 18px |
| `xl` | 18px | 12px | 24px | 16px | 20px |

The Padding column shows the desktop value, the same as a `Popup`'s. It steps down to 8, 10, 12, 16 and 20px below 1024px and to 6, 8, 10, 12 and 16px below 768px (from `xs` to `xl`).

```tsx demo
<Col>
  <Alert xs>Extra small</Alert>
  <Alert sm>Small</Alert>
  <Alert>Medium, the default</Alert>
  <Alert lg>Large</Alert>
  <Alert xl>Extra large</Alert>
</Col>
```

## Appearances

`accent`, `success`, `danger`, `warning` and `info` paint a tint of their color with a border of that color (a dark tint in dark mode, lighter than the page). Leave the color out for a message with no status: the Alert is then gray with the neutral border, as it is with `secondary` or `tertiary`.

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

## Shapes

Alert is `squircle` by default (`rounded` draws plain round corners). `sharp` suits an alert pinned to the edge of a panel, where a radius would leave a gap against the edge.

```tsx demo
<Col>
  <Alert>Squircle, the default</Alert>
  <Alert sharp>Sharp</Alert>
  <Alert pill>Pill</Alert>
</Col>
```

## With a title and actions

A `Text`, `Col`, `Stack` or `Row` placed directly in an Alert takes the free width of the row, so a `Button` after the message sits at the end edge. `itemsCenter` centers the button on a short message.

```tsx demo
<Alert warning itemsCenter>
  <Col noGap>
    <Text fontSemibold>Your trial ends in three days</Text>
    <Text>Add a payment method to keep your projects running.</Text>
  </Col>
  <Button warning filled>Add card</Button>
</Alert>
```

Put the buttons in the `Col`, under the text, when the message has several lines, when there is more than one button, or when the Alert has to fit a phone, where a button beside the message leaves the text a narrow column. [Basic usage](#basic-usage) does this with one button.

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

A leading icon spans one text line, so it centers on the first line of the message. The Alert sets the icon's width from the size prop: 16px at `md`. An icon with a `size-*` class keeps that size.

```tsx demo
<Alert info>
  <Info />
  A new version is available. Reload to update.
</Alert>
```

## Font family

Alert text renders in the sans font (`fontSans`, the default) on its own line height (16, 20, 20, 24 and 28px lines from `xs` to `xl`), even when the page uses another font. Pass `fontMono` for a machine-style message.

```tsx demo
<Alert danger fontMono>Error 503: upstream connect error</Alert>
```

## Other props

Besides the boolean props and the native `<div>` attributes:

| Prop | Default | Description |
|------|---------|-------------|
| `polite` | `false` | Renders `role="status"`, which waits for a pause, instead of `role="alert"`, which interrupts |

## Alert do and don't

**Do:** pass `polite` for a routine message such as "Changes saved", because it waits until the screen reader pauses.

**Don't:** leave a routine message on the default `role="alert"`, because it interrupts whatever the screen reader is reading. Keep the default for errors and time-critical news.

**Do:** write a short title that says what happened and one sentence that says what to do next.

```tsx demo
<Alert danger>
  <Col noGap>
    <Text fontSemibold>Export failed</Text>
    <Text>The file is over 50MB. Pick a shorter date range and export again.</Text>
  </Col>
</Alert>
```

**Don't:** open with "Error" or write a paragraph, because the reader learns neither what failed nor how to fix it.

```tsx
<Alert danger>Error! Something went wrong while processing your request. Please try again later.</Alert>
```

**Do:** give an Alert at most one `filled` Button, for its main action, and make the others `ghost` or `secondary`.

**Don't:** put two filled Buttons in one Alert, because an Alert is one region and two loud actions give it no starting point.

## Alert keyboard and screen reader support

Alert renders a `<div>` with `role="alert"`, or `role="status"` with `polite`. The appearance changes only the colors: a `danger` Alert is no more urgent to a screen reader than a `success` one, and `polite` alone picks the role.

- **Keys and focus:** Alert handles no keys and does not move focus. The reader stays where they were, and the Buttons and links inside it are ordinary Tab stops in reading order.
- **Announcements:** the screen reader reads the Alert's text when the Alert is added or its text changes, at once with `role="alert"` and at the next pause with `role="status"`. Text present on first paint is not read out (see [Basic usage](#basic-usage)).
- **Icon and color:** a leading icon and the status color carry no words, so the message itself says what happened.

What you add: render the Alert at the moment its message appears, do not remove an Alert that holds an action on a timer, since a keyboard user may not reach the action in time, and give a dismiss `IconButton` an `aria-label`, plus `type="button"` inside a form (see [How do I make an Alert dismissible?](#how-do-i-make-an-alert-dismissible)). See [Accessibility](/docs/foundations/accessibility).

## Frequently asked questions

### How do I make an Alert dismissible?

Alert has no close button of its own; one is [planned on the Roadmap](/docs/reference/roadmap#planned-additions-to-current-components). Put an `IconButton` with an `aria-label`, such as `aria-label="Dismiss"`, after the message, and remove the Alert from your state in its `onClick`. Wrap the message in a `Text` so it takes the free width and the button sits at the end edge, as in [With a title and actions](#with-a-title-and-actions). Inside a form, give the IconButton `type="button"`.

### How do I stack an Alert's button under the message on phones?

Pass `mobileStack`. An Alert is a flex row and takes the same breakpoint props as `Row`, so below 768px the message and the button stack into a column, and the default `itemsStart` aligns them at the start edge. Use `tabletStack` to stack below 1024px. With your own Tailwind build, the breakpoint props need the `@vaneui/ui/tokens` import.

### Can I use Alert as a toast?

Alert is an inline message: it renders in the page flow where you place it, and VaneUI ships no toast container. For toasts, render Alerts inside a fixed container of your own. While a [Modal](/docs/overlay-components/modal#content-outside-the-dialog-that-stays-usable) is open, that container becomes inert with the rest of the page, unless it is a child of `<body>` that carries the `data-vane-overlay` attribute.
