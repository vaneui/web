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

**Layout components that paint nothing are sharp, `Badge`, `Avatar`, `Progress` and the round controls are pills, and everything else is squircle.**

| Default shape | Components |
|---------------|------------|
| `pill` | `Badge`, `Avatar`, `Progress`, `Radio`, `Switch` and its thumb |
| `sharp` | `Row`, `Col`, `Stack`, `Section`, `Container`, `Grid2` to `Grid6`, `Field`, `RadioGroup`, `Mark` |
| `squircle` | `Button`, `IconButton`, `Input`, `Textarea`, `Select`, `Checkbox`, `SegmentedControl`, `NavLink`, `MenuItem`, `MenuLabel`, `Card`, `Modal`, `Popup`, the Menu dropdown, `Tooltip`, `Alert`, `Accordion`, `Chip`, `Code`, `Kbd`, `Img`, `Icon`, `Skeleton` |

Layout components are sharp because they hold content and draw nothing by default; `Field` and `RadioGroup` wrap their controls the same way. Once a layout component paints a surface, such as `<Section primary filled>`, give it a shape if the edge shows. `Chip` is a squircle by default, and `<Chip pill>` suits a tag list that sits beside badges.

## Border radius scales with size

A surface's radius is a per-size `--br-unit` times `--br-base` (the spacing unit, 4px): a `Card`, `Modal`, `Popup`, Menu dropdown, `Alert`, `Accordion`, `Img` or open `Select` list runs 8, 10, 12, 14 and 16px from `xs` to `xl` at the rounded radius (`Tooltip` keeps a radius of its own). A control's radius is a quarter of its own height, so a `Button` has 6, 8, 9, 10 and 12px corners from `xs` to `xl`. A squircle multiplies either value by 2.4 where `corner-shape` is supported.

**Let the size prop set the radius.** A bigger component with the same radius looks sharper than a small one, and a fixed `rounded-lg` class breaks that proportion.

## One shape family per product

**Do not mix pill buttons with squircle fields in one form.** The eye reads the repeated corner as a pattern, and a pill next to a squircle looks like two systems.

**Do:** leave the controls on the default.

```tsx
<Row itemsEnd>
  <Field label="Email">
    <Input type="email" placeholder="you@company.com" />
  </Field>
  <Button filled>Subscribe</Button>
</Row>
```

**Don't:** change one control's shape and leave its neighbor.

```tsx
<Row itemsEnd>
  <Field label="Email">
    <Input type="email" placeholder="you@company.com" />
  </Field>
  <Button filled pill>Subscribe</Button>
</Row>
```

When a product wants rounder or squarer controls everywhere, set the shape once for the component through `themeDefaults` or scale every radius with the [corner scale variable](/docs/customization/css-variables#corner-radius-for-the-whole-library) rather than adding a prop to each instance.

## Pill for status and people, sharp for structure

**Use `pill` for things that read as a tag or a person, and `sharp` for page structure.** `Badge` and `Avatar` take `pill`, as do the round controls `Radio` and `Switch`; a `Checkbox` keeps the squircle of the other controls. A sticky header `Row`, a sidebar or a full-width banner takes `sharp`, because a rounded corner against the viewport edge leaves a gap and looks unfinished.

```tsx
<Row>
  <Avatar name="Ada Lovelace" />
  <Badge success>Active</Badge>
</Row>
```

## Concentric corners on nested surfaces

**An inner corner equals the outer radius minus the distance between them.** A surface inside a padded Card with the same radius as the Card pinches at the corners, because the curves are not parallel. VaneUI computes the inner radius for you where it nests parts: a `SegmentedControl` segment uses the control's radius minus its padding, a Menu item uses the popup's radius minus the popup padding and border, and an `Img` that opens a Card built from parts takes the Card's corner on that edge.

**Do:** give an inner surface a smaller radius, here a `rounded` `Alert` inside a `Card`.

```tsx
<Card>
  <Col>
    <Title>Release notes</Title>
    <Alert rounded><Text>Version 2 changes the default size.</Text></Alert>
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

Do not nest Cards only to group content; use space, `divided` or a `Divider` (see [Spacing and layout](/docs/foundations/spacing-and-layout)). A Card inside an app frame Card, or a Card the reader picks from a list, is fine. When a surface does belong inside another one, like those Cards or an `Alert` in a Card, give it a size one step below the outer one, or a `rounded` shape inside a `squircle` parent, so the inner radius is smaller.

## How shape props and the corner scale interact

The corner scale is 1 by default and multiplies every radius. At 0 corners are square, at 2 they are twice as round. `pill` and `sharp` ignore it, so a pill stays a pill and a sharp box stays square. A shape prop picks the kind of corner and the scale its amount, so `<Card rounded>` at a scale of 0.5 is a half-size arc. The variable and its examples are on the CSS variables page, under [Corner radius for the whole library](/docs/customization/css-variables#corner-radius-for-the-whole-library).

## Changing the shape of the library

Set the corner scale on `:root` to sharpen or soften every component, `--squircle-scale` to tighten the squircle (1.8 reads as round as `rounded`), and `themeDefaults` to change one component's default shape. See [CSS variables](/docs/customization/css-variables), [Theme defaults](/docs/customization/theme-defaults) and [Customizing styles](/docs/customization/customizing-styles). Related guidance: [Spacing and layout](/docs/foundations/spacing-and-layout), [Elevation](/docs/foundations/elevation) and [Principles](/docs/foundations/principles).
