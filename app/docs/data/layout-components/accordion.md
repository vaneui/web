---
componentKey: accordion
propsTables: Accordion=accordion.main, AccordionItem=accordion.item
importPath: 'import { Accordion, AccordionItem } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/accordion/Accordion.tsx
since: 1.8.6
---

Accordion shows a group of titled rows that expand to reveal their content, such as an FAQ or a set of settings. Each `AccordionItem` is a native `<details>` element, so the browser owns the open state, the Enter and Space keys on the row, and find-in-page. For a panel that stays fully visible, use a [Card](/docs/layout-components/card). Accordion and AccordionItem need `@vaneui/ui` 1.8.6 or later.

## One item open at a time

The items of an Accordion share a generated `name`, so opening one closes the other. Give an item a `title` for its row and put the content inside it. Wrap the content in `Text` or other components: the item adds the padding.

```tsx demo
<Accordion>
  <AccordionItem title="What does it cost?" defaultOpen>
    <Text>Nothing: the library is open source.</Text>
  </AccordionItem>
  <AccordionItem title="Can I theme it?">
    <Text>Yes, through ThemeProvider or CSS variables.</Text>
  </AccordionItem>
  <AccordionItem title="Does it work with Next.js?">
    <Text>Yes. The components render on the server and on the client.</Text>
  </AccordionItem>
</Accordion>
```

`name` on the Accordion sets the group name yourself, for two Accordions that should share one open item.

## Anatomy

An Accordion is a bordered group of items, each with a summary row, a chevron and its content.

```anatomy
accordion
```

## Accordion, Card or SegmentedControl: when to hide content behind a row

Accordion fits content that some readers need and others skip, such as FAQ answers, advanced settings or the details of an order line. The titles stay in view, so the reader scans them and opens only what applies. Reach for another component when the job is different:

- Content every reader needs: show it in a [Card](/docs/layout-components/card) or on the page, since a closed row costs a click and hides the text from a skim.
- A switch between views of the same data: [SegmentedControl](/docs/form-components/segmented-control).
- A short hint about one control: [Tooltip](/docs/overlay-components/tooltip).
- Links to other pages: [NavLink](/docs/basic-components/navlink)s in a `Col` with `as="nav"`.

## Several items open with multiple

`multiple` drops the shared name, so every item opens and closes on its own.

```tsx demo
<Accordion multiple>
  <AccordionItem title="Shipping" defaultOpen>
    <Text>Orders leave the warehouse within two days.</Text>
  </AccordionItem>
  <AccordionItem title="Returns" defaultOpen>
    <Text>Unused items can be returned within 30 days.</Text>
  </AccordionItem>
  <AccordionItem title="Warranty">
    <Text>Every product carries a one-year warranty.</Text>
  </AccordionItem>
</Accordion>
```

## Open by default and controlled items

`defaultOpen` opens an item on first render and leaves the rest to the browser. For a controlled item, pass `open` and `onOpenChange`, which receives the new open state.

```tsx demo
const [open, setOpen] = useState(true);

return (
  <Col>
    <Button onClick={() => setOpen(!open)}>{open ? 'Close' : 'Open'} the item</Button>
    <Accordion>
      <AccordionItem title="Controlled item" open={open} onOpenChange={setOpen}>
        <Text>The button and the row change the same state.</Text>
      </AccordionItem>
    </Accordion>
  </Col>
);
```

## Sizes

