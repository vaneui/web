Using Next.js or Vite? Follow the [Next.js](/docs/getting-started/nextjs) or [Vite](/docs/getting-started/vite) page instead: each has every step.

VaneUI is a React component library. You need React 18 or 19. Tailwind CSS is optional: with it, use version 4.

Install the package with your package manager:

```bash
npm install @vaneui/ui
```

```bash
yarn add @vaneui/ui
```

```bash
pnpm add @vaneui/ui
```

## CSS setup

There are two CSS setups, depending on whether your project uses Tailwind CSS. Use one of them, never both.

### Option 1: with Tailwind CSS (recommended)

If your project uses Tailwind CSS v4, VaneUI plugs in directly. Tailwind scans the library and generates the classes its components use, together with your own.

Tailwind CSS v4 runs as a plugin of your build tool, so a project needs the `tailwindcss` package plus one of two plugins. Skip this step if Tailwind already builds your CSS.

For a build that runs PostCSS (Next.js, for example), install `@tailwindcss/postcss`:

```bash
npm install -D tailwindcss @tailwindcss/postcss
```

Then register the plugin in `postcss.config.mjs` at the project root:

```js
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};

export default config;
```

For a Vite project, install `@tailwindcss/vite`:

```bash
npm install -D tailwindcss @tailwindcss/vite
```

Then add it to the `plugins` array in `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

With the plugin in place, add the following to your main CSS file:

```css
@import "tailwindcss";
@import "@vaneui/ui/tokens";
@import "@vaneui/ui/vars";
@source "../node_modules/@vaneui/ui";
```

The four lines load Tailwind, the VaneUI design tokens and component styles, and tell Tailwind to scan the library.

The `@source` path is relative to the CSS file, not to the project root. `../node_modules/@vaneui/ui` fits a file one folder below the root, such as `app/globals.css` or `src/index.css`. From `src/app/globals.css`, write `../../node_modules/@vaneui/ui`. A wrong path does not fail the build, but components render without their layout, spacing and colors.

> Keep the `@vaneui/ui/tokens` import. It registers the `mobile`, `tablet` and `desktop` breakpoints. Without it, responsive props such as `mobileStack` and `tabletHide` do nothing.

### Option 2: without Tailwind CSS

Without Tailwind CSS, add the prebuilt stylesheet to your main CSS file. It needs no configuration:

```css
@import "@vaneui/ui/css";
```

This prebuilt stylesheet holds only the classes VaneUI uses itself, so Tailwind classes in an example, such as `w-48` or `h-40`, need your own Tailwind build (option 1). Without one such a class changes nothing, and the component keeps its own look: use a component prop or the `style` prop.

## ThemeProvider setup

Wrap your application in `ThemeProvider` once, at the root. Components render without it, but your own theme settings only apply inside it.

```tsx
import { ThemeProvider } from '@vaneui/ui';

function Root() {
  return (
    <ThemeProvider>
      <App />
    </ThemeProvider>
  );
}
```

It needs no props for the built-in look. To set app-wide defaults, extra classes or theme overrides, see [Using ThemeProvider](/docs/customization/using-theme-provider).

## Usage

Import components from `@vaneui/ui`:

```tsx
import { Button, Stack } from '@vaneui/ui';

function App() {
  return (
    <Stack>
      <Button filled>Get started</Button>
    </Stack>
  );
}
```

For more, see [Markdown Rendering](/docs/getting-started/markdown), [AI Assistants](/docs/getting-started/ai-assistants) to connect a coding assistant, and [For Designers](/docs/getting-started/for-designers).

## Browser support

The components work in current Chrome, Edge, Firefox and Safari. A few newer browser features, such as squircle corners and sliding highlights, refine the look. A browser without them shows a plainer version. [Browser Support](/docs/reference/browser-support) lists each feature.

## Per-component imports

You can also import a component from its own path:

```tsx
import { Button } from '@vaneui/ui/button';
import { Card } from '@vaneui/ui/card';
import { useTheme } from '@vaneui/ui/theme';
```

This is optional. If your bundler does not remove all unused exports and you use only a few components, it can make the bundle smaller.

The path is the component's name in camelCase, such as `@vaneui/ui/navLink` or `@vaneui/ui/segmentedControl`. Most parts share the path of their component: `CardHeader` is in `@vaneui/ui/card`. `Grid2` to `Grid6` are in `@vaneui/ui/grid`.
