Shape is the border radius of a component's corners, set by one of four props: `squircle`, `rounded`, `pill` and `sharp`. Each component has a default that matches its job, and the radius grows with the size prop. The main rule: pick one shape family for a product and let the defaults carry it, because mixed corners are noticed before any single corner is.

## The four shapes

| Prop | Corner | Notes |
|------|--------|-------|
| `squircle` | Smooth superellipse | The default of every component that is not a pill or sharp |
| `rounded` | Circular arc | The plain radius for the size |
| `pill` | Fully round ends | Semicircular ends at any height |
| `sharp` | Square | No radius |

`squircle` draws `corner-shape: squircle` at `--squircle-scale` (2.4) times the `rounded` radius, a softer curve that hugs the box. Browsers without `corner-shape` (Firefox, and Safari before 27.3) draw it exactly like `rounded`, so a design must hold up with either.

```tsx
<Row flexWrap>
  <Button>Squircle</Button>
  <Button rounded>Rounded</Button>
  <Button pill>Pill</Button>
  <Button sharp>Sharp</Button>
</Row>
```

## Defaults by component

**Page structure is sharp, status and people are pills, everything else is squircle.**

| Default shape | Components |
|---------------|------------|
| `pill` | `Badge`, `Avatar`, `Progress`, `Radio`, `Switch` and its thumb |
| `sharp` | `Row`, `Col`, `Stack`, `Section`, `Container`, `Grid2` to `Grid6`, `Field`, `Mark` |
| `squircle` | `Button`, `IconButton`, `Input`, `Textarea`, `Select`, `Card`, `Modal`, `Popup`, `Alert`, `Chip`, `Kbd`, `Checkbox`, `NavLink`, `SegmentedControl`, `Accordion`, `Skeleton` |

Layout boxes are sharp because they hold content and draw nothing by default. Once one paints a surface, such as `<Section primary filled>`, give it a shape if the edge shows. `Chip` is a squircle by default, and `<Chip pill>` suits a tag list that sits beside badges.

## Border radius scales with size

A surface's radius is a per-size `--br-unit` times `--br-base` (the spacing unit, 4px): a `Card` or `Modal` runs 8, 10, 12, 14 and 16px from `xs` to `xl` at the rounded radius. Controls take a quarter of their own height, so a `Button` is 6, 8, 9, 10 and 12px from `xs` to `xl`. A squircle multiplies either value by 2.4 where `corner-shape` is supported.

**Let the size prop set the radius.** A bigger component with the same radius looks sharper than a small one, and a fixed `rounded-lg` class breaks that proportion.

## One shape family per product

**Do not mix pill buttons with squircle fields in one form.** The eye reads the repeated corner as a pattern, and a pill next to a squircle looks like two systems.

**Do:** leave the controls on the default.

```tsx
<Row>
  <Input placeholder="Email" />
  <Button filled>Subscribe</Button>
</Row>
```

**Don't:** change one control's shape and leave its neighbor.

```tsx
<Row>
  <Input placeholder="Email" />
  <Button filled pill>Subscribe</Button>
</Row>
```

When a product wants rounder or squarer controls everywhere, set the shape once for the component through `themeDefaults` or scale every radius with `--br-scale` rather than adding a prop to each instance.

## Pill for status and people, sharp for structure

**Use `pill` for things that read as a tag or a person, and `sharp` for page structure.** `Badge`, `Avatar` and a toggle take `pill`. A sticky header `Row`, a sidebar or a full-width banner takes `sharp`, because a rounded corner against the viewport edge leaves a gap and looks unfinished.

```tsx
<Row>
  <Avatar name="Ada Lovelace" />
  <Badge success>Active</Badge>
</Row>
```

## Concentric corners on nested surfaces

**An inner corner equals the outer radius minus the distance between them.** A box inside a padded Card with the same radius as the Card pinches at the corners, because the curves are not parallel. VaneUI computes the inner radius for you where it nests parts: a `SegmentedControl` segment uses the control's radius minus its padding, a Menu item uses the popup's radius minus the popup padding and border, and an `Img` that opens a Card built from parts takes the Card's corner on that edge.

**Do:** give an inner box a smaller radius, here a `rounded` box inside a `Card`.

```tsx
<Card>
  <Col>
    <Title>Release notes</Title>
    <Alert rounded xs><Text>Version 2 changes the default size.</Text></Alert>
  </Col>
</Card>
```

**Don't:** nest two surfaces of the same size and shape and expect the corners to line up.

```tsx
<Card>
  <Card>
    <Text>Version 2 changes the default size.</Text>
  </Card>
</Card>
```

For your own nested surface, use a size one step below the outer one, or a `rounded` shape inside a `squircle` parent, so the inner radius is smaller.

## How shape and --br-scale interact

`--br-scale` is 1 by default and multiplies every radius. At 0 corners are square, at 2 they are twice as round. `pill` and `sharp` ignore it, so a pill stays a pill and a sharp box stays square. A shape prop picks the kind of corner and `--br-scale` its amount, so `<Card rounded>` under `--br-scale: 0.5` is a half-size arc.

## Changing the shape of the library

Set `--br-scale` on `:root` to sharpen or soften every component, `--squircle-scale` to tighten the squircle (1.8 reads as round as `rounded`), and `themeDefaults` to change one component's default shape. See [CSS variables](/docs/customization/css-variables), [Theme defaults](/docs/customization/theme-defaults) and [Customizing styles](/docs/customization/customizing-styles). Related guidance: [Spacing and layout](/docs/foundations/spacing-and-layout), [Elevation](/docs/foundations/elevation) and [Principles](/docs/foundations/principles).
