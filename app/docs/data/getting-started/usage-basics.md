Read this page once VaneUI is [installed](/docs/getting-started/installation). It shows the patterns most screens need: sizes and colors, layout, screen widths, text, images, icons, dialogs and custom classes.

## Component props

VaneUI components use boolean props for styling. Most components support size, appearance, and layout props. [Core Concepts](/docs/getting-started/core-concepts) has the rules for which prop wins.

The examples on this page show the JSX only. Every component in them is a named export of `@vaneui/ui`, for example `import { Button } from '@vaneui/ui'`.

### Size props

Components support five sizes, and a size prop scales padding, gap and radius together (see [Spacing and layout](/docs/foundations/spacing-and-layout)):

```tsx demo
<Stack>
  <Button xs>Extra Small</Button>
  <Button sm>Small (Button default)</Button>
  <Button md>Medium</Button>
  <Button lg>Large</Button>
  <Button xl>Extra Large</Button>
</Stack>
```

> Most components default to `md`. The controls and the dense components default to `sm`: Button, IconButton, Input, Textarea, Select, Field, Label, NavLink, MenuItem, MenuLabel, Tooltip, Badge, Table, Breadcrumb, and SegmentedControl.

### Appearance props

Control visual appearance with semantic props. What each appearance is for is on the [Color](/docs/foundations/color) page:

```tsx demo
<Row flexWrap>
  <Button primary>Primary</Button>
  <Button accent>Accent</Button>
  <Button secondary>Secondary</Button>
  <Button tertiary>Tertiary</Button>
  <Button success>Success</Button>
  <Button danger>Danger</Button>
  <Button warning>Warning</Button>
  <Button info>Info</Button>
</Row>
```

### Filled and outline variants

Most components support `filled`, `outline`, and `ghost` variants. `outline` is the default for most components. `ghost` renders a transparent background with no border and appearance-colored text, plus a tinted hover background:

```tsx demo
<Stack lg>
  {/* Buttons */}
  <Row flexWrap>
    <Button filled>Filled Button</Button>
    <Button>Outline Button (default)</Button>
    <Button ghost>Ghost Button</Button>
  </Row>

  {/* Cards */}
  <Row flexWrap>
    <Card filled success lg>Filled Card</Card>
    <Card danger lg>Outline Card (default)</Card>
  </Row>

  {/* Layout Components */}
  <Container filled secondary>
    <Stack lg>Filled Container</Stack>
  </Container>
  <Container warning>
    <Stack lg>Outline Container (default)</Stack>
  </Container>
</Stack>
```

### Shape props

Control border radius:

```tsx demo
<Row flexWrap>
  <Button sharp>Sharp (no radius)</Button>
  <Button>Squircle (default)</Button>
  <Button rounded>Rounded</Button>
  <Button pill>Pill (fully rounded)</Button>
</Row>
```

## Layout components

### Stack

Arrange children vertically with consistent spacing:

```tsx demo
<Stack lg>
  <Text>Item 1</Text>
  <Text>Item 2</Text>
  <Text>Item 3</Text>
</Stack>
```

### Row and Col

Put `Col` inside `Row` to lay out columns:

```tsx demo
<Row itemsStart>
  <Col>
    <Title>Plan</Title>
    <Card>Team</Card>
  </Col>
  <Col>
    <Title>Seats</Title>
    <Card>12 people</Card>
  </Col>
</Row>
```

### Responsive breakpoints

Use breakpoint props to change layout on different screen sizes:

```tsx demo
<Row tabletStack itemsStretch>
  {/* Row on desktop, column on tablet and below; itemsStretch keeps the stacked cards full width */}
  <Card>Left</Card>
  <Card>Right</Card>
</Row>
```

Available breakpoint props:
- `mobileStack`: a column on phones (below 768px)
- `tabletStack`: a column on tablets and phones (below 1024px)
- `laptopStack`: a column on laptops and smaller screens (below 1280px)

## Typography

Three heading components and `Text` cover the hierarchy of a page:

```tsx demo
<Stack>
  <PageTitle>Page Title (h1)</PageTitle>
  <SectionTitle>Section Title (h2)</SectionTitle>
  <Title>Title (h3)</Title>
  <Text>Body text (p)</Text>
</Stack>
```

### Automatic responsive typography

Typography components (`PageTitle`, `SectionTitle`, `Title`) and layout components (`Section`) scale down on smaller screens with no props:

