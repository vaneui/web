You style a VaneUI component with short on/off props, such as `lg` for large or `filled` for a solid color. Each component already looks finished without any. This page covers how to write the props, which one wins, how to add your own classes and how to change the theme. [For Designers](/docs/getting-started/for-designers) shows the same options without code.

## Boolean props API

A boolean prop is a prop you switch on by naming it. You write `lg`, not `size="lg"`:

```tsx
// VaneUI
<Button lg filled>Submit</Button>

// Not VaneUI: these string props do nothing
<Button size="lg" variant="filled">Submit</Button>
```

Props are grouped into **categories**. These are the ones you use most:

- **size**: `xs`, `sm`, `md`, `lg`, `xl`
- **appearance** (the color): `primary`, `accent`, `secondary`, `tertiary`, `success`, `danger`, `warning`, `info`, `inheritAppearance`
- **variant** (how the color is painted): `filled`, `outline`, `ghost`. `ghost` has no border, and a light background only while you point at it
- **shape** (the corners): `squircle` (soft corners), `rounded`, `pill`, `sharp`
- **font family**: `fontSans`, `fontSerif`, `fontMono`
- **font weight**: `fontMedium`, `fontSemibold`, `fontBold`
- **alignment in a row or column**: `itemsCenter`, `itemsStart` and, as a separate category, `justifyBetween`, `justifyCenter`

## Which prop wins

Every component has defaults. A `Button` is already `sm`, `primary` and `outline`, so you only write what you want to change:

```tsx
<Button lg filled>Submit</Button>
// size: lg (your prop replaces the default sm)
// appearance: primary (the default stays)
// variant: filled (your prop replaces the default outline)
```

To switch a default off, pass `false`, as in `<Card border={false}>`.

Pass one prop per category. If you pass two, VaneUI picks by a fixed order, not by the order you typed them, and warns in development: `<Button lg sm>` is `sm`. Side props are different, because they add up: `<Card paddingT paddingStart>` has padding on both sides, and the sides of `margin` and `border` work the same way.

## Combining props

Props from different categories work together:

```tsx
<Button lg pill shadow>
  Large pill button with a shadow
</Button>

<Card secondary filled>
  Filled secondary card
</Card>

<Text fontMono fontBold>Bold monospace text</Text>
```

## Colors and sizes a component takes from around it

Text and titles take the color of the box they sit in. A `Text` in a filled red `Card` is readable without a color prop. Give a `Text` its own color, such as `danger`, to change it. [Variant Inheritance](/docs/customization/variant-inheritance) lists which components do this.

`Link`, `Mark`, `Code` and `Kbd` follow the size of the text around them, so they fit inside a sentence. The `inheritSize` prop switches this on elsewhere.

Behind the scenes, props become data attributes and CSS classes. You can use the library without knowing this. [CSS variables](/docs/customization/css-variables) explains it.

## Mixing custom classes

For what the props do not cover, add your own Tailwind classes with `className`:

```tsx demo
<Button lg filled className="hover:opacity-80">
  Get started
</Button>
```

Your class wins over the theme's class for the same CSS property. This needs your own Tailwind build (option 1 in [Installation](/docs/getting-started/installation#css-setup)). With the prebuilt stylesheet, use the `style` prop. See [Usage Basics](/docs/getting-started/usage-basics#combining-with-custom-classes) for examples.

## Four ways to change the theme

### CSS variables

Change a color for the whole app or for one part of a page. A `:root` rule sets the light value. A second rule sets both values for pages that use `data-theme`, as the Next.js and Vite setups do. Put both after the VaneUI stylesheet:

```css
/* After the VaneUI stylesheet */
:root {
  --color-text-primary: #6d28d9;
}

:root[data-theme],
[data-theme]:not(:root) {
  --color-text-primary: light-dark(#6d28d9, #c4b5fd);
}
```

See [Changing a color in both schemes](/docs/customization/dark-mode#changing-a-color-in-both-schemes) for why the second rule is needed.

### ThemeProvider defaults

[Set default props](/docs/customization/theme-defaults) once for every component of a kind. `Button` and `Card` have parts, so their defaults go under `main`:

```tsx demo
<ThemeProvider themeDefaults={{
  button: { main: { pill: true, lg: true } },
  card: { main: { shadow: true } }
}}>
  <Card>
    <Button>Large pill button by default</Button>
  </Card>
</ThemeProvider>
```

### Extra classes

Add your own CSS classes to every component that has a certain prop:

```tsx demo
<ThemeProvider extraClasses={{
  button: { main: { primary: 'hover:opacity-80' } }
}}>
  <Button>Fades a little on hover</Button>
</ThemeProvider>
```

### Theme override function

A function that receives the whole theme and returns a changed one. Use it for what the two options above cannot reach, such as the classes a component always has:

```tsx
<ThemeProvider themeOverride={(theme) => {
  // Change the base classes of every Button
  theme.button.main.base += ' uppercase tracking-wide';
  return theme;
}}>
  <App />
</ThemeProvider>
```
