The ThemeProvider is the foundation of VaneUI's theming system. It wraps your application and provides theme context to all child components, enabling consistent styling and customization throughout your app.

## Basic setup

### Minimal ThemeProvider

The most basic setup requires no configuration. Components use their built-in defaults:

```tsx
import { ThemeProvider, Button, Badge, Card } from '@vaneui/ui';

function App() {
  return (
    <ThemeProvider>
      <div>
        <Button>Default Button</Button>
        <Badge>Default Badge</Badge>
        <Card>Default Card</Card>
      </div>
    </ThemeProvider>
  );
}
```

### Setting default props

Configure default [boolean props](/docs/getting-started/core-concepts) for all components:

```tsx
import { ThemeProvider, Button, Card } from '@vaneui/ui';

function App() {
  return (
    <ThemeProvider themeDefaults={{
      button: {
        main: {
          lg: true,        // larger than built-in sm
          filled: true,    // override built-in outline
        },
      },
      card: {
        main: {
          shadow: true,    // add shadow (not a default)
        },
      },
    }}>
      <Button>Large Filled Button</Button>
      <Card>Card with Shadow</Card>
    </ThemeProvider>
  );
}
```

Most components take props directly. **Components with sub-themes** (`button`, `card`, `checkbox`, `field`, `radio`, `switch`, `modal`, `menu`, `navLink`, `table`) are nested by sub-theme name (`main`, `content`, `input`, `item`, `root`, etc.). For example, `Checkbox` keeps its box props under `input`: `themeDefaults={{ checkbox: { input: { lg: true, success: true } } }}` makes every checkbox large and green.

## ThemeProvider props

### themeDefaults

Set default boolean props per component type:

```tsx
<ThemeProvider themeDefaults={{
  button: { main: { md: true, filled: true } }, // nested under `main`
  badge: { success: true, sm: true },
  card: { main: { secondary: true } },          // nested under `main`
  text: { primary: true },
}}>
  <App />
</ThemeProvider>
```

### extraClasses

Add additional CSS classes based on active props:

```tsx demo
<ThemeProvider extraClasses={{
  button: {
    main: {
      primary: 'shadow-lg hover:shadow-xl transition-shadow',
      danger: 'motion-safe:animate-pulse',
    },
  },
  card: {
    main: { filled: 'backdrop-blur-sm' },
  },
}}>
  <Button primary>Button with shadow</Button>
  <Button danger>Pulsing danger button</Button>
</ThemeProvider>
```

### themeOverride

A function with [direct access to the full theme](/docs/customization/theme-and-override), for changes the declarative options can't express (like appending to a component's base classes):

```tsx
<ThemeProvider themeOverride={(theme) => {
  // Modify base classes
  theme.button.main.base += ' uppercase tracking-wide';

  // Modify default props
  theme.button.main.defaults = {
    ...theme.button.main.defaults,
    fontBold: true, // wins over the built-in fontMedium (from 1.14.0)
  };

  return theme;
}}>
  <App />
</ThemeProvider>
```

### mergeStrategy

Control how nested ThemeProviders combine (`'merge'` or `'replace'`):

```tsx demo
<ThemeProvider themeDefaults={{ button: { main: { lg: true } } }}>
  {/* mergeStrategy='merge' (default): child merges with parent */}
  <ThemeProvider themeDefaults={{ button: { main: { filled: true } } }}>
    <Button>Large Filled (both applied)</Button>
  </ThemeProvider>

  {/* mergeStrategy='replace': child resets to defaultTheme + its own defaults */}
  <ThemeProvider
    themeDefaults={{ button: { main: { sm: true } } }}
    mergeStrategy="replace"
  >
    <Button>Small Only (parent ignored)</Button>
  </ThemeProvider>
</ThemeProvider>
```

## Nested theming

Override themes for specific sections of your app:

```tsx
import { ThemeProvider, Button, Badge, Section } from '@vaneui/ui';

function NestedThemeApp() {
  return (
    <ThemeProvider themeDefaults={{
      button: { main: { fontBold: true } } // bold buttons across the app
    }}>
      <div>
        <Button>Bold Primary Outline Button</Button>

        <Section>
          {/* Override for this section only */}
          <ThemeProvider themeDefaults={{
            button: { main: { success: true, filled: true } }
          }}>
            <Button>Bold Success Filled Button</Button>
            <Badge>Inherits parent badge defaults</Badge>
          </ThemeProvider>
        </Section>
      </div>
    </ThemeProvider>
  );
}
```

