`ThemeProvider` changes how components look across your app, or in one part of it. Use it to set default props, add classes or edit the theme. You need it only to change something: without it, components use the built-in theme.

## Basic setup

Wrap the part of your app that you want to change.

### Setting default props

Set default [boolean props](/docs/getting-started/core-concepts) for every component inside:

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

Most components take props directly, such as `badge: { success: true }`. Some have parts, and their props go under the part name: `button: { main: … }`.

These components have parts: `button`, `card`, `checkbox`, `field`, `radio`, `switch`, `modal`, `menu`, `navLink`, `table`, `progress`, `breadcrumb`, `segmentedControl` and `accordion`. Part names include `main`, `content`, `input`, `item` and `root`. For example, `themeDefaults={{ checkbox: { input: { lg: true, success: true } } }}` makes every checkbox large and green.

## ThemeProvider props

### themeDefaults

Set default boolean props per component type:

```tsx
<ThemeProvider themeDefaults={{
  button: { main: { md: true, filled: true } }, // nested under `main`
  badge: { success: true, lg: true },
  card: { main: { secondary: true } },          // nested under `main`
  text: { primary: true },
}}>
  <App />
</ThemeProvider>
```

### extraClasses

Add CSS classes when a prop is on. [Add Classes per Prop](/docs/customization/extra-classes) covers it in full:

```tsx demo
<ThemeProvider extraClasses={{
  button: {
    main: {
      primary: 'shadow-lg hover:shadow-xl',
      danger: 'ring-2 ring-red-300',
    },
  },
}}>
  <Button>Button with shadow</Button>
  <Button danger>Danger button with a ring</Button>
</ThemeProvider>
```

### themeOverride

A function with [direct access to the full theme](/docs/customization/theme-and-override). Use it for changes that the other props cannot express, such as adding to a component's base classes. Base classes are the ones a component always has:

```tsx
<ThemeProvider themeOverride={(theme) => {
  // Modify base classes
  theme.button.main.base += ' active:scale-95';

  // Modify default props
  theme.button.main.defaults = {
    ...theme.button.main.defaults,
    fontBold: true, // wins over the built-in fontMedium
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

Change the theme for one section of your app:

```tsx
import { ThemeProvider, Button, Badge, Section } from '@vaneui/ui';

function NestedThemeApp() {
  return (
    <ThemeProvider themeDefaults={{
      button: { main: { fontBold: true } }, // bold buttons across the app
      badge: { success: true },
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

Use the `useTheme` hook when your own component should follow the app's theme. This tag is a pill when the app made its buttons pills:

```tsx
import { Chip, useTheme } from '@vaneui/ui';

function FilterTag({ children }: { children: React.ReactNode }) {
  const theme = useTheme();

  // Components with parts keep them by name, such as button.main
  return <Chip pill={theme?.button.main.defaults.pill}>{children}</Chip>;
}
```

## Custom colors

VaneUI uses CSS variables for colors. Set them for the whole page or for one section:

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
  --color-bg-raised: light-dark(#f5f3ff, #2e1065);
  --color-border-primary: light-dark(#c4b5fd, #6d28d9);
}

/* Scoped color override, as pairs so it switches with the scheme */
.marketing-section {
  --color-text-info: light-dark(#4f46e5, #c7d2fe);
  --color-bg-info: light-dark(#eef2ff, #1e1b4b);
}
```

To make a scoped color work in light and dark, give it two values with `light-dark()`. The page needs a `data-theme` attribute for this. Without one, you get the light value.

Some other tokens often need setting too:

- Hover and pressed colors take their hue from `--color-bg-hover-info` and `--color-bg-active-info`. In light mode an outline info `Button` also uses the hover color at rest. Set them too if they should match.
- The default fields, `Checkbox` and `Radio` paint `--color-bg-form`, not `--color-bg-primary`.
- In dark mode, a `Card`, a dialog and an outline `Button` paint `--color-bg-raised`, not `--color-bg-primary`.

```tsx
function App() {
  return (
    <ThemeProvider>
      <Button>Uses CSS variable colors</Button>

      <div className="marketing-section">
        <Button info>Uses scoped info colors</Button>
      </div>
    </ThemeProvider>
  );
}
```

## Recurring ThemeProvider patterns

### Consistent appearance theme

Apply one appearance to several components. For navigation, use [NavLink](/docs/basic-components/navlink), not `Button`:

```tsx
function ConsistentThemeApp() {
  return (
    <ThemeProvider themeDefaults={{
      navLink: { root: { info: true } },
      card: { main: { info: true } },
      badge: { info: true },
    }}>
      <Row as="nav" aria-label="Main">
        <NavLink href="/" wFit active>Home</NavLink>
        <NavLink href="/about" wFit>About</NavLink>
        <Badge>New</Badge>
      </Row>
    </ThemeProvider>
  );
}
```

### Section-specific styling

Use a different theme for each area:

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

## Guides for each part of the theme

Each way of changing the theme has its own guide:

- **[How Theming Works](/docs/customization/theming-overview)**: how the theme is put together
- **[Override a Theme](/docs/customization/theme-and-override)**: edit the whole theme with `themeOverride`
- **[Set Default Props](/docs/customization/theme-defaults)**: set defaults for the whole app
- **[Add Classes per Prop](/docs/customization/extra-classes)**: add your own CSS classes
- **[Customizing Styles](/docs/customization/customizing-styles)**: change one element with `className`
- **[CSS Variables](/docs/customization/css-variables)**: change colors with CSS custom properties
- **[Dark Mode](/docs/customization/dark-mode)**: light, dark and system themes
- **[Variant Inheritance](/docs/customization/variant-inheritance)**: which colors children take from their parent
