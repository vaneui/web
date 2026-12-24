The `themeDefaults` property in VaneUI's [ThemeProvider](/docs/customization/using-theme-provider) allows you to set default [boolean props](/docs/getting-started/core-concepts) for components throughout your application. It establishes consistent defaults while still allowing individual components to override these values.

## Understanding themeDefaults

### themeDefaults?: ThemeDefaults

The `themeDefaults` property accepts an object where keys are component names and values are objects with boolean props. These defaults are merged with VaneUI's built-in defaults.

Most components take props directly. **[Components with sub-themes](/docs/customization/theming-overview)** (`button`, `card`, `checkbox`, `field`, `radio`, `switch`, `modal`, `menu`, `navLink`, `table`) take a nested object keyed by sub-theme name (`main`, `content`, `input`, `item`, `root`, etc.).

```tsx
<ThemeProvider themeDefaults={{
  button: { main: { md: true, filled: true } }, // nested under `main`
  badge: { success: true, sm: true },
  card: { main: { secondary: true } },          // nested under `main`
  checkbox: { input: { lg: true, success: true } }, // Checkbox box nests under `input`
  text: { primary: true },
}}>
  <App />
</ThemeProvider>
```

## Setting component defaults

### Basic defaults

Set default boolean props for specific component types. `IconButton` has its own node (`iconButton`), so `button.main` defaults do not reach it; set both when they should match. `ModalCloseButton` keeps its own variant and takes its size from the `Modal`, so a filled `button.main` default leaves the close button readable.

```tsx
import { ThemeProvider, Button, Badge, Card } from '@vaneui/ui';

function App() {
  return (
    <ThemeProvider themeDefaults={{
      button: {
        main: {
          lg: true,        // All buttons are large (overrides built-in sm)
          filled: true     // All buttons are filled
        }
      },
      badge: {
        success: true,   // All badges are success color
      },
      card: {
        main: {
          secondary: true, // All cards use secondary appearance
        }
      }
    }}>
      {/* Components use these defaults automatically */}
      <Button>Large Filled Button</Button>
      <Badge>Success Badge</Badge>
      <Card>Secondary Card</Card>
    </ThemeProvider>
  );
}
```

### Consistent appearance defaults

Apply one appearance consistently across components:

```tsx
import { ThemeProvider, Button, Card, Badge } from '@vaneui/ui';

function ConsistentThemeApp() {
  return (
    <ThemeProvider themeDefaults={{
      button: { main: { info: true, filled: true } },
      card: { main: { info: true } },
      badge: { info: true }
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

## Available boolean props

### Size props
- `xs`, `sm`, `md`, `lg`, `xl`

### Appearance props
- `primary`, `accent`, `secondary`, `tertiary`
- `success`, `danger`, `warning`, `info`, `inheritAppearance`

### Variant props
- `filled`, `outline`, `ghost`
- `ghost`: transparent background, no border, appearance-colored text, tinted hover background

### Shape props
- `rounded`, `pill`, `sharp`

### Typography props
- `fontSans`, `fontSerif`, `fontMono`, `fontHeading`
- `fontThin`, `fontExtralight`, `fontLight`, `fontNormal`, `fontMedium`, `fontSemibold`, `fontBold`, `fontExtrabold`, `fontBlack`
- `italic`, `underline`, `lineThrough`, `noUnderline`, `uppercase`, `lowercase`, `capitalize`

### Layout props
- `flex`, `inlineFlex`, `block`, `inline`, `grid`, `hidden`
- `row`, `column`, `rowReverse`, `columnReverse`
- `itemsStart`, `itemsCenter`, `itemsEnd`, `itemsStretch`, `itemsBaseline`
- `justifyStart`, `justifyCenter`, `justifyEnd`, `justifyBetween`, `justifyAround`, `justifyEvenly`
- `flexWrap`, `flexNoWrap`
- `gap`, `noGap`, `padding`, `noPadding`
- `border`, `noBorder`, `borderT`, `borderB`, `borderL`, `borderR`, `borderX`, `borderY`
- `insetRing`, `noInsetRing`, `shadow`, `noShadow`, `transparent`

### Width / height props
- `wFull`, `wFit`, `wAuto`, `wScreen`
- `hFull`, `hFit`, `hAuto`, `hScreen`

### Truncate props
- `truncate`, `lineClamp2`, `lineClamp3`, `lineClamp4`, `lineClamp5`, `noTruncate`

### Letter spacing props
- `trackingTighter`, `trackingTight`, `trackingNormal`, `trackingWide`, `trackingWider`, `trackingWidest`

### Cursor props
- `cursorPointer`, `cursorDefault`, `cursorNotAllowed`, `cursorNone`, `cursorText`, `cursorMove`, `cursorWait`

### Position props
- `relative`, `absolute`, `fixed`, `sticky`, `static`

### Responsive props (layout)
- `mobileStack`, `tabletStack`, `desktopStack`
- `mobileHide`, `tabletHide`, `desktopHide`
- `mobileShow`, `tabletShow`, `desktopShow`
- `mobileWFull`, `tabletWFull`, `desktopWFull`

### Misc
- `transition`, `noTransition`, `focusVisible`, `noFocusVisible`
- `inheritSize`, `inheritColor`, `inheritBg`, `inheritBorder`
- `responsiveSizing`, `horizontal`, `vertical`, `listDisc`, `listDecimal`

## Override priority

Understanding how defaults interact with component props:

### Priority order

1. **Component props** (highest priority)
2. **ThemeDefaults from closest ThemeProvider**
3. **ThemeDefaults from parent ThemeProviders**
4. **VaneUI built-in defaults** (lowest priority)

```tsx
function OverrideExample() {
  return (
    <ThemeProvider themeDefaults={{
      button: { main: { lg: true } }
    }}>
      {/* Uses defaults: primary (built-in), lg (from provider) */}
      <Button>Default Button</Button>

      {/* Props override defaults: danger replaces primary; lg still applies */}
      <Button danger>Danger Button</Button>

      {/* Explicit prop overrides default: secondary replaces primary; lg still applies */}
      <Button secondary>Secondary Button</Button>
    </ThemeProvider>
  );
}
```

## Layout component defaults

Configure defaults for layout components:

```tsx
import { ThemeProvider, Container, Section, Card, Stack, Text } from '@vaneui/ui';

