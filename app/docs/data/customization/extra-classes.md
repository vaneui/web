The `extraClasses` prop of [ThemeProvider](/docs/customization/using-theme-provider) adds your own CSS classes to components when a given prop is on. Use it to give every `danger` button, or every large one, the same extra style.

## How extraClasses keys are written

### extraClasses?: ThemeExtraClasses

Name the component, then the prop, then the classes: `badge: { success: 'ring-2' }`. Button, Card and other components with parts take one more level: `button: { main: { primary: '…' } }`. The [themeDefaults guide](/docs/customization/using-theme-provider#setting-default-props) lists them.

The classes need CSS from your own Tailwind build or stylesheet. The prebuilt `@vaneui/ui/css` holds only the classes that VaneUI's own components use. See [Installation](/docs/getting-started/installation#css-setup).

## Basic usage

### Adding classes based on props

The classes apply whenever the prop is on, also when it is a default such as `primary` on Button:

```tsx
import { ThemeProvider, Button, Badge } from '@vaneui/ui';

function App() {
  return (
    <ThemeProvider extraClasses={{
      button: {
        main: {
          primary: 'shadow-lg hover:shadow-xl',
          danger: 'ring-2 ring-red-300',
        },
      },
      badge: {
        success: 'ring-2 ring-green-200',
      },
    }}>
      <Button>Button with shadow</Button>
      <Button danger>Danger button with a ring</Button>
      <Badge success>Badge with ring</Badge>
    </ThemeProvider>
  );
}
```

### Size-based classes

Add classes to one size:

```tsx demo
<ThemeProvider extraClasses={{
  button: {
    main: {
      lg: 'font-bold',
      xl: 'font-extrabold',
    },
  },
}}>
  <Button lg>Large bold button</Button>
</ThemeProvider>
```

## Animation and effects

### Hover and transition effects

Add hover and press effects. A Button already animates its shadow and transforms such as scaling, so add only the effect:

```tsx demo
<ThemeProvider extraClasses={{
  button: {
    main: {
      primary: 'hover:scale-105 active:scale-95',
    },
  },
  card: {
    main: {
      primary: 'hover:shadow-xl transition-shadow duration-300',
    },
  },
}}>
  <Button>Scalable Button</Button>
  <Card>Hoverable Card</Card>
</ThemeProvider>
```

### Attention-grabbing effects

To make destructive actions stand out, give every `danger` button a ring. Avoid effects that loop forever, as the [motion guide](/docs/foundations/motion) explains.

```tsx demo
<ThemeProvider extraClasses={{
  button: {
    main: {
      danger: 'ring-2 ring-red-300',
    },
  },
}}>
  <Button danger>Delete project</Button>
  <Button danger filled>Delete account</Button>
</ThemeProvider>
```

## Combining multiple props

When several props are on, all their classes are added:

```tsx demo
<ThemeProvider extraClasses={{
  button: {
    main: {
      primary: 'shadow-lg',
      lg: 'font-bold',
      filled: 'border-2',
    },
  },
}}>
  {/* Gets all three: shadow-lg + font-bold + border-2 */}
  <Button lg filled>Combined Styles</Button>
</ThemeProvider>
```

## Conditional extra classes

### Dynamic class application

Change the classes with your app's state. This example rings the buttons in a preview mode:

```tsx
import { useState } from 'react';
import { ThemeProvider, Button, type ThemeExtraClasses } from '@vaneui/ui';

function PreviewMode() {
  const [isPreview, setIsPreview] = useState(false);

  const extraClasses: ThemeExtraClasses = isPreview
    ? {
        button: {
          main: {
            primary: 'ring-2 ring-blue-500',
            danger: 'ring-2 ring-blue-500',
          },
        },
      }
    : {};

  return (
    <ThemeProvider extraClasses={extraClasses}>
      <Button aria-pressed={isPreview} onClick={() => setIsPreview(!isPreview)}>
        Preview mode
      </Button>
      <Button>Save</Button>
      <Button danger>Delete</Button>
    </ThemeProvider>
  );
}
```

## Patterns that keep extraClasses predictable

### Avoid conflicting classes

Padding, gap, font size and corners follow the size prop, set through [CSS variables](/docs/customization/css-variables). Do not override them with classes:

```tsx
// Avoid: fights the size system; padding is set by --py-unit per size
extraClasses: {
  button: { main: { primary: 'p-8' } }
}

// Better: adds effects that complement base styles
extraClasses: {
  button: { main: { primary: 'hover:brightness-110' } }
}
```
