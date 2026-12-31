---
componentKey: tooltip
importPath: 'import { Tooltip } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/tooltip/Tooltip.tsx
since: 1.1.0
---

Tooltip is for hints of a few words, such as a keyboard shortcut or the full text of an abbreviation. Opening it does not move focus. For content the user clicks into, such as a form or a list of links, open a [Popup](/docs/overlay-components/popup) on click instead; for a list of actions, use a [Menu](/docs/overlay-components/menu).

## Basic usage

Wrap a control in `Tooltip` and pass the hint as `content`. The hint shows on hover and on keyboard focus. It is a dark label in light mode and a light one in dark mode.

```tsx demo
<Tooltip content="Saves without leaving the page">
  <Button>Save</Button>
</Tooltip>
```

Put it on a `Button`, `IconButton` or `Link`. A component of your own has to pass on its ref (see [the question below](#how-do-i-use-my-own-component-as-a-tooltip-trigger)).

Size, color, shape and placement props go on the Tooltip itself: `<Tooltip lg placeBottom>`.

An open tooltip sits above everything on the page, so you need no `z-index`. See [Top layer and stacking](/docs/overlay-components/modal#top-layer-and-stacking).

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

Tooltip is `sm` by default. A larger size has larger text and padding. The text is never larger than on a Button of the same size, and the tooltip does not shrink on phones.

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

Appearance, variant and shape props restyle the label. `secondary` makes it gray.

```tsx demo
<Row flexWrap>
  <Tooltip content="Ink, the default">
    <Button>default</Button>
  </Tooltip>
  <Tooltip secondary content="Gray">
    <Button>secondary</Button>
  </Tooltip>
  <Tooltip danger content="Shortcut: Shift+Delete">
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

When several tooltips share settings, you can pass them as one `popupProps` object. It is combined with the direct props. Pass one value per category (one size, one appearance, and so on) across the two.

## Placement

Tooltip opens above its trigger, or on the other side when there is no room. All twelve `place*` props from Popup work on it, and `arrow` adds a pointer. `offset` sets the gap to the trigger (`4` pixels by default), measured from the arrow tip when there is one.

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

A long hint wraps onto more lines instead of running across the page. Larger sizes allow a wider tooltip.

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

An icon button shows no name, so put the name in a Tooltip and the same words in `aria-label`.

```tsx demo
<Row>
  <Text sm>API key</Text>
  <Tooltip content="Rotate key">
    <IconButton secondary aria-label="Rotate key"><RefreshCw /></IconButton>
  </Tooltip>
</Row>
```

## Tooltip on a Menu or PopupTrigger trigger

A Tooltip can be the trigger of a [Menu](/docs/overlay-components/menu) or a `PopupTrigger`. A click opens the menu or popup beside the button, and the tooltip still describes it on hover and focus. Wrapping the Tooltip around the whole `Menu` or `PopupTrigger` gives the same result.

```tsx demo
<PopupTrigger content={<Text sm>Display settings</Text>}>
  <Tooltip content="Settings">
    <IconButton aria-label="Settings"><Settings /></IconButton>
  </Tooltip>
</PopupTrigger>
```

## Other props

Tooltip takes these besides the on/off [Popup](/docs/overlay-components/popup) props.

| Prop | Default | Description |
|------|---------|-------------|
| `content` |   | The hint. Required |
| `open` |   | Whether the tooltip is open |
| `defaultOpen` | `false` | Open at first, when you do not pass `open` |
| `onOpenChange` |   | Called with the new open state |
| `openDelay` | `300` | Milliseconds before it opens on hover. Keyboard focus opens it at once |
| `closeDelay` | `100` | Milliseconds before it closes after the pointer leaves |
| `popupProps` |   | Props for the `Popup` inside |
| `popupId` | generated | Id of the tooltip |
| `disabled` | `false` | Keep the tooltip from opening |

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

## Tooltip on a disabled button

A Tooltip opens on hover over a disabled or loading control, so it can say why the action is off. A click does nothing. The same holds for a disabled `Checkbox`, `Radio` or `Switch`.

```tsx demo
<Tooltip content="Add a payment method first">
  <Button filled disabled>Upgrade</Button>
</Tooltip>
```

A phone and a keyboard cannot open this tooltip. If the user must know the reason, write it next to the button as well.

Do not put an action in `onPointerDown` or `onPointerEnter` on a disabled button: some browsers still run these handlers.

## Tooltip keyboard and screen reader support

The hint has `role="tooltip"`. Focus stays on the trigger.

| Key | Action |
|-----|--------|
| `Tab` to the trigger | Opens the tooltip at once, without the open delay |
| `Escape` | Hides the tooltip; focus stays on the trigger |
| `Tab` away | Closes the tooltip |

With a pointer, the tooltip opens after `openDelay` and closes `closeDelay` after the pointer leaves the trigger and the tooltip. A tap does not open it.

While it is open, the trigger carries `aria-describedby` pointing at it, so a screen reader reads the hint after the trigger's name. It never gets `aria-haspopup` or `aria-expanded`, because a tooltip is a description, not something the control opens.

What you add: an `aria-label` on an icon-only trigger, since the tooltip describes the control but does not name it, and short content that nobody needs to finish a task. The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### Should I use Tooltip or a PopupTrigger with the tooltip role?

Use Tooltip. It is a `PopupTrigger` already set up as a hint: it opens on focus as well as hover, waits a moment before opening, describes its trigger to screen readers and looks like a small label. Keep a hover `PopupTrigger` for floating content that is not a description of its trigger.

### How do I use my own component as a Tooltip trigger?

Forward the ref to the component's DOM element and spread the rest of its props onto that element. Tooltip passes a `ref`, `aria-describedby` and its pointer, mouse and focus handlers (`onPointerEnter`, `onPointerLeave`, `onPointerDown`, `onMouseEnter`, `onMouseLeave`, `onFocus`, `onBlur`) to its child. A component that drops them never opens the hint, opens it on a tap, or stays closed over a disabled control. In React 19 a function component can take `ref` as a regular prop and pass it on.

### Can a Tooltip contain a link or a button?

Avoid it. A screen reader reads the hint's text as the description of the trigger, and the hint closes on `Escape` and when focus leaves. Put interactive content in a Popup that opens on click through `PopupTrigger`, which moves focus into it.
