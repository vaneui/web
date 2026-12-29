---
componentKey: tooltip
importPath: 'import { Tooltip } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/tooltip/Tooltip.tsx
since: 1.1.0
---

Tooltip is for hints of a few words, such as a keyboard shortcut or the full text of an abbreviation. The hint renders as a Popup with `role="tooltip"`, so opening it does not move focus. For content the user clicks into, such as a form or a list of links, open a [Popup](/docs/overlay-components/popup) on click instead; for a list of actions, use a [Menu](/docs/overlay-components/menu).

## Basic usage

Tooltip describes its trigger with a short hint on hover and on keyboard focus. Pass the trigger as the child and the hint as `content`. The hint renders as an ink label: near-black in light mode, near-white in dark mode.

```tsx demo
<Tooltip content="Saves without leaving the page">
  <Button>Save</Button>
</Tooltip>
```

The trigger must accept a ref. `Button`, `IconButton`, `Badge`, `Link` and the other element components do.

Tooltip takes [Popup](/docs/overlay-components/popup) props directly (size, appearance, variant, shape, placement, `arrow`, `offset`, `className` and the rest), and they style the label. Its own props are `content`, `open`, `defaultOpen`, `onOpenChange`, `openDelay` (default `300`), `closeDelay` (default `100`), `popupProps`, `popupId` and `disabled`.

From `@vaneui/ui` 1.8.6 an open tooltip sits in the browser's top layer, like a [Popup](/docs/overlay-components/popup#top-layer), so no `z-index` on the page covers it. Browsers without the popover API (before Chrome 114, Firefox 125 and Safari 17) stack by `z-index`. See [Top layer and stacking](/docs/overlay-components/modal#top-layer-and-stacking).

## Tooltip, help text, Popup or Menu: choosing the right one

A Tooltip holds a few words about a control: the action of an icon-only button, a keyboard shortcut, the full text of an abbreviation.

- A rule or warning the user needs to finish a task is help text: the `description` of a [Field](/docs/form-components/field), or text in the page. A tap does not open a tooltip, so a phone user never sees it.
- Content with links, buttons or fields is a [Popup](/docs/overlay-components/popup) opened on click.
- A list of actions is a [Menu](/docs/overlay-components/menu).

## Opening on hover and on keyboard focus

A tooltip that only opens on hover is invisible to keyboard users, so Tooltip opens on focus too. Tab to the second button to see it.

```tsx demo
<Row flexWrap>
  <Tooltip content="Opens on hover">
    <Button secondary>Hover me</Button>
  </Tooltip>
  <Tooltip content="Opens on focus as well">
    <Button secondary>Tab to me</Button>
  </Tooltip>
</Row>
```

## Sizes