Accordion comes in `xs`, `sm`, `md` (default), `lg` and `xl`. The items follow the size of the Accordion, so you set it once. Text in an item runs on the [panel scale](/docs/foundations/typography#panel-scale-inside-cards-dialogs-and-popups): an unsized `Text` is 14px.

From `@vaneui/ui` 1.16.0, a row and its content take the inline padding of a `Card` of the same size: 12, 16, 24, 32 and 40px from `xs` to `xl`, stepping down to 12, 16, 20, 24 and 32px below 1024px and 8, 12, 16, 20 and 24px below 768px. To keep the desktop value at every width, turn `responsiveSizing` off on both parts:

```tsx
<ThemeProvider themeDefaults={{ accordion: { summary: { responsiveSizing: false }, content: { responsiveSizing: false } } }}>
  <App />
</ThemeProvider>
```

```tsx demo
<Col>
  <Accordion xs>
    <AccordionItem title="Extra small" defaultOpen><Text>Compact rows.</Text></AccordionItem>
  </Accordion>
  <Accordion>
    <AccordionItem title="Medium" defaultOpen><Text>The default size.</Text></AccordionItem>
  </Accordion>
  <Accordion xl>
    <AccordionItem title="Extra large" defaultOpen><Text>Roomy rows.</Text></AccordionItem>
  </Accordion>
</Col>
```

## Appearances

Accordion takes the appearance props (`accent`, `success`, `danger` and the rest) like [Card](/docs/layout-components/card).

```tsx demo
<Accordion accent>
  <AccordionItem title="Accent" defaultOpen>
    <Text>The border and the focus ring take the accent color.</Text>
  </AccordionItem>
  <AccordionItem title="Second row">
    <Text>More content.</Text>
  </AccordionItem>
</Accordion>
```

## Variants

The variant goes on the Accordion. `outline` (default) draws the border and the dividers, `ghost` keeps the dividers only, and `filled` tints the group.

```tsx demo
<Col>
  <Accordion>
    <AccordionItem title="Outline" defaultOpen><Text>Border and dividers.</Text></AccordionItem>
    <AccordionItem title="Second row"><Text>More content.</Text></AccordionItem>
  </Accordion>
  <Accordion ghost>
    <AccordionItem title="Ghost" defaultOpen><Text>Dividers only.</Text></AccordionItem>
    <AccordionItem title="Second row"><Text>More content.</Text></AccordionItem>
  </Accordion>
  <Accordion filled>
    <AccordionItem title="Filled" defaultOpen><Text>A tinted group.</Text></AccordionItem>
    <AccordionItem title="Second row"><Text>More content.</Text></AccordionItem>
  </Accordion>
</Col>
```

## Shapes

`squircle` is the default. `rounded`, `pill` and `sharp` change the corners of the group, as on [Card](/docs/layout-components/card).

```tsx demo
<Accordion sharp>
  <AccordionItem title="Sharp corners" defaultOpen>
    <Text>The group has no radius.</Text>
  </AccordionItem>
  <AccordionItem title="Second row">
    <Text>More content.</Text>
  </AccordionItem>
</Accordion>
```

## States

### Disabled items

`disabled` on an item keeps it closed and out of reach of the keyboard. The row keeps the pointer and shows `not-allowed` (from `@vaneui/ui` 1.15.0), and a click does nothing.

```tsx demo
<Accordion>
  <AccordionItem title="Available">
    <Text>This item opens.</Text>
  </AccordionItem>
  <AccordionItem title="Locked" disabled>
    <Text>This content is not reachable.</Text>
  </AccordionItem>
</Accordion>
```

## Height animation and find-in-page

Where the browser supports both `::details-content` and `interpolate-size` (Chrome 131 and later), the item animates its height as it opens and closes. Elsewhere (Safari and Firefox today), and with reduced motion, it opens at once. Because the content is real DOM inside a `<details>`, find-in-page opens a closed item that contains the match.

## Keep controls out of the title

The whole row is the toggle, so a button or link inside `title` would trigger both actions. Put buttons and links in the item content.

```tsx demo
<Accordion>
  <AccordionItem title="Billing" defaultOpen>
    <Text>Your next invoice is due on the first of the month.</Text>
    <Row>
      <Button>Download invoice</Button>
      <Button secondary>Change plan</Button>
    </Row>
  </AccordionItem>
</Accordion>
```

## Other props

`AccordionItem` and `Accordion` take these besides the boolean props.

| Prop | Default | Description |
|------|---------|-------------|
| `title` |  | Content of the summary row on `AccordionItem` |
| `defaultOpen` | `false` | Opens the item at first, for an uncontrolled item |
| `open` |  | Open state of a controlled item. Pair it with `onOpenChange` |
| `onOpenChange` |  | Called with the new state when the user opens or closes the item |
| `disabled` | `false` | Keeps the item as it is and takes its row out of the Tab order |
| `multiple` | `false` | On `Accordion`: lets several items be open at once |
| `name` | generated | On `Accordion`: group name the items share. Ignored with `multiple` |

## Accordion do and don't

**Do:** write titles of a few words in sentence case that name what opens, such as "Can I theme it?" or "Shipping".

**Don't:** write Title Case or a full sentence of instructions as the title, because a screen reader reads the whole title each time focus lands on the row ([Writing UI text](/docs/foundations/writing-ui-text#sentence-case-everywhere)).

**Do:** add `multiple` when readers compare items or work through several of them, such as settings groups.

**Don't:** keep one item open at a time there, because opening the next item closes the one the reader was using.

**Do:** keep a required step, a warning or a price in the open page, or open its item with `defaultOpen`.

**Don't:** hide information every reader needs in a closed item, because a reader who skims the titles never opens it.

## Accordion keyboard and screen reader support

Each `AccordionItem` renders a native `<details>` element with a `<summary>` row, so the browser supplies the keyboard behavior and the semantics; the Accordion around the items is a `<div>`.

| Key | Action |
|-----|--------|
| Tab, Shift+Tab | Move to the next or previous row, or to a link or control in an open item |
| Enter, Space | Open or close the focused row |

The arrow keys do not move between rows. A row shows a focus ring from the keyboard and none on a click; the ring reaches 3:1 in light, in dark and on a fill (from `@vaneui/ui` 1.15.0). Screen readers announce the row by its title, with its expanded or collapsed state; the chevron is hidden from them (`aria-hidden`). A `disabled` item gets `aria-disabled="true"` on its row and leaves the Tab order, and neither a click nor a key opens it.

What you add:

- A heading above the Accordion (`SectionTitle` or `Title`). The rows are not headings, so a screen reader's list of headings skips them.
- Content wrapped in `Text` and other components, with buttons and links in the content, never in `title` (see [Keep controls out of the title](#keep-controls-out-of-the-title)).

See [Accessibility](/docs/foundations/accessibility) for what every screen needs.

## Frequently asked questions

### Should more than one item be open at once?

Keep the default, one at a time, when each item answers a separate question, such as an FAQ, so the list stays short. Add `multiple` when readers compare items or fill in several of them, such as filter groups or settings, because closing one item to open the next loses their place.

### Should an Accordion hide required form fields?

Better not. A field in a closed item is out of sight, so a user can submit without knowing it exists and then miss the error. Keep required fields on the page. Put optional settings in an item, and if one can fail validation, control its `open` state and open it when it has an error.

### Does a closed item hide its content from search?

No. The content stays in the DOM inside a native `<details>` element, so search engines can read it and find-in-page in a browser that supports it opens the matching item. People who skim still see only the titles, so keep anything every reader needs outside the Accordion.
