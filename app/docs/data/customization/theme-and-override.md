`themeOverride` is a function on [ThemeProvider](/docs/customization/using-theme-provider). It receives the theme, you change it, and you return it. Use it for changes the other options cannot express, such as adding [base classes](/docs/customization/theming-overview#theme-architecture).

To change default props, use [`themeDefaults`](/docs/customization/theme-defaults) instead.

## Basic usage

### Modifying base classes

Base classes apply to every instance of a component, whatever its props:

```tsx demo
<ThemeProvider themeOverride={(theme) => {
  // Compound themes are nested by sub-part: Button is `button.main`,
  // Card is `card.main`. Single-target themes (Badge, Chip, etc.) sit at the top level.
  theme.button.main.base += ' tracking-wide';
  theme.card.main.base += ' hover:shadow-md';
  return theme;
}}>
  <Button primary>Wide letter spacing</Button>
  <Card>Card with a shadow on hover</Card>
</ThemeProvider>
```

With the prebuilt `@vaneui/ui/css` stylesheet, a class works only if a VaneUI component uses it too. Classes such as `min-w-48` need your own Tailwind build: see [Installation](/docs/getting-started/installation).

### Modifying default props

The function can also edit defaults. Do this when the new value depends on the theme it receives:

```tsx demo
<ThemeProvider themeOverride={(theme) => {
  theme.button.main.defaults = {
    ...theme.button.main.defaults,
    filled: true,
    pill: true,
  };
  return theme;
}}>
  <Button primary>Filled Pill Button</Button>
</ThemeProvider>
```

For fixed values like these, `themeDefaults` is shorter and type-checked with the public `ThemeDefaults` type:

```tsx
// Preferred approach for defaults
<ThemeProvider themeDefaults={{
  button: { main: { filled: true, pill: true } }
}}>
```

## Combining with other props

One provider can take all three options:

```tsx demo
<ThemeProvider
  themeDefaults={{ button: { main: { filled: true } } }}
  themeOverride={(theme) => {
    theme.button.main.base += ' tracking-wide';
    return theme;
  }}
  extraClasses={{
    button: { main: { primary: 'hover:shadow-lg' } }
  }}
>
  <Button>Fully Customized</Button>
</ThemeProvider>
```

## Nested ThemeProviders

A provider inside another one starts from the outer changes and adds its own:

```tsx demo
<ThemeProvider themeOverride={(theme) => {
  theme.button.main.base += ' tracking-widest';
  return theme;
}}>
  <Button>Wide spacing</Button>

  <ThemeProvider themeOverride={(theme) => {
    theme.button.main.base += ' min-w-48';
    return theme;
  }}>
    <Button>Also a minimum width</Button>
  </ThemeProvider>
</ThemeProvider>
```

## When to use themeOverride

- **`themeOverride`**: add base CSS classes to every instance of a component.
- **`themeDefaults`**: [change default props](/docs/customization/theme-defaults).
- **`extraClasses`**: [add classes when a prop is on](/docs/customization/extra-classes).