Tooltip defaults to `sm`. Its text, padding and corner radius follow its own size, `xs` to `xl`. The text runs 11, 12, 13, 14 and 15px, no larger than the text of a Button of the same size, and a one-line tooltip is a little shorter than that Button. The tooltip does not shrink on phones. Text placed directly in the tooltip is centered by the height of its capital letters, in the `<span class="vane-text-run">` that [How Button centers its label](/docs/basic-components/button#how-button-centers-its-label) explains.

```tsx demo
<Row flexWrap>
  <Tooltip xs content="An xs tooltip">
    <Button xs>xs</Button>
  </Tooltip>
  <Tooltip content="An sm tooltip, the default">
    <Button>sm</Button>
  </Tooltip>
  <Tooltip md content="An md tooltip">
    <Button md>md</Button>
  </Tooltip>
  <Tooltip lg content="An lg tooltip">
    <Button lg>lg</Button>
  </Tooltip>
  <Tooltip xl content="An xl tooltip">
    <Button xl>xl</Button>
  </Tooltip>
</Row>
```

## Appearances, variants and shapes

Appearance, variant and shape props restyle the label. `secondary` restores the gray look of earlier versions.

```tsx demo
<Row flexWrap>
  <Tooltip content="Ink, the default">
    <Button>default</Button>
  </Tooltip>
  <Tooltip secondary content="Gray">
    <Button>secondary</Button>
  </Tooltip>
  <Tooltip danger content="Deletes the project for everyone">
    <Button danger>danger</Button>
  </Tooltip>
  <Tooltip sharp content="Sharp corners">
    <Button>sharp</Button>
  </Tooltip>
  <Tooltip outline danger border content="Outline danger">
    <Button>outline danger</Button>
  </Tooltip>
</Row>
```

To change every tooltip in an app, set the default once on [`ThemeProvider`](/docs/customization/using-theme-provider):

```tsx
<ThemeProvider themeDefaults={{ tooltip: { secondary: true } }}>
  <App />
</ThemeProvider>
```

`popupProps` is still supported and is combined with the direct props, which helps when several tooltips share one props object. Pass one value per category (one size, one appearance, and so on) across the two.

## Placement

Tooltip opens above its trigger and flips to the other side when there is no room. All twelve `place*` props from Popup work on `Tooltip` directly, and `arrow` adds a pointer. With `arrow`, the gap (`offset`, 4px by default) is measured from the arrow tip, so the tip sits that far from the trigger instead of touching it. Top and bottom tooltips stay on screen when the trigger sits at the edge of the viewport.

```tsx demo
<Row flexWrap>
  <Tooltip content="Above">
    <Button>Top</Button>
  </Tooltip>
  <Tooltip placeBottom content="Below">
    <Button>Bottom</Button>
  </Tooltip>
  <Tooltip placeRight content="To the right">
    <Button>Right</Button>
  </Tooltip>
  <Tooltip placeRight arrow content="Points at its trigger">
    <Button>Arrow</Button>
  </Tooltip>
</Row>
```

## Long hints

A long hint wraps inside a width cap that grows with size, from 16 to 32rem across `xs` to `xl` and 20rem at the default `sm`, instead of running across the page.

```tsx demo
<Tooltip content="Archiving moves the conversation out of your inbox. Replies bring it back, and nothing is deleted.">
  <Button secondary>Archive</Button>
</Tooltip>
```

## Delays

`openDelay` keeps tooltips from flashing as the pointer crosses the screen. `closeDelay` gives the pointer time to move onto the tooltip itself.

```tsx demo
<Row flexWrap>
  <Tooltip content="Appears at once" openDelay={0}>
    <Button>No delay</Button>
  </Tooltip>
  <Tooltip content="Waits half a second" openDelay={500}>
    <Button>Slow</Button>
  </Tooltip>
</Row>
```

## Icon-only triggers

A common use is showing the name of a control that has no visible label. The `aria-label` names the button for screen readers, and the tooltip shows the same words on hover and focus. This is the exception to the rule below against repeating a label: the button has no visible name, so the tooltip is the only place a sighted user sees it, and a screen reader may read the words twice, as the name and as the description. A warning such as "the old key stops working" belongs in the page, where a tap reaches it.

```tsx demo
<Row>
  <Text sm>API key</Text>
  <Tooltip content="Rotate key">
    <IconButton secondary aria-label="Rotate key"><RefreshCw /></IconButton>
  </Tooltip>
</Row>
```

## Tooltip on a Menu or PopupTrigger trigger

A Tooltip can be the trigger of a [Menu](/docs/overlay-components/menu) or a `PopupTrigger`. The ref, event handlers and `aria-*` attributes they pass to their trigger go on to the Tooltip's child, so a click opens the popup, it anchors to the button, and the tooltip still describes it on hover and focus. This needs `@vaneui/ui` 1.5.0 or later.

The Tooltip can also wrap the `Menu` or `PopupTrigger` itself. It then moves onto their trigger, so the result is the same. This needs `@vaneui/ui` 1.13.2 or later; before it, the tooltip landed on the menu's dropdown or was dropped, and never showed.

```tsx demo
<PopupTrigger content={<Text sm>Display settings</Text>}>
  <Tooltip content="Settings">
    <IconButton aria-label="Settings"><Settings /></IconButton>
  </Tooltip>
</PopupTrigger>
```

## Other props

Tooltip takes these besides the boolean [Popup](/docs/overlay-components/popup) props.

| Prop | Default | Description |
|------|---------|-------------|
| `content` |  | The hint. Required |
| `openDelay` | `300` | Milliseconds before the tooltip opens on pointer hover. Keyboard focus opens it at once |
| `closeDelay` | `100` | Milliseconds before it closes after the pointer leaves |

## Tooltip do and don't

**Do:** use the hint for what the label does not show, such as a shortcut, or for the action of an icon-only button, because a hint that repeats the screen adds only noise.

```tsx demo
<Row>
  <Tooltip content="Shortcut: Ctrl+S">
    <Button>Save</Button>
  </Tooltip>
  <Tooltip content="Share">
    <IconButton aria-label="Share"><Share2 /></IconButton>
  </Tooltip>
</Row>
```

**Don't:** repeat a visible label, because a sighted user already sees it and a screen reader reads the same word twice, once as the name and once as the description. An icon-only button is the exception, since it has no visible name.

```tsx
<Tooltip content="Save">
  <Button>Save</Button>
</Tooltip>
```

**Do:** put a rule the user needs, such as a password length, in help text under the field, because a tap never opens a tooltip. **Don't:** hide it behind an info icon with a Tooltip, where a phone user never finds it.

**Do:** put a Tooltip on a focusable trigger (`Button`, `IconButton`, `Link`), because keyboard focus is how a keyboard user opens it. **Don't:** put it on a plain `Badge`, `Icon` or `Text`, which no keyboard reaches.

## Tooltip keyboard and screen reader support

Tooltip renders a Popup with `role="tooltip"` at the end of `<body>`. Focus stays on the trigger, and a tooltip of text takes no focus. From `@vaneui/ui` 1.14.0 a link inside a tooltip comes right after the trigger in the Tab order (the FAQ below advises against putting one there).

| Key | Action |
|-----|--------|
| `Tab` to the trigger | Opens the tooltip at once, without the open delay |
| `Escape` | Hides the tooltip; focus stays on the trigger |
| `Tab` past the tooltip's content | Closes the tooltip (with no content to enter, `Tab` away from the trigger) |

With a pointer, the tooltip opens `openDelay` (300ms) after the pointer enters the trigger and closes `closeDelay` (100ms) after it leaves the trigger and the tooltip. A tap does not open it.

From `@vaneui/ui` 1.15.0, a Tooltip around a disabled or loading control opens on hover too, so it can say why the action is off. The control keeps the pointer and shows `not-allowed`, and a click does nothing. The same holds for a disabled `Checkbox`, `Radio` or `Switch`: the input keeps the pointer, shows `not-allowed` and opens the Tooltip on hover. `onClick` does not run on a disabled `Button`, but `onPointerDown` and `onPointerEnter` handlers on a disabled `<button>` do (checked in Chrome 148 and Chromium 158; other engines were not checked and may run them too), so do not hang an action on them.

```tsx demo
<Tooltip content="Add a payment method first">
  <Button filled disabled>Upgrade</Button>
</Tooltip>
```

While it is open, the trigger carries `aria-describedby` pointing at it, so a screen reader reads the hint after the trigger's name. It never gets `aria-haspopup` or `aria-expanded`, because those describe a disclosure, not a description, and there is no `aria-haspopup` value for tooltips.

What you add: an `aria-label` on an icon-only trigger, since the tooltip describes the control but does not name it, and short content that nobody needs to finish a task (see [Accessibility](/docs/foundations/accessibility)).

## Frequently asked questions

### Should I use Tooltip or a PopupTrigger with the tooltip role?

Use Tooltip. It is a PopupTrigger with the tooltip settings already made: `role="tooltip"`, so the trigger gets `aria-describedby` and no `aria-haspopup` or `aria-expanded`, opening on focus as well as hover, a 300ms open delay, and the ink label with its width cap. Keep a hover `PopupTrigger` for floating content that is not a description of its trigger.

### How do I use my own component as a Tooltip trigger?

Forward the ref to the component's DOM element and spread the rest of its props onto that element. Tooltip passes a `ref`, `aria-describedby` and its pointer, mouse and focus handlers (`onPointerEnter`, `onPointerLeave`, `onPointerDown`, `onMouseEnter`, `onMouseLeave`, `onFocus`, `onBlur`) to its child. A component that drops them never opens the hint, opens it on a tap, or stays closed over a disabled control. In React 19 a function component can take `ref` as a regular prop and pass it on.

### Can a Tooltip contain a link or a button?

Avoid it. A screen reader reads the hint's text as the description of the trigger, and it closes on `Escape` and when focus leaves. From `@vaneui/ui` 1.14.0 the hint's content comes right after its trigger in the Tab order, so `Tab` from the trigger reaches a link inside it; before 1.14.0 a keyboard user could never reach a control inside it. Put interactive content in a Popup that opens on click through `PopupTrigger`, which moves focus into it.