```tsx demo
<Section>
  {/* Font size automatically reduces on smaller screens */}
  <PageTitle>Welcome to My App</PageTitle>
  <SectionTitle>Section Heading</SectionTitle>
  <Title>Content Title</Title>
</Section>
```

The three titles get smaller on phones, and `PageTitle` on tablets too. `Section` padding and gap shrink the same way. [Typography](/docs/foundations/typography#the-type-scale-on-real-titles-and-text) lists every size.

### Typography color inheritance

List items take the color of their parent `List`:

```tsx demo
<Stack lg>
  <List success>
    <ListItem>Inherits success color</ListItem>
    <ListItem>Also inherits success color</ListItem>
  </List>

  <List danger>
    <ListItem>Inherits danger color</ListItem>
    <ListItem>Also inherits danger color</ListItem>
  </List>
</Stack>
```

## Images

Display images with VaneUI styling using the [Img](/docs/layout-components/img) component:

```tsx hide
<Row>
  <Img src="/photo.jpg" alt="Photo" rounded border shadow />
  <Img src="/avatar.jpg" alt="Avatar" pill />
  <Img src="/banner.jpg" alt="Banner" sharp />
</Row>
```

`Img` supports shape props (`squircle` (default), `rounded`, `pill`, `sharp`), `border`, `shadow`, size props, and object-fit props (`objectCover`, `objectContain`, `objectFill`).

## Icons

Wrap any SVG with the [Icon](/docs/basic-components/icon) component to inherit the parent's font color and scale with the size system. The icons in these examples (`Star`, `CircleExclamationPoint`, `Heart`, `Check`) are SVG components from the `lucide-react` package. Where VaneUI has a component of the same name, use the icon by its suffixed name: `MenuIcon` next to `Menu`, `LinkIcon` next to `Link`. For icon sizes inside controls, one stroke style and accessible names, see [Icons](/docs/foundations/icons).

```tsx demo
<Row>
  <Icon sm><Star /></Icon>
  <Icon><Star /></Icon>
  <Icon lg success><Star /></Icon>
  <Text danger><Icon><CircleExclamationPoint /></Icon> Inline with text</Text>
</Row>
```

### Icon container mode

By default `Icon` is only the drawing, in the color of the text around it. Add `padding`, `border`, `insetRing`, `shadow`, or `filled` with a color prop, and it switches to *container mode*. The icon then has a sized box that shape props (`squircle`, `rounded`, `pill`, `sharp`) can act on:

```tsx demo
<Row>
  <Icon padding pill primary filled><Heart /></Icon>
  <Icon padding pill success border><Check /></Icon>
  <Icon padding danger filled insetRing><CircleExclamationPoint /></Icon>
</Row>
```

Padding and radius scale with the size prop, so the same composition works across `xs` through `xl`.

## Overlays and modals

Use `Modal` for dialogs that require user attention. While it is open, keyboard focus stays inside it and the page behind does not scroll. It also tells screen readers that it is a dialog. Lay it out with its parts: `ModalHeader`, `ModalBody`, `ModalFooter`, and `ModalCloseButton`.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <>
    <Button onClick={() => setOpen(true)}>Open Modal</Button>
    <Modal open={open} onClose={() => setOpen(false)}>
      <ModalHeader>
        <Text fontBold>Dialog Title</Text>
        <ModalCloseButton />
      </ModalHeader>
      <ModalBody>
        <Text>Dialog content goes here.</Text>
      </ModalBody>
      <ModalFooter>
        <Button filled onClick={() => setOpen(false)}>Close</Button>
      </ModalFooter>
    </Modal>
  </>
);
```

### PopupTrigger

Use `PopupTrigger` as a convenience wrapper that manages open/close state for `Popup` automatically. Pass the popup content via the `content` prop and the trigger element as children:

```tsx demo
<PopupTrigger content={<Text>Only people you invite can open this project.</Text>}>
  <Button>Who can see this?</Button>
</PopupTrigger>
```

`PopupTrigger` selects its trigger mode with three boolean props: `triggerOnClick` (the default when none is set), `triggerOnHover`, and `triggerOnFocus`.

Choose the side with one prop, such as `placeTop` or `placeBottomStart`, and pass it through `popupProps`. [Popup](/docs/overlay-components/popup) lists all twelve.

```tsx demo
<PopupTrigger
  content={<Text sm>Anchored below, aligned to the start edge</Text>}
  popupProps={{ placeBottomStart: true }}
>
  <Button>Open below start</Button>
