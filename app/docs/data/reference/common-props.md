These props work on many components. Each one is a boolean, such as `<Row itemsStart>`. Props in the same table usually exclude each other, so pass one. Each component page links here from "Layout & utility props" under its props table.

Find the group you need:

- **[Size and spacing](#size-and-spacing):** [gap](#gap), [padding](#padding), [margin](#margin), [width](#width), [maximum width](#maximum-width), [height](#height), [aspect ratio](#aspect-ratio)
- **[Layout](#layout):** [display](#display), [position](#position), [alignment](#items), [flex](#flex), [overflow](#overflow), [dividers](#divided)
- **[Text](#text):** [whitespace](#whitespace), [numbers](#numbers), [text wrap](#text-wrap), [screen reader only](#screen-reader-only)
- **[Look](#look):** [shape](#shape), [border](#border), [shadow](#shadow), [ring](#ring)
- **[Screen sizes](#screen-sizes):** [hide](#hide), [show](#show), [full width](#responsive-width), [responsive sizing](#responsive)
- **[Interaction and state](#interaction-and-state):** [focus](#focus-visible), [cursor](#cursor), [scroll effects](#scroll-effects), [loading placeholder](#skeleton)

## Size, color and style props

The defaults of these props differ by component, so each component page lists its own.

| Kind | Props |
|------|-------|
| Size | `xs`, `sm`, `md`, `lg`, `xl` |
| Appearance (color) | `primary`, `accent`, `secondary`, `tertiary`, `success`, `danger`, `warning`, `info`, `inheritAppearance` |
| Variant | `filled`, `outline` (default), `ghost` |
| Shape | `pill`, `rounded`, `sharp`, `squircle` (default on most components) |
| Padding | `padding`, `paddingX`, `paddingY`, `paddingT`, `paddingB`, `paddingStart`, `paddingEnd`, `noPadding` |
| Font weight and text alignment | `fontThin` to `fontBlack`; `textStart`, `textCenter`, `textEnd` and others |

The default size is `md`. These components default to `sm`: `Button`, `IconButton`, `Input`, `Textarea`, `Select`, `Field`, `Label`, `NavLink`, `MenuItem`, `MenuLabel`, `Tooltip`, `Badge`, `Table`, `Breadcrumb` and `SegmentedControl`.

A `ghost` component has no background or border. Its text takes the appearance color, and a light background shows on hover.

Tailwind classes named on this page, such as `top-*`, need your own Tailwind build: see [Installation](/docs/getting-started/installation). [Tailwind to Props](/docs/reference/tailwind-to-props) finds the prop for a class.

## Size and spacing

### Gap

Spacing between flex or grid items.

| Prop | Description |
|------|-------------|
| `gap` | Spacing between children that follows the size prop |
| `noGap` | No spacing |
| `gapXs` | Fixed extra-small gap: 8px on layout components, 4px on the others |
| `gapSm` | Fixed small gap: 12px on layout components, 6px on the others |
| `gapMd` | Fixed medium gap: 16px on layout components, 8px on the others |
| `gapLg` | Fixed large gap: 24px on layout components, 10px on the others |
| `gapXl` | Fixed extra-large gap: 32px on layout components, 12px on the others |

A fixed gap stays the same at every size and screen width. `gap` grows with the size prop. The gap of a `Section` also gets smaller on tablets and phones. `<Row lg gapSm>` keeps the large text and padding of `lg` with a small gap.

### Padding

Room inside the edges that follows the size prop. Side props combine: `paddingT paddingStart` applies both. `noPadding` wins over all. A side prop replaces the default, so `<Card paddingT>` has padding at the top only.

| Prop | Description |
|------|-------------|
| `padding` | Padding on all sides |
| `paddingX` | Padding on left and right |
| `paddingY` | Padding on top and bottom |
| `paddingT` | Padding on top |
| `paddingB` | Padding on bottom |
| `paddingStart` | Padding on the side where text starts (flips under `dir="rtl"`) |
| `paddingEnd` | Padding on the side where text ends (flips under `dir="rtl"`) |
| `noPadding` | No padding |

Here `paddingStart` sets the replies in from the message above them, and `borderStart` draws the line beside them.

```tsx demo
<Card wFull maxWLg>
  <Col xs>
    <Text fontSemibold>Ana Diaz</Text>
    <Text>Can the new invoice page go live on Friday?</Text>
  </Col>
  <Col paddingStart borderStart>
    <Col xs>
      <Text fontSemibold>Sam Lee</Text>
      <Text>Yes. The last test passed this morning.</Text>
    </Col>
    <Col xs>
      <Text fontSemibold>Maya Okafor</Text>
      <Text>I will tell the support team.</Text>
    </Col>
  </Col>
</Card>
```

### Margin

Outer spacing that follows the size prop, on layout components and block typography. Side props combine: `marginT marginB` applies both. `noMargin` wins over all. Block typography starts with `noMargin`.

| Prop | Description |
|------|-------------|
| `margin` | Margin on all sides |
| `marginX` | Margin on left and right |
| `marginY` | Margin on top and bottom |
| `marginT` | Margin on top |
| `marginB` | Margin on bottom |
| `noMargin` | No margin |

### Width

| Prop | Description |
|------|-------------|
| `wFull` | 100% wide |
| `wFit` | As wide as the content |
| `wAuto` | Automatic width |
| `wScreen` | As wide as the screen (100vw), with no maximum width |

### Maximum width

| Prop | Description |
|------|-------------|
| `maxWXs` | At most 320px wide (20rem) |
| `maxWSm` | At most 384px wide (24rem) |
| `maxWMd` | At most 448px wide (28rem) |
| `maxWLg` | At most 512px wide (32rem) |
| `maxWXl` | At most 576px wide (36rem) |
| `maxWProse` | A readable line of long text, about 80 characters in most fonts |

`maxWXs` to `maxWXl` are the same on every size. `maxWProse` counts characters, so it is wider on larger text. Add `wFull` to fill the space up to that width, as this card does on a phone.

```tsx demo
<Card as="form" wFull maxWMd onSubmit={(event) => event.preventDefault()}>
  <Title>Sign in</Title>
  <Field label="Email" type="email" autoComplete="email" />
  <Field label="Password" type="password" autoComplete="current-password" />
  <Button type="submit" filled wFull>Sign in</Button>
</Card>
```

On `Card`, `Row`, `Col`, `Stack`, `Grid2` to `Grid6`, `Section`, `Text`, `Title`, `SectionTitle`, `PageTitle`, `Blockquote`, `List`, `Button`, `Input`, `Textarea`, `Select`, `RadioGroup`, `Field`, `Alert`, `Accordion`, `Img`, `Skeleton` and `Progress`. The size of a [Container](/docs/layout-components/container#sizes) or a [Modal](/docs/overlay-components/modal#sizes) sets how wide it can get.

### Min width

| Prop | Description |
|------|-------------|
| `minW0` | Let the box shrink below the width of its content |

A flex item does not shrink below its content. So a `Col` with a long name makes its `Row` wider. With `minW0` it shrinks, and a `truncate` Text inside it ends in an ellipsis. See [Row](/docs/layout-components/row#shrinking-a-flex-item-with-minw0).

On `Row`, `Col`, `Stack`, `Card`, `Grid2` to `Grid6`, `Section`, `Container` and `Code`.

### Height

| Prop | Description |
|------|-------------|
| `hFit` | As tall as the content |
| `hFull` | 100% tall |
| `hAuto` | Automatic height |
| `hScreen` | As tall as the screen (100vh), with no maximum height |
| `hDvh` | Exactly as tall as the visible screen, also on a phone |
| `minHDvh` | At least as tall as the visible screen |

On a phone, the browser's bars cover part of a `hScreen` box. `hDvh` and `minHDvh` fit the part you can see. `minHDvh` is on `Row`, `Col`, `Stack`, `Card`, the Grids, `Section` and `Container`.

### Aspect ratio

A fixed ratio of width to height, on `Img`, `Skeleton`, `Card`, `Row`, `Col` and `Stack`. Set the width, and the height follows.

| Prop | Description |
|------|-------------|
| `aspectSquare` | Square |
| `aspectVideo` | 16:9, as for video |
| `aspectAuto` | The element's own ratio |

## Layout

### Display

How the element sits in the page.

| Prop | Description |
|------|-------------|
| `inline` | Flows with the text |
| `block` | Takes the full width, on its own line |
| `inlineBlock` | Flows with the text and takes a size |
| `flex` | A flex container |
| `inlineFlex` | A flex container that flows with the text |
| `grid` | A grid container |
| `inlineGrid` | A grid container that flows with the text |
| `contents` | No box of its own: the children sit as if the element were not there |
| `table` | Behaves like a table |
| `tableCell` | Behaves like a table cell |
| `hidden` | Not shown |

### Position

| Prop | Description |
|------|-------------|
| `relative` | Relative positioning |
| `absolute` | Absolute positioning |
| `fixed` | Fixed positioning |
| `sticky` | Sticks to the top edge when the page scrolls |
| `static` | Static positioning |

`sticky` needs no `top-*` class. To stick below a fixed header, set the `--sticky-top` CSS variable on the element or a parent, such as `--sticky-top: 4rem`. A `top-*` class still wins, and an element with a `bottom-*` class gets no top.

### Flex direction

| Prop | Description |
|------|-------------|
| `row` | Children side by side |
| `column` | Children on top of each other |
| `rowReverse` | Side by side, in reverse order |
| `columnReverse` | On top of each other, in reverse order |

### Wrap

| Prop | Description |
|------|-------------|
| `flexWrap` | Items move to a new line when the container is too narrow |
| `flexNowrap` | Items stay on one line and may overflow |
| `flexWrapReverse` | Items wrap, with new lines going upward |

### Items

How children line up across the direction of the container (`align-items`).

| Prop | Description |
|------|-------------|
| `itemsStart` | At the start (top or left) |
| `itemsEnd` | At the end (bottom or right) |
| `itemsCenter` | In the middle |
| `itemsBaseline` | On their text baseline |
| `itemsStretch` | Stretched to fill the container |

### Justify

How children spread along the direction of the container (`justify-content`).

| Prop | Description |
|------|-------------|
| `justifyStart` | Packed at the start |
| `justifyEnd` | Packed at the end |
| `justifyCenter` | Packed in the middle |
| `justifyBetween` | Space between them |
| `justifyAround` | Space around each one |
| `justifyEvenly` | Equal space around each one |
| `justifyStretch` | In a grid, stretches the auto-sized columns. Elsewhere the same as `justifyStart` |

### Align self

Line up one child differently from its siblings (`align-self`). These props are on `Popup`, `Tooltip`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio` and `Switch`.

| Prop | Description |
|------|-------------|
| `alignSelfAuto` | Follow the parent |
| `alignSelfStart` | At the start |
| `alignSelfEnd` | At the end |
| `alignSelfCenter` | In the middle |
| `alignSelfStretch` | Stretched |
| `alignSelfBaseline` | On the baseline |

### Justify self

Line up one grid item inside its cell (`justify-self`). These props are on `Popup` and `Tooltip`.

| Prop | Description |
|------|-------------|
| `justifySelfAuto` | Follow the parent |
| `justifySelfStart` | At the start |
| `justifySelfEnd` | At the end |
| `justifySelfCenter` | In the middle |
| `justifySelfStretch` | Stretched |

### Flex

How an item shares the free space.

| Prop | Description |
|------|-------------|
| `flex1` | Takes the remaining space |
| `flexAuto` | Grows, starting from the size of its content |
| `flexNone` | Keeps its size: no growing or shrinking |

### Shrink

You can combine this with `flex1` or `flexAuto`.

| Prop | Description |
|------|-------------|
| `noShrink` | The item keeps its full width when the row runs out of room, as for a fixed sidebar |

### Overflow

What happens to content that does not fit.

| Prop | Description |
|------|-------------|
| `overflowAuto` | Scrollbars when needed |
| `overflowHidden` | Cut off, with no scrollbars |
| `overflowClip` | Cut off, and cannot be scrolled by script either |
| `overflowVisible` | Shown outside the box |
| `overflowScroll` | Scrollbars always |
| `overflowXAuto` | Sideways scrollbar when needed |
| `overflowYAuto` | Vertical scrollbar when needed |
| `overflowXHidden` | Cut off sideways |
| `overflowYHidden` | Cut off vertically |
| `overflowXClip` | Clipped sideways |
| `overflowYClip` | Clipped vertically |
| `overflowXVisible` | Shown outside the box sideways |
| `overflowYVisible` | Shown outside the box vertically |
| `overflowXScroll` | Sideways scrollbar always |
| `overflowYScroll` | Vertical scrollbar always |

### Divided

| Prop | Description |
|------|-------------|
| `divided` | A thin line between the children, in place of the gap |

On `Row`, `Col`, `Stack` and `Grid2` to `Grid6`. A Grid also draws lines around its cells. The children bring their own padding. A `Row` with `mobileStack`, `tabletStack` or `laptopStack` turns its lines horizontal when it stacks. The line goes on every child after the first in the code. See [Row](/docs/layout-components/row#lines-between-children-with-divided), [Col](/docs/layout-components/col#lines-between-children-with-divided) and [Grid](/docs/layout-components/grid#divided-grid-with-1px-lines).

### Cell alignment

| Prop | Description |
|------|-------------|
| `alignTop` | Cells sit at the top of their row (default) |
| `alignMiddle` | Cells sit in the middle of their row |
| `alignBottom` | Cells sit at the bottom of their row |
| `alignBaseline` | Cells line up on their text baseline |

On `Table`, `Thead`, `Tbody`, `Tfoot`, `Tr`, `Th` and `Td`. Set it once on the `Table` and every cell follows. A part or cell with its own value wins, and a table inside a cell starts at the top again. See [Table](/docs/layout-components/table#vertical-alignment-of-cells).

### Orientation

`Divider` only: draws the line across or down.

| Prop | Description |
|------|-------------|
| `horizontal` | A horizontal line (default) |
| `vertical` | A vertical line |

## Text

### Whitespace

How text wraps and how spaces are kept.

| Prop | Description |
|------|-------------|
| `whitespaceNowrap` | Text stays on one line |
| `whitespaceNormal` | Normal wrapping |
| `whitespacePre` | Keeps spaces and line breaks |
| `whitespacePreWrap` | Keeps spaces and wraps |
| `whitespacePreLine` | Keeps line breaks, joins spaces and wraps |
| `whitespaceBreakSpaces` | Keeps spaces, also at line ends, and wraps |

On typography, on controls such as `Button`, `Badge`, `Code` and `Textarea`, and on `Row`, `Col`, `Stack`, `Grid2` to `Grid6`, `Container`, `Card` and `Section`. The setting is inherited, so `<Row whitespaceNowrap>` keeps every line of text in the row from wrapping.

### Numbers

| Prop | Description |
|------|-------------|
| `tabularNums` | Every digit has the same width, so amounts line up and a counter does not jump |
| `proportionalNums` | Undo `tabularNums` set by a parent |

On `Text`, `Title`, `SectionTitle`, `PageTitle`, `Link`, `List`, `ListItem`, `Blockquote`, `Badge`, `Table`, `Th`, `Td`, `Row`, `Col`, `Stack`, `Card`, `Grid2` to `Grid6`, `Section` and `Container`. The setting is inherited, so `<Table tabularNums>` reaches the text inside.

### Text wrap

| Prop | Description |
|------|-------------|
| `textBalance` | Makes the lines of a heading about equally long |
| `textPretty` | Avoids a single word on the last line of a paragraph |

On `Text`, `Title`, `SectionTitle`, `PageTitle`, `Link`, `Blockquote` and `ListItem`.

### Screen reader only

| Prop | Description |
|------|-------------|
| `srOnly` | Hidden on screen, still read by screen readers |

`Text`, `Title`, `SectionTitle`, `PageTitle`, `Link`, `ListItem`, `Blockquote`, `Label`, `Checkbox`, `Radio` and `Switch` take `srOnly`. It wins over the component's own width, padding and margin. On a `Checkbox`, `Radio` or `Switch` it hides the whole control, which can still be reached with Tab.

## Look

### Shape

Corner style, one per component. `squircle` is the default on most components.

| Prop | Description |
|------|-------------|
| `rounded` | Round corners that follow the size prop |
| `pill` | Fully round ends |
| `sharp` | Square corners |
| `squircle` | A smoother, softer corner (default) |

`--squircle-scale` sets how soft a squircle is. A browser that cannot draw squircles shows them like `rounded`; see [Browser support](/docs/reference/browser-support). If you pass both `rounded` and `squircle`, `rounded` wins.

### Border

Side props combine: `borderT borderL` applies both. `noBorder` wins over all.

| Prop | Description |
|------|-------------|
| `border` | Border on all sides |
| `borderT` | Top border |
| `borderB` | Bottom border |
| `borderL` | Left border |
| `borderR` | Right border |
| `borderX` | Left and right borders |
| `borderY` | Top and bottom borders |
| `borderStart` | Border on the side where text starts (flips under `dir="rtl"`) |
| `borderEnd` | Border on the side where text ends (flips under `dir="rtl"`) |
| `noBorder` | No borders |

`strongBorder` draws strong borders: blue by default and on `secondary` or `tertiary`, and a stronger shade of the color on the other appearances. It works on `Row`, `Col`, `Stack`, `Grid2` to `Grid6`, `Container`, `Card`, `Section` and `Accordion`, also on a `filled` Card. See the [strong border example](/docs/layout-components/card#strong-border-for-a-selected-card) on a row of plans.

### Shadow

| Prop | Description |
|------|-------------|
| `shadow` | A shadow that follows the component's size |
| `shadowXs` | Extra-small shadow |
| `shadowSm` | Small shadow |
| `shadowMd` | Medium shadow |
| `shadowLg` | Large shadow |
| `shadowXl` | Extra-large shadow |
| `noShadow` | No shadow |

Pass one of these. `shadowXs` to `shadowXl` stay the same whatever the component's size. Layout components such as `Card` cast deeper shadows than controls such as `Button`. A `Modal` and a `Popup` keep one `shadow` at every size.

### Ring

A thin line drawn inside the edge. It is decoration, not the keyboard focus ring (see [Focus visible](#focus-visible)).

| Prop | Description |
|------|-------------|
| `insetRing` | Show the inner ring |
| `noInsetRing` | No inner ring |

### Transparent

| Prop | Description |
|------|-------------|
| `transparent` | No background color |

### Object fit

How an image or video fills its box.

| Prop | Description |
|------|-------------|
| `objectCover` | Fills the box; parts may be cut off |
| `objectContain` | Fits inside the box; may leave empty bands |
| `objectFill` | Stretched to fill the box |
| `objectNone` | Its natural size |
| `objectScaleDown` | Like contain, but never enlarged |

### Blur

On `Overlay`: blur what is behind it.

| Prop | Description |
|------|-------------|
| `backdropBlur` | Blur the page behind |
| `noBackdropBlur` | No blur |

## Screen sizes

A prop for a screen size applies **below** that width. A screen exactly that wide counts as the larger one.

### Hide

| Prop | Description |
|------|-------------|
| `mobileHide` | Hide below 768px (48rem) |
| `tabletHide` | Hide below 1024px (64rem) |
| `laptopHide` | Hide below 1280px (80rem) |

With several `*Hide` props, the widest wins, so `mobileHide tabletHide` hides below 1024px.

### Show

The reverse of hide: the element shows only below the width.

| Prop | Description |
|------|-------------|
| `mobileShow` | Show only below 768px (48rem) |
| `tabletShow` | Show only below 1024px (64rem) |
| `laptopShow` | Show only below 1280px (80rem) |

Show and hide combine: `mobileHide tabletShow` shows an element only from 768 to 1024px. A menu button for small screens is `<IconButton tabletShow aria-label="Menu">`.

### Responsive width

Full width below the breakpoint, and the usual width above it.

| Prop | Description |
|------|-------------|
| `mobileWFull` | Full width below 768px (48rem) |
| `tabletWFull` | Full width below 1024px (64rem) |
| `laptopWFull` | Full width below 1280px (80rem) |

`<Button mobileWFull>` fills the column that `mobileStack` makes on a phone.

### Responsive

| Prop | Description |
|------|-------------|
| `responsiveSizing` | Padding, title sizes and the gap of a `Section` change with the screen width |

## Interaction and state

### Focus visible

The outline that keyboard users see.

| Prop | Description |
|------|-------------|
| `focusVisible` | Show the outline on keyboard focus |
| `noFocusVisible` | Leave the browser's own focus ring instead |

It is on by default for `Button`, `IconButton`, `Link`, `NavLink`, `MenuItem`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio` and `Switch`. It is also on when `Badge`, `Card`, `Chip`, `Code`, `Row`, `Col` or `Stack` renders a link with `href`.

### Cursor

| Prop | Description |
|------|-------------|
| `cursorPointer` | Pointing hand: this is clickable |
| `cursorDefault` | Standard arrow |
| `cursorNotAllowed` | Not allowed: this is disabled |
| `cursorNone` | Hidden cursor |
| `cursorText` | Text can be selected |
| `cursorMove` | Can be dragged |
| `cursorWait` | Busy |

### Pointer events

| Prop | Description |
|------|-------------|
| `pointerEventsNone` | Clicks pass through the element |
| `pointerEventsAuto` | The element takes clicks (default) |

On `Overlay`, `Popup`, `Row`, `Col`, `Stack`, `Grid2` to `Grid6`, `Container`, `Card` and `Section`. The setting is inherited. A layer with `pointerEventsNone` lets clicks reach the page behind it, and a child with `pointerEventsAuto`, such as a floating toolbar, takes clicks again.

### Transition

| Prop | Description |
|------|-------------|
| `transition` | Smooth changes between states |
| `noTransition` | Instant changes |

### Scroll effects

| Prop | Description |
|------|-------------|
| `scrollShadow` | A shadow fades in as the page starts to scroll (`Section`, `Container`, `Row`, `Col`, `Stack`, `Card`) |
| `scrollFade` | The edges of a scroll box fade where more content is hidden (`Col`, `Stack`, `Row`, `Card`, `ModalBody`, `Popup`) |

`scrollFade` needs a box with a height and overflow. A browser without scroll effects shows the component without them. See [Row](/docs/layout-components/row#shadow-when-the-page-scrolls) and [Col](/docs/layout-components/col#fading-the-edges-of-a-scrolling-column).

### Glide

| Prop | Description |
|------|-------------|
| `glide` | On `Row` and `Col`: one highlight slides between the `NavLink`s that are direct children and rests on the current one |

Where the browser cannot slide it, each link shows its own tint. See [Row](/docs/layout-components/row#sliding-pill-with-glide).

### Multiple

| Prop | Description |
|------|-------------|
| `multiple` | On `Accordion`: items open and close on their own instead of one at a time |

See [Accordion](/docs/layout-components/accordion#several-items-open-with-multiple).

### Skeleton

| Prop | Description |
|------|-------------|
| `skeleton` | Show the component as a loading placeholder in its own layout |

Every component takes `skeleton`, and on a container it reaches everything inside. Text turns into bars as long as each line, or one short bar while it is empty. Buttons, badges, fields, avatars, images and icons turn into solid shapes of their own size. A container keeps its background and border. The element gets `aria-busy="true"` and `inert`. See [Skeleton](/docs/basic-components/skeleton).

### Constrain width

| Prop | Description |
|------|-------------|
| `constrainWidth` | `Popup`, `Tooltip` and `Menu` only: a minimum width that follows the size (`--popup-min-w`) |

### Clamp height

| Prop | Description |
|------|-------------|
| `clampHeight` | `Popup`, `Tooltip` and `Menu` only: a maximum height that follows the size (`--max-height`) |

## Old prop names and their new names

The table of renamed props is on [Versions and Upgrades](/docs/reference/versions-and-upgrades#old-prop-names-and-their-new-names).
