`themeDefaults` sets [props](/docs/getting-started/core-concepts) once for many components. Write it on a [ThemeProvider](/docs/customization/using-theme-provider), and everything inside uses those props. A prop written on a component still wins.

## What themeDefaults accepts

### themeDefaults?: ThemeDefaults

An object with component names as keys and props as values. Your props are added to VaneUI's built-in defaults.

Most components take props directly. [Components with parts](/docs/customization/theming-overview#available-component-themes), such as `button`, `card`, `checkbox` or `modal`, take one more level: `main`, `input`, `content` and so on.

```tsx
<ThemeProvider themeDefaults={{
  button: { main: { md: true, filled: true } }, // nested under `main`
  badge: { success: true },
  card: { main: { secondary: true } },          // nested under `main`
  checkbox: { input: { lg: true, success: true } }, // Checkbox box nests under `input`
  text: { sm: true },
}}>
  <App />
</ThemeProvider>
```

## Setting component defaults

### Basic defaults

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

`IconButton` has its own key, `iconButton`, so defaults for `button` do not reach it. Set both when they should match. `ModalCloseButton` ignores a `filled` default for buttons and takes its size from the `Modal`.

### One size across a form

Make every button, field and badge in one area the same size:

```tsx
import { ThemeProvider, Button, Card, Badge, Input, Label } from '@vaneui/ui';

function SignUpForm() {
  return (
    <ThemeProvider themeDefaults={{
      button: { main: { md: true } },
      input: { md: true },
      badge: { md: true }
    }}>
      <Card>
        <Badge>Free plan</Badge>
        <Label>
          Email
          <Input type="email" placeholder="you@example.com" />
        </Label>
        <Button filled>Create account</Button>
      </Card>
    </ThemeProvider>
  );
}
```

## Available boolean props

| Group | Props |
|-------|-------|
| Size | `xs`, `sm`, `md`, `lg`, `xl` |
| Appearance | `primary`, `accent`, `secondary`, `tertiary`, `success`, `danger`, `warning`, `info`, `inheritAppearance` |
| Variant | `filled`, `outline`, `ghost` (no background or border until hover) |
| Shape | `squircle`, `rounded`, `pill`, `sharp` |
| Font | `fontSans`, `fontSerif`, `fontMono`, `fontHeading`, `fontThin`, `fontExtralight`, `fontLight`, `fontNormal`, `fontMedium`, `fontSemibold`, `fontBold`, `fontExtrabold`, `fontBlack` |
| Text style | `italic`, `underline`, `lineThrough`, `noUnderline`, `uppercase`, `lowercase`, `capitalize` |
| Letter spacing | `trackingTighter`, `trackingTight`, `trackingNormal`, `trackingWide`, `trackingWider`, `trackingWidest` |
| Truncation | `truncate`, `lineClamp2`, `lineClamp3`, `lineClamp4`, `lineClamp5`, `noTruncate` |
| Display and direction | `flex`, `inlineFlex`, `block`, `inline`, `grid`, `hidden`, `row`, `column`, `rowReverse`, `columnReverse`, `flexWrap`, `flexNowrap` |
| Alignment | `itemsStart`, `itemsCenter`, `itemsEnd`, `itemsStretch`, `itemsBaseline`, `justifyStart`, `justifyCenter`, `justifyEnd`, `justifyBetween`, `justifyAround`, `justifyEvenly` |
| Spacing | `gap`, `noGap`, `padding`, `noPadding` |
| Borders and effects | `border`, `noBorder`, `borderT`, `borderB`, `borderL`, `borderR`, `borderX`, `borderY`, `insetRing`, `noInsetRing`, `shadow`, `noShadow`, `transparent` |
| Width and height | `wFull`, `wFit`, `wAuto`, `wScreen`, `hFull`, `hFit`, `hAuto`, `hScreen` |
| Cursor | `cursorPointer`, `cursorDefault`, `cursorNotAllowed`, `cursorNone`, `cursorText`, `cursorMove`, `cursorWait` |
| Position | `relative`, `absolute`, `fixed`, `sticky`, `static` |
| Responsive | `mobileStack`, `tabletStack`, `laptopStack`, `mobileHide`, `tabletHide`, `laptopHide`, `mobileShow`, `tabletShow`, `laptopShow`, `mobileWFull`, `tabletWFull`, `laptopWFull`, `responsiveSizing` |
| Other | `transition`, `noTransition`, `focusVisible`, `noFocusVisible`, `inheritSize`, `inheritColor`, `inheritBg`, `inheritBorder`, `horizontal`, `vertical`, `listDisc`, `listDecimal` |

A component ignores a prop it does not support. Its own page lists the props it takes. The table holds the common ones. [Common Props](/docs/reference/common-props) lists more, such as alignment of text, margin and overflow.

## Override priority

When two sources set the same kind of prop, the one higher in this list wins:

### Priority order

1. **Props on the component**
2. **A size set on the parent** `Field`, `Label`, `RadioGroup`, `AvatarGroup`, `SegmentedControl` or `Accordion`, for the parts inside it
3. **`themeDefaults` from the closest `ThemeProvider`**
4. **`themeDefaults` from outer `ThemeProvider`s**
5. **VaneUI's built-in defaults**

So `<Field xs>` keeps its `Input` extra small, even under a provider that makes inputs large.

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

Layout components take defaults the same way:

```tsx
import { ThemeProvider, Container, Section, Card, Col, Title, Text } from '@vaneui/ui';

function LayoutDefaults() {
  return (
    <ThemeProvider themeDefaults={{
      section: { secondary: true },
      container: { lg: true },
      card: { main: { shadow: true } },
      col: { sm: true },                // tighter gap than default
    }}>
      <Section>
        <Container>
          <Card>
            <Col>
              <Title>Billing</Title>
              <Text>Your next invoice is due on 1 May.</Text>
            </Col>
          </Card>
        </Container>
      </Section>
    </ThemeProvider>
  );
}
```

## Dynamic defaults

### Runtime default changes

`themeDefaults` can depend on state, such as a user's compact mode setting:

```tsx
import { useState } from 'react';
import { ThemeProvider, Button } from '@vaneui/ui';

function DynamicDefaults() {
  const [isCompactMode, setIsCompactMode] = useState(false);

  const themeDefaults = isCompactMode
    ? {
        button: { main: { xs: true } },
        card: { main: { sm: true } },
        text: { sm: true }
      }
    : {
        button: { main: { lg: true } },
        card: { main: { lg: true } },
        text: { lg: true }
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

Use one provider per area of your app:

```tsx
import { ThemeProvider } from '@vaneui/ui';

function ContextualDefaults() {
  return (
    <>
      {/* Admin area: quieter buttons */}
      <ThemeProvider themeDefaults={{
        button: { main: { secondary: true } }
      }}>
        <AdminPanel />
      </ThemeProvider>

      {/* User area: larger, filled buttons */}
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

The same works for the sections of one page:

```tsx
import { ThemeProvider } from '@vaneui/ui';

function MultiSectionApp() {
  return (
    <>
      {/* Hero section: large */}
      <ThemeProvider themeDefaults={{
        button: { main: { xl: true, filled: true } },
        title: { xl: true }
      }}>
        <HeroSection />
      </ThemeProvider>

      {/* Content section: medium */}
      <ThemeProvider themeDefaults={{
        button: { main: { md: true } },
        text: { sm: true }
      }}>
        <ContentSection />
      </ThemeProvider>

      {/* Footer: compact */}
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

Set only the defaults that differ from the built-in ones.

**Built-in defaults you don't need to set:**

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
- **Alert**: `md`, `primary` (a gray strip), `outline`, `squircle`
- **Table**: `sm`, `primary`, `outline`
- **Link**: `md`, `underline`, `fontSans`, `cursorPointer`, `inheritSize`, `wFit`, `focusVisible` (link color by default; no appearance or variant default)
- **NavLink**: `sm`, `primary`, `outline`, `squircle`, `wFull`, `textStart`, `focusVisible`
- **MenuItem**: `sm`, `primary`, `outline`, `squircle`, `wFull`, `textStart`, `focusVisible`
- **Typography** (`Text`, `Title`, `SectionTitle`, `PageTitle`, `Blockquote`): `md`, `inheritAppearance` (not `primary`), `outline`
- **Icon**: `md`, `inlineFlex`, `itemsCenter`, `justifyCenter`, `outline`, `squircle`, `noPadding`, `noBorder`, `noInsetRing`, `noShadow`, `noShrink`, `noTransition`, `wFit`
- **Modal** content: `md`, `wFull`, `flex`, `column`, `squircle`, `shadow`, `primary`, `outline`
- **Popup**: `md`, `flex`, `column`, `padding`, `gap`, `squircle`, `shadow`, `border`, `primary`, `outline`

`Badge`, `Card`, `Chip`, `Code`, `Row`, `Col` and `Stack` render a link when given `href`. They then show a focus ring, which `noFocusVisible` turns off.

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

### Bring back round corners, bolder labels or dark checkboxes

To replace a built-in default, set the old one to `false` and the new one to `true`:

| You want | Add to `themeDefaults` |
|----------|------------------------|
| Plain round corners on buttons | `button: { main: { squircle: false, rounded: true } }` |
| Semibold button labels | `button: { main: { fontMedium: false, fontSemibold: true } }` |
| Semibold badge labels | `badge: { fontMedium: false, fontSemibold: true }` |
| Black (white in dark mode) instead of blue checkboxes | `checkbox: { input: { accent: false, primary: true }, wrapper: { accent: false, primary: true } }` |

The last row works for `radio` and `switch` too. To change the accent color itself, such as to rose, set [`--seed-accent`](/docs/customization/css-variables#seed-colors) in your CSS: `--seed-accent: #f43f5e` on `:root`.

### Consistent defaults

Keep your app's defaults in one typed object:

```tsx
import { ThemeProvider, type ThemeDefaults } from '@vaneui/ui';

const designSystemDefaults: ThemeDefaults = {
  // Interactive elements
  button: { main: { md: true, filled: true } }, // change sm→md, outline→filled
  link: { info: true },

  // Informational elements
  badge: { md: true },

  // Layout elements
  card: { main: { shadow: true } }, // add shadow (not default)
  section: { lg: true }             // larger spacing
};

<ThemeProvider themeDefaults={designSystemDefaults}>
  <App />
</ThemeProvider>
```

### Logical groupings

Split a long object into groups and spread them together:

```tsx
import { ThemeProvider, type ThemeDefaults } from '@vaneui/ui';

const interactiveDefaults: ThemeDefaults = {
  button: { main: { filled: true } },
  link: { info: true }
};

const informationalDefaults: ThemeDefaults = {
  badge: { md: true },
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