## Accessing theme context

Use the `useTheme` hook to access theme values in custom components:

```tsx
import { useTheme } from '@vaneui/ui';

function CustomComponent() {
  const theme = useTheme();

  // Compound themes are nested by sub-part
  const buttonTheme = theme?.button.main;
  const cardTheme = theme?.card.main;

  return <div>Custom component</div>;
}
```

## Custom colors

VaneUI uses CSS variables for colors. Override them globally or for specific sections:

```css
/* Global color override, after the VaneUI stylesheet */
:root {
  --color-text-primary: #6d28d9;
  --color-bg-primary: #f5f3ff;
  --color-border-primary: #c4b5fd;
}

/* The same colors as pairs, for pages and subtrees with data-theme */
:root[data-theme],
[data-theme]:not(:root) {
  --color-text-primary: light-dark(#6d28d9, #c4b5fd);
  --color-bg-primary: light-dark(#f5f3ff, #2e1065);
  --color-border-primary: light-dark(#c4b5fd, #6d28d9);
}

/* Scoped color override, as pairs so it switches with the scheme */
.marketing-section {
  --color-text-info: light-dark(#4f46e5, #c7d2fe);
  --color-bg-info: light-dark(#eef2ff, #1e1b4b);
}
```

A scoped value needs a `light-dark()` pair to switch with the color scheme, and `light-dark()` needs `color-scheme`, which the `data-theme` attribute sets. A page without `data-theme` takes the light side. Components that tint under the pointer take the hue of their hover and pressed colors from `--color-bg-hover-info` and `--color-bg-active-info` (a light outline `Button` also rests on the hover token), which keep the library's values unless you set them too. The default fields and toggles paint `--color-bg-form`, not `--color-bg-primary`, so set that token as well to recolor them.

```tsx
function App() {
  return (
    <ThemeProvider>
      <Button primary>Uses CSS variable colors</Button>
      
      <div className="marketing-section">
        <Button info>Uses scoped info colors</Button>
      </div>
    </ThemeProvider>
  );
}
```

## Recurring ThemeProvider patterns

### Consistent appearance theme

Apply one appearance across components for a consistent look:

```tsx
function ConsistentThemeApp() {
  return (
    <ThemeProvider themeDefaults={{
      button: { main: { info: true, filled: true } },
      card: { main: { info: true } },
      badge: { info: true },
    }}>
      <nav>
        <Button>Home</Button>
        <Button>About</Button>
        <Badge>New</Badge>
      </nav>
    </ThemeProvider>
  );
}
```

### Section-specific styling

Different themes for different areas:

```tsx
function MultiSectionApp() {
  return (
    <>
      {/* Hero section - large, bold */}
      <ThemeProvider themeDefaults={{
        button: { main: { xl: true, filled: true } },
        title: { xl: true },
      }}>
        <HeroSection />
      </ThemeProvider>

      {/* Content section - medium */}
      <ThemeProvider themeDefaults={{
        button: { main: { md: true } },
        text: { sm: true },
      }}>
        <ContentSection />
      </ThemeProvider>

      {/* Footer - compact */}
      <ThemeProvider themeDefaults={{
        button: { main: { xs: true } },
        text: { xs: true },
      }}>
        <FooterSection />
      </ThemeProvider>
    </>
  );
}
```

## Advanced customization

For more detailed information about specific ThemeProvider properties, see these dedicated guides:

- **[How Theming Works](./theming-overview)**: Understand the theme architecture
- **[Override a Theme](./theme-and-override)**: Replace or modify the theme with `theme` and `themeOverride`
- **[Set Default Props](./theme-defaults)**: Set application-wide default values
- **[Add Classes per Prop](./extra-classes)**: Add custom CSS classes
- **[CSS Variables](./css-variables)**: Customize colors using CSS custom properties

ThemeProvider lets you start with a few overrides and add more as needs grow.