function LayoutDefaults() {
  return (
    <ThemeProvider themeDefaults={{
      container: { lg: true },
      section: { secondary: true },
      card: { main: { primary: true } }, // card is nested under `main`
      stack: { lg: true },                // larger gap/padding than default
    }}>
      <Container>
        <Section>
          <Card>
            <Stack>
              <Text>Content with layout defaults</Text>
            </Stack>
          </Card>
        </Section>
      </Container>
    </ThemeProvider>
  );
}
```

## Dynamic defaults

### Runtime default changes

Update defaults based on user preferences or application state:

```tsx
import { useState } from 'react';
import { ThemeProvider, Button } from '@vaneui/ui';

function DynamicDefaults() {
  const [isCompactMode, setIsCompactMode] = useState(false);

  const themeDefaults = isCompactMode
    ? {
        button: { main: { sm: true } },
        card: { main: { sm: true } },
        text: { sm: true }
      }
    : {
        button: { main: { lg: true } },
        card: { main: { lg: true } },
        text: { md: true }
      };

  return (
    <ThemeProvider themeDefaults={themeDefaults}>
      <Button onClick={() => setIsCompactMode(!isCompactMode)}>
        Toggle Compact Mode
      </Button>
    </ThemeProvider>
  );
}
```

### Contextual defaults

Different defaults for different areas of your app:

```tsx
import { ThemeProvider } from '@vaneui/ui';

function ContextualDefaults() {
  return (
    <>
      {/* Admin area - compact, subtle styling */}
      <ThemeProvider themeDefaults={{
        button: { main: { secondary: true } }
      }}>
        <AdminPanel />
      </ThemeProvider>

      {/* User area - larger, prominent styling */}
      <ThemeProvider themeDefaults={{
        button: { main: { lg: true, filled: true } }
      }}>
        <UserInterface />
      </ThemeProvider>
    </>
  );
}
```

## Section-specific styling

Different themes for different page sections:

```tsx
import { ThemeProvider } from '@vaneui/ui';