</PopupTrigger>
```

For every option, see [Modal](/docs/overlay-components/modal), [Popup](/docs/overlay-components/popup) and [Overlay](/docs/overlay-components/overlay), the dimmed layer behind a dialog.

## Responsive visibility

Hide components below a breakpoint, or show them only below one:

```tsx demo
<Stack>
  <Text>Always visible</Text>
  <Text mobileHide>Hidden on mobile (below 768px)</Text>
  <Text tabletHide>Hidden on tablet (below 1024px)</Text>
  <Text laptopHide>Hidden on a laptop and smaller (below 1280px)</Text>
  <Text mobileShow>Shown only on mobile (below 768px)</Text>
  <Text tabletShow>Shown only below tablet width (1024px)</Text>
</Stack>
```

Make a component full width below a breakpoint while it keeps its own width above it:

```tsx demo
<Row mobileStack>
  <Button mobileWFull>Full width on mobile</Button>
  <Button mobileWFull>Fit width from 768px</Button>
</Row>
```

## Custom HTML tags

Use the `as` prop to choose the HTML element a component renders, so the page has the right structure:

```tsx hide
<Card as="article">
  <Row as="header">
    <Title>Release notes</Title>
  </Row>
  <Text>What changed this week.</Text>
</Card>
```

A link needs no `as`: `href` alone makes a `Button` or `Card` render a link.

## Combining with custom classes

Add custom Tailwind classes via `className`:

```tsx demo
<Card className="shadow-2xl">
  <Button wFull className="hover:scale-105">
    Full width with hover effect
  </Button>
</Card>
```

Your class wins over the theme's class for the same CSS property. This needs your own Tailwind build (option 1 in [Installation](/docs/getting-started/installation#css-setup)). With the prebuilt stylesheet, use the `style` prop.

## Prefer props over Tailwind classes

Most common styling needs [have a boolean prop](/docs/reference/tailwind-to-props). Use the prop instead of a Tailwind class, so the style follows the theme and the size.

### Common props vs Tailwind classes

| Instead of Tailwind | Use VaneUI prop |
|---------------------|-----------------|
| `className="uppercase"` | `uppercase` |
| `className="font-bold"` | `fontBold` |
| `className="font-semibold"` | `fontSemibold` |
| `className="font-mono"` | `fontMono` |
| `className="italic"` | `italic` |
| `className="text-center"` | `textCenter` |
| `className="sticky"` | `sticky` |
| `className="items-center"` | `itemsCenter` |
| `className="justify-between"` | `justifyBetween` |
| `className="border-b"` | `borderB` |
| `className="rounded-full"` | `pill` |
| `className="shadow"` | `shadow` |

```tsx
// Good: Using VaneUI props
<Text uppercase fontSemibold>IMPORTANT</Text>
<Card borderB>Card with bottom border</Card>
<Row itemsCenter justifyBetween>Spaced content</Row>

// Avoid: Tailwind classes that duplicate props
<Text className="uppercase font-semibold">IMPORTANT</Text>
<Card className="border-b">Card with bottom border</Card>
<Row className="items-center justify-between">Spaced content</Row>
```

### Gap is controlled by size props

Don't use Tailwind gap classes. The gap follows the size of the component. To change the gap alone, use `gapXs` to `gapXl`, or `noGap`.

```tsx
// Good: Size prop controls gap
<Row lg>Large gap between items</Row>
<Stack sm>Small gap between items</Stack>
<Col>Default gap (md)</Col>

// Avoid: Tailwind gap classes
<Row className="gap-10">Don't override gap this way</Row>
```

### Background colors via appearance props

Background colors are controlled by appearance + variant props. Only use `bg-*` classes for edge cases not covered by the theme (like gradients).

```tsx
// Good: Appearance controls color
<Card primary filled>Primary background</Card>
<Button success filled>Success button</Button>

// Avoid: Tailwind bg classes when appearance works
<Card className="bg-blue-500">Don't fight the theme</Card>

// OK: Tailwind for custom colors not in theme
<div className="bg-gradient-to-r from-purple-500 to-pink-500">
  Custom gradient
</div>
```

### Typography styling is built-in

Typography components have built-in letter spacing, line height, and other typographic properties. Avoid overriding these with Tailwind classes.

```tsx
// Good: built-in styling, changed with props
<Text uppercase trackingWide>Status</Text>
<Title>Properly styled heading</Title>

// Avoid: Tailwind classes for typography
<Text className="uppercase tracking-wide">Status</Text>
<Title className="leading-tight">Overridden heading</Title>
```
