VaneUI components take their style from boolean props and [CSS variables](/docs/customization/css-variables). To change something a prop does not cover, add Tailwind CSS classes with `className`. This page shows how your classes win, which method to pick and what to avoid.

## How className overrides work

VaneUI uses [`tailwind-merge`](https://github.com/dcastil/tailwind-merge) to combine its classes with your `className`. Your classes come last, so **your class always wins** a conflict:

```tsx
// Internally, VaneUI does:
const finalClasses = twMerge(...themeGeneratedClasses, className);
```

The losing class no longer applies. You need no `!important` or specificity tricks.

Classes such as `w-64` need your own Tailwind build: see [Installation](/docs/getting-started/installation). Without one they change nothing, and the component keeps its own padding, size, colors and corners.

A class you add wins at every screen width, so `<Section className="py-8">` keeps `py-8` on a phone. Use classes for all sides at once, such as `py-*`, `px-*`, `p-*`, `gap-*` or a font size. A one-sided class such as `pt-*` or `gap-x-*` applies only from 1024px up. Below that, the component's own value wins. To pad only some sides, use props: `<Section paddingT>` has padding on top and none on the other sides ([Padding](/docs/reference/common-props#padding)).

## Properties className can override

VaneUI's classes read CSS variables, such as `border-(--border-color)`, `text-(--text-color)` and `bg-(--bg-color)`. Any Tailwind utility for the same CSS property replaces them.

### Border color

```tsx
// VaneUI generates: border-(--border-color)
// Your class:       border-red-300
// Result:           border-red-300 (VaneUI class removed)
<Card className="border-red-300">Custom border</Card>
```

### Text color

```tsx
// VaneUI generates: text-(--text-color)
// Your class:       text-emerald-600
// Result:           text-emerald-600
<Text className="text-emerald-600">Custom text color</Text>
```

### Background color

```tsx
// VaneUI generates: bg-(--bg-color)
// Your class:       bg-gradient-to-r from-blue-500 to-purple-500
// Result:           bg-gradient-to-r from-blue-500 to-purple-500
<Card className="bg-gradient-to-r from-blue-500 to-purple-500">
  Gradient card
</Card>
```

### Hover, active, and focus states

You can override each state on its own:

```tsx
// Override hover background
<Button className="hover:bg-blue-700">Custom hover</Button>

// Override the focus color (a field draws its focus line and halo in it)
<Input className="[--focus-color:purple]" placeholder="Custom focus" />

// Override active state
<Button className="active:bg-blue-900">Custom active</Button>
```

### Shadow

```tsx
<Card className="shadow-2xl">Extra large shadow</Card>
```

### Non-conflicting properties are preserved

`twMerge` removes only classes that set the **same CSS property**. Others stay:

```tsx
// border-width and border-color are separate properties
// VaneUI's border-width stays, only color is overridden
<Card className="border-red-300">
  {/* Has both: border-[length:var(--bw)] (width) + border-red-300 (color) */}
</Card>
```

## Override hierarchy

From lowest to highest priority:

| Level | Mechanism | Scope | Use When |
|-------|-----------|-------|----------|
| 1 | Component defaults | Library-wide | Built in: nothing to write |
| 2 | `themeOverride` | Provider subtree | Modify theme internals programmatically |
| 3 | `themeDefaults` | Provider subtree | Change defaults for all components in a section |
| 4 | `extraClasses` | Provider subtree | Add classes based on active props |
| 5 | `className` | Single instance | One-off style adjustments |
| 6 | `style` | Single instance | Runtime-computed values that can't be a class |

Inside one `ThemeProvider`, the [`themeOverride`](/docs/customization/theme-and-override) function runs first. Then `themeDefaults` and `extraClasses` apply to the theme it returns. So `themeDefaults` wins over a default of the same kind set in `themeOverride`:

```tsx demo
<ThemeProvider
  themeDefaults={{ button: { main: { success: true } } }}
  themeOverride={(theme) => {
    theme.button.main.defaults = {
      ...theme.button.main.defaults,
      danger: true,
    };
    return theme;
  }}
>
  <Button>Success from themeDefaults</Button>
</ThemeProvider>
```

For one element, use a prop when there is one and `className` when there is not. For many elements, use `themeDefaults` or `extraClasses`.

## CSS variable approach

Instead of replacing VaneUI's class with a utility like `border-red-300`, you can change the variable it reads:

```tsx
// A class in square brackets sets the variable. The component's own
// border-(--border-color) class stays and reads your value
<Card className="[--border-color:var(--color-red-300)]">
  Theme-aware border override
</Card>
```

The two ways differ:

- **`className="border-red-300"`** is a fixed color that ignores the theme. VaneUI's `border-(--border-color)` class is removed.
- **`className="[--border-color:...]"`** keeps VaneUI's class and changes its value. [Children inherit](/docs/customization/variant-inheritance) the new value if they set no colors of their own.

In the demo below, the bordered `Row` and the `Blockquote` have no appearance of their own, so they take the Card's red. `Input`, `Button` and `Badge` set their own color variables and keep their colors. `Divider` uses a separate variable, `--divider-color`, so it does not change either.

```tsx demo
<Card className="[--border-color:red]">
  <Row border padding>
    <Text>A bordered Row inherits the red border</Text>
  </Row>
  <Blockquote>The Blockquote accent border inherits it too</Blockquote>
  <Input placeholder="Input keeps its own colors"/>
  <Input className="[--ring-color:red]" placeholder="Variable set on this Input"/>
  <Divider/>
</Card>
```

To recolor a component that has its own appearance, set the variable on that component, as the second Input does. A text field draws its outline from `--ring-color`. You can also give the component an appearance prop such as `danger`.

## When to use VaneUI props instead

Use a [boolean prop](/docs/getting-started/core-concepts) [when one exists](/docs/reference/tailwind-to-props). Props follow the size system, theme changes and `ThemeProvider` overrides.

| Instead of Tailwind | Use VaneUI Prop |
|---------------------|-----------------|
| `className="font-bold"` | `fontBold` |
| `className="text-center"` | `textCenter` |
| `className="uppercase"` | `uppercase` |
| `className="rounded-full"` | `pill` |
| `className="flex items-center"` | `flex itemsCenter` |
| `className="cursor-pointer"` | `cursorPointer` |
| `className="gap-4"` | `gapXs` to `gapXl`, or a size prop |
| `className="max-w-md"` | `maxWMd` |
| `className="bg-red-500"` | `danger filled` |

## className is for things VaneUI props don't cover

Good uses of `className`:

```tsx
{/* A fixed width (maxWXs to maxWXl set a maximum) */}
<Col noShrink className="w-64">Sidebar</Col>

{/* Stacking order: the sticky prop already pins the row to the top edge */}
<Row sticky primary className="z-10">Sticky header</Row>

{/* Animations */}
<Badge className="motion-safe:animate-pulse">Live</Badge>

{/* Gradients: give the text a color that reads on them */}
<Card className="bg-gradient-to-br from-indigo-600 to-purple-700">
  <Text className="text-white">Gradient card</Text>
</Card>

{/* An aspect ratio with no prop (aspectSquare and aspectVideo cover 1:1 and 16:9) */}
<Img className="aspect-[4/3]" src="/banner.jpg" alt="Banner" />
```

## className pitfalls to avoid

### Don't override gap with Tailwind classes

The size prop controls the gap. For a fixed gap, use `gapXs` to `gapXl`:

```tsx
// Wrong: fights the size system
<Row className="gap-10">Content</Row>

// Right: a fixed gap
<Row gapXl>Content</Row>

// Right: gap, text and padding scale with size
<Row lg>Content</Row>
```

### Don't override padding with Tailwind classes

Padding also follows the size prop:

```tsx
// Wrong
<Card className="p-8">Content</Card>

// Right: padding scales with size
<Card lg>Content</Card>
```

### Don't use appearance-colored Tailwind classes when an appearance prop exists

```tsx
// Wrong: bypasses the theme system
<Button className="bg-red-500 text-white border-red-600">Delete</Button>

// Right: uses the theme system
<Button danger filled>Delete</Button>
```

### Beware of className on typography components

Text and titles set their letter spacing, line height and font size by the size prop. Tailwind classes break that balance:

```tsx
// Wrong: breaks size scaling
<Text className="text-2xl tracking-wide leading-10">Content</Text>

// Right: use size props
<Text xl>Content</Text>
```