function MultiSectionApp() {
  return (
    <>
      {/* Hero section - large, bold */}
      <ThemeProvider themeDefaults={{
        button: { main: { xl: true, filled: true } },
        title: { xl: true }
      }}>
        <HeroSection />
      </ThemeProvider>

      {/* Content section - medium */}
      <ThemeProvider themeDefaults={{
        button: { main: { md: true } },
        text: { sm: true }
      }}>
        <ContentSection />
      </ThemeProvider>

      {/* Footer - compact */}
      <ThemeProvider themeDefaults={{
        button: { main: { xs: true } },
        text: { xs: true }
      }}>
        <FooterSection />
      </ThemeProvider>
    </>
  );
}
```

## Patterns that keep themeDefaults predictable

### Know VaneUI's built-in defaults

VaneUI components come with sensible built-in defaults. Only set defaults that differ from these:

**Built-in defaults you don't need to specify** (cite the component's `{component}Defaults.ts` file as the source of truth when in doubt). Components that tag-switch to `<a>` via `href` (Badge, Card, Chip, Code, Row, Col, Stack) also get `focusVisible: true` auto-injected when `href` is set. Opt out per-instance with `noFocusVisible`.

- **Button**: `sm`, `primary`, `outline`, `squircle`, `fontMedium`, `padding`, `gap`, `insetRing`, `focusVisible`, `cursorPointer`, `transition` (note: defaults to `sm`, not `md`; no `shadow`)
- **Card**: `md`, `primary`, `outline`, `squircle`, `border`, `padding`, `gap`, `flex`, `column`
- **Row**: `md`, `row`, `flex`, `itemsCenter`, `gap`, `noPadding`, `noBorder`, `noInsetRing`, `outline`, `sharp`
- **Col**: `md`, `column`, `flex`, `gap`, `noPadding`, `noBorder`, `noInsetRing`, `outline`, `sharp`
- **Stack**: `md`, `flex`, `column`, `flexWrap`, `gap`, `padding`, `noBorder`, `noInsetRing`, `outline`, `sharp`
- **Section**: `md`, `wFull`, `flex`, `column`, `itemsStart`, `gap`, `padding`, `noBorder`, `noInsetRing`, `noShadow`, `outline`, `sharp`, `responsiveSizing`
- **Container**: `md`, `wFull`, `flex`, `column`, `itemsCenter`, `gap`, `noPadding`, `outline`, `sharp`
- **Input**: `sm`, `wFull`, `primary`, `outline`, `squircle`, `padding`, `insetRing`, `focusVisible`
- **Label**: `sm`, `flex`, `column`, `itemsStart`, `gap`, `inheritAppearance` (not `primary`), `fontMedium` (stacked label above field; use `<Label row itemsCenter>` for inline controls like `Checkbox`)
- **Badge**: `sm`, `secondary` (not `primary`), `outline`, `pill`, `fontMedium`
- **Chip**: `md`, `secondary` (not `primary`), `outline`, `squircle`, `fontSans`, `fontMedium`
- **Checkbox**, **Radio**, **Switch**, **Progress** fill: `accent` (checked controls are blue, buttons stay ink)
- **Alert**: `md`, `primary` (a neutral strip), `outline`, `squircle`
- **Table**: `sm`, `primary`, `outline`
- **Link**: `md`, `underline`, `fontSans`, `cursorPointer`, `inheritSize`, `wFit`, `focusVisible` (link color by default; no appearance or variant default)
- **NavLink**: `sm`, `primary`, `outline`, `squircle`, `wFull`, `textStart`, `focusVisible`
- **MenuItem**: `sm`, `primary`, `outline`, `squircle`, `wFull`, `textStart`, `focusVisible`
- **Typography** (`Text`, `Title`, `SectionTitle`, `PageTitle`, `Blockquote`): `md`, `inheritAppearance` (not `primary`), `outline`
- **Icon**: `md`, `inlineFlex`, `itemsCenter`, `justifyCenter`, `outline`, `squircle`, `noPadding`, `noBorder`, `noInsetRing`, `noShadow`, `noShrink`, `noTransition`, `wFit`
- **Modal** content: `md`, `wFull`, `flex`, `column`, `squircle`, `shadow`, `primary`, `outline`
- **Popup**: `md`, `flex`, `column`, `padding`, `gap`, `squircle`, `shadow`, `border`, `primary`, `outline`

```tsx
// Unnecessary - these are already the defaults
<ThemeProvider themeDefaults={{
  stack: { gap: true },                 // gap is already true
  button: { main: { primary: true } },  // primary is already true
  card: { main: { squircle: true } },   // squircle is already true
}}>

// Better - only specify what you're changing
<ThemeProvider themeDefaults={{
  button: { main: { filled: true } },   // change from outline to filled
  card: { main: { lg: true } },         // change from md to lg
}}>
```

To keep the look of `@vaneui/ui` 1.9 and earlier, clear the new default and set the old one: `{ button: { main: { squircle: false, rounded: true } } }` for round corners, `{ button: { main: { fontMedium: false, fontSemibold: true } } }` and `{ badge: { fontMedium: false, fontSemibold: true } }` for semibold labels, and `{ checkbox: { input: { accent: false, primary: true }, wrapper: { accent: false, primary: true } } }` for ink checked controls (the same keys work for `radio` and `switch`). For the rose accent, set `--seed-accent: #f43f5e` on `:root`.

### Consistent defaults

Establish defaults that align with your design system:

```tsx
import { ThemeProvider, type ThemeDefaults } from '@vaneui/ui';

const designSystemDefaults: ThemeDefaults = {
  // Interactive elements
  button: { main: { md: true, filled: true } }, // change sm→md, outline→filled
  link: { info: true },

  // Informational elements
  badge: { secondary: true, sm: true },

  // Layout elements
  card: { main: { shadow: true } }, // add shadow (not default)
  section: { lg: true }             // larger spacing
};

<ThemeProvider themeDefaults={designSystemDefaults}>
  <App />
</ThemeProvider>
```

### Logical groupings

Group related defaults together for maintainability:

```tsx
import { ThemeProvider, type ThemeDefaults } from '@vaneui/ui';

const interactiveDefaults: ThemeDefaults = {
  button: { main: { filled: true } },
  link: { info: true }
};

const informationalDefaults: ThemeDefaults = {
  badge: { secondary: true, sm: true },
};

const layoutDefaults: ThemeDefaults = {
  card: { main: { shadow: true } },
  stack: { lg: true }
};

<ThemeProvider themeDefaults={{
  ...interactiveDefaults,
  ...informationalDefaults,
  ...layoutDefaults
}}>
  <App />
</ThemeProvider>
```

`themeDefaults` establishes consistent default values across the application while allowing per-instance overrides on individual components.
