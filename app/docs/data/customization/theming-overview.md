You can change how VaneUI looks in four ways. Start with the first one that covers your case:

| You want to | Use | Where you write it |
|-------------|-----|--------------------|
| Apply your brand color | [`--seed-accent`](/docs/customization/css-variables#seed-colors) | Your CSS |
| Change default props, such as size or variant | [`themeDefaults`](#themedefaults) | On `ThemeProvider` |
| Add CSS classes when a prop is on | [`extraClasses`](#extraclasses) | On `ThemeProvider` |
| Change anything else | [`themeOverride`](#themeoverride) | On `ThemeProvider` |

A `ThemeProvider` wraps part of your app and applies to everything inside it. The rules the built-in defaults follow are in [Design principles](/docs/foundations/principles).

## Changing colors

Colors are CSS variables, not theme fields. To recolor an appearance from one brand color, set a [seed color](/docs/customization/css-variables#seed-colors) such as `--seed-accent`. To change single colors, see [CSS variables](/docs/customization/css-variables).

## ThemeProvider props

### themeDefaults

[Set default prop values](/docs/customization/theme-defaults), so you do not repeat them on every component:

```tsx
import { ThemeProvider, type ThemeDefaults } from '@vaneui/ui';

const defaults: ThemeDefaults = {
  button: {
    main: {
      filled: true, // change variant from outline (built-in) to filled
      lg: true,     // larger than built-in sm
    },
  },
  card: {
    main: { shadow: true }, // add shadow (not a default)
  },
};

<ThemeProvider themeDefaults={defaults}>
  <Button>Large filled button</Button>
  <Card>Card with shadow</Card>
</ThemeProvider>
```

### extraClasses

[Add CSS classes](/docs/customization/extra-classes) to components that have a prop on:

```tsx
import type { ThemeExtraClasses } from '@vaneui/ui';

const extraClasses: ThemeExtraClasses = {
  button: {
    main: {
      primary: 'shadow-lg hover:shadow-xl transition-shadow',
      danger: 'ring-2 ring-red-300',
    },
  },
};

<ThemeProvider extraClasses={extraClasses}>
  <Button>Button with shadow</Button>
  <Button danger>Danger button with a ring</Button>
</ThemeProvider>
```

With the prebuilt `@vaneui/ui/css` stylesheet, a class works only if a VaneUI component uses it too. Your own Tailwind build or your own CSS classes have no such limit.

### themeOverride

A function that [receives the whole theme](/docs/customization/theme-and-override) and returns it changed. Use it for what the options above cannot do, such as adding classes to every instance of a component:

```tsx
<ThemeProvider themeOverride={(theme) => {
  // Modify button base classes
  theme.button.main.base += ' tracking-wide';

  // Modify defaults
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

Choose how a `ThemeProvider` inside another one behaves:

```tsx
// Default: 'merge' - child theme merges with parent
<ThemeProvider themeDefaults={{ button: { main: { lg: true } } }}>
  <ThemeProvider themeDefaults={{ button: { main: { filled: true } } }}>
    {/* Button gets both lg AND filled */}
    <Button>Large Filled</Button>
  </ThemeProvider>
</ThemeProvider>

// 'replace' - child theme replaces parent entirely (resets to defaultTheme + child)
<ThemeProvider themeDefaults={{ button: { main: { lg: true } } }}>
  <ThemeProvider
    themeDefaults={{ button: { main: { sm: true } } }}
    mergeStrategy="replace"
  >
    {/* Button is small only (parent's lg is ignored) */}
    <Button>Small Only</Button>
  </ThemeProvider>
</ThemeProvider>
```

## Accessing the theme

The `useTheme` hook returns the theme in effect where your component is. Use it when your own component should follow the app's theme. This tag is a pill when the app made its buttons pills:

```tsx
import { Chip, useTheme } from '@vaneui/ui';

function FilterTag({ children }: { children: React.ReactNode }) {
  const theme = useTheme();

  // Components with parts keep them by name, such as button.main
  return <Chip pill={theme?.button.main.defaults.pill}>{children}</Chip>;
}
```

## Available component themes

These are the names you use in `themeDefaults`, `extraClasses` and `themeOverride`. A name with parts takes one more level, such as `button.main`.

**Interactive:**
- `iconButton`, `badge`, `icon`, `chip`, `code`, `kbd`, `mark`, `avatar`, `avatarGroup`, `img`, `spinner`, `skeleton`
- `button`: `button.main`, `button.spinner`
- `progress`: `progress.main`, `progress.fill`
- `segmentedControl`: `segmentedControl.main`, `segmentedControl.item`

**Forms:**
- `input`, `label`, `inputErrorIcon`, `inputWrapper`, `inputSection`, `textarea`, `select`, `selectChevron`, `selectWrapper`, `radioGroup`
- `checkbox`: `checkbox.input`, `checkbox.check`, `checkbox.indeterminate`, `checkbox.wrapper`
- `radio`: `radio.input`, `radio.dot`, `radio.wrapper`
- `switch`: `switch.input`, `switch.thumb`, `switch.wrapper`
- `field`: `field.main`, `field.label`, `field.controlRow`, `field.description`, `field.error`

**Layout:**
- `divider`, `container`, `row`, `col`, `stack`, `section`, `alert`
- `grid2`, `grid3`, `grid4`, `grid5`, `grid6`
- `card`: `card.main`, `card.header`, `card.body`, `card.footer`
- `table`: `table.main`, `table.thead`, `table.tbody`, `table.tfoot`, `table.tr`, `table.th`, `table.td`, `table.caption`
- `accordion`: `accordion.main`, `accordion.item`, `accordion.summary`, `accordion.content`, `accordion.chevron`

**Typography:**
- `text`, `title`, `pageTitle`, `sectionTitle`, `blockquote`, `blockquoteCite`, `link`, `list`, `listItem`

**Overlays and navigation:**
- `overlay`, `popup`, `tooltip`
- `modal`: `modal.content`, `modal.overlay`, `modal.header`, `modal.body`, `modal.footer`, `modal.closeButton`
- `menu`: `menu.item`, `menu.popup`, `menu.divider`, `menu.label`
- `navLink`: `navLink.root`, `navLink.label`
- `breadcrumb`: `breadcrumb.main`, `breadcrumb.list`, `breadcrumb.item`, `breadcrumb.separator`

## Color inheritance

A `Button` inside a filled `Card` keeps its own colors, while a `Text` there takes the card's text color. [Variant inheritance](/docs/customization/variant-inheritance) explains which components do which.

## Theme architecture

You do not need this section to customize VaneUI. It explains what the theme object holds, which helps when you write a `themeOverride`. A class mapper is the part of a theme that turns one kind of prop into CSS classes.

### ComponentTheme class

Each component has a `ComponentTheme` object with these fields. The class is internal and not exported.

- **tag**: the HTML element, such as `button` or `div`
- **base**: CSS classes that are always applied
- **themes**: a tree of class mappers
- **defaults**: the default prop values
- **categories**: which groups of props the component accepts

```tsx
// Simplified view of how a component theme is structured
const buttonTheme = new ComponentTheme(
  "button",                           // Default tag
  "vane-button",                      // Base classes (kept minimal)
  {
    size: { px, py, text, gap },      // Size-related themes
    appearance: { bg, text, border }, // Appearance themes
    layout: { radius, border, ring }  // Layout themes
  },
  buttonDefaults,                     // Imported from buttonDefaults.ts
  BUTTON_CATEGORIES                   // Prop categories
);
```

### BaseClassMapper subclasses

A class mapper is a `BaseClassMapper` subclass that turns props into CSS classes:

```tsx
// FontSizeClassMapper returns consumer class for font size
class FontSizeClassMapper extends BaseClassMapper {
  getClasses(extractedKeys) {
    return ["text-(length:--fs)"];  // Consumes --fs CSS variable
  }
}

// SimpleConsumerClassMapper returns classes that consume color variables
class SimpleConsumerClassMapper extends BaseClassMapper {
  getClasses(extractedKeys) {
    if (!extractedKeys.appearance) return [];
    return ["bg-(--bg-color)", "text-(--text-color)"];
  }
}
```

## Data attributes

Components write attributes on their elements, and the stylesheet styles them by these:

```html
<button
  class="vane-button text-(length:--fs) py-(--py) ..."
  data-vane-type="ui"
  data-size="md"
  data-appearance="danger"
  data-variant="filled"
>
  Click me
</button>
```

The `data-size` attribute and the component's class set the [size variables](/docs/customization/css-variables). `data-appearance` and `data-variant` set the colors:

```css
/* Per-component size mapping */
.vane-button[data-size="md"] {
  --fs-unit: 7;
  --py-unit: 2;
}

/* Icon uses a decoupled --icon-size, not --fs */
.vane-icon[data-size="md"] {
  --fs-unit: var(--fs-unit-md);
  --icon-size: calc(var(--spacing) * 5);
  --py-unit: 2;
}

/* The appearance names a set of colors (simplified) */
[data-appearance="danger"] {
  --app-text-filled: var(--color-text-filled-danger);
  --app-bg-filled: var(--color-bg-filled-danger);
}

/* The variant picks which of them to paint */
[data-variant="filled"] {
  --text-color: var(--app-text-filled);
  --bg-color: var(--app-bg-filled);
}
```

## Style resolution flow

1. You write `<Button danger lg filled>Click</Button>`.
2. `Button` reads `theme.button.main` with `useTheme()`.
3. Your props are merged with the defaults and grouped: size `lg`, appearance `danger`, variant `filled`.
4. The class mappers turn each group into CSS classes, merged with `twMerge()`.
5. The element is rendered with those classes and `data-size`, `data-appearance` and `data-variant`.
6. The stylesheet sets the size and color variables, and the browser computes the final styles.
