Install VaneUI, a React component library built with TypeScript and Tailwind CSS, using your preferred package manager:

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

There are two CSS setups, depending on whether your project uses Tailwind CSS. Use one of them, not both: `@vaneui/ui/css` (Option 2) already contains everything in `@vaneui/ui/vars` (Option 1), so a project that imports both ships the variables and component rules twice.

### Option 1: with Tailwind CSS (recommended)

If your project uses Tailwind CSS v4, VaneUI plugs in directly. Tailwind scans VaneUI components and generates only the CSS classes you use.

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

This setup:
- Imports Tailwind CSS base styles
- Imports VaneUI theme tokens (registers custom breakpoints and design tokens with Tailwind)
- Imports VaneUI CSS variables and component rules
- Tells Tailwind to scan VaneUI components for class generation

The `@source` path is relative to the CSS file that contains it, not to the project root. `../node_modules/@vaneui/ui` fits a stylesheet one folder below the root, such as `app/globals.css` or `src/index.css`. From `src/app/globals.css`, write `../../node_modules/@vaneui/ui`. A wrong path does not fail the build: Tailwind finds no VaneUI files and does not generate the utility classes the components use, so they render without their layout, spacing and colors.

> The `@vaneui/ui/tokens` import is required for responsive props like `mobileStack`, `tabletHide`, and responsive typography to work. It registers VaneUI's custom breakpoints (`mobile`, `tablet`, `desktop`) with your project's Tailwind CSS instance.

### Option 2: without Tailwind CSS

If your project doesn't use Tailwind CSS, you can import VaneUI's pre-built CSS bundle which includes all component styles.

Add the following to your main CSS file:

```css
@import "@vaneui/ui/css";
```

This setup:
- Imports the complete pre-built VaneUI stylesheet (component styles and CSS variables in one file)
- Works without any Tailwind configuration

Do not add `@import "@vaneui/ui/vars"` next to it. The pre-built file already contains the variables and component rules.

The pre-built stylesheet is compiled for VaneUI's own components. It does not contain Tailwind's full utility set. A Tailwind class passed through `className` or `extraClasses` has no effect unless a component uses the same class, and most (`max-w-md`, `p-6`, `size-8`, `ms-auto`, `z-40`) are not. In this stylesheet, a bare `transition` class runs on the components' `--transition-duration` and `--transition-timing`. For arbitrary utilities, use Option 1 or the `style` prop.

## ThemeProvider setup

Wrap your application in `ThemeProvider`. Without it, each component falls back to its own built-in default theme, but `themeDefaults`, `extraClasses`, and `themeOverride` only apply inside a provider. Place it once at the root, above every VaneUI component.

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

`ThemeProvider` needs no props to apply the built-in defaults. To set application-wide defaults, extra classes, or theme overrides, see [Using ThemeProvider](/docs/customization/using-theme-provider).

For a Next.js App Router project, see [Next.js](/docs/getting-started/nextjs), and for a Vite project, see [Vite](/docs/getting-started/vite). To render Markdown with VaneUI components, see [Markdown Rendering](/docs/getting-started/markdown). To connect an AI coding assistant through the MCP server, llms.txt or the Markdown copy of each page, see [AI Assistants](/docs/getting-started/ai-assistants). To design screens for VaneUI without code, see [For Designers](/docs/getting-started/for-designers).

## Usage

Start using VaneUI components in your React application:

```tsx
import { Button, Stack } from '@vaneui/ui';

function App() {
  return (
    <Stack>
      <Button primary>Get Started</Button>
    </Stack>
  );
}
```

## Browser support

The components work in every evergreen browser: current Chrome, Edge, Firefox and Safari. A few newer browser features, such as squircle corners and sliding highlights, refine the look, and a browser without them shows a plainer version. [Browser Support](/docs/reference/browser-support) lists each feature, the versions that have it and what the others get.

## Per-component imports

You can also import a component from its own path:

```tsx
import { Button } from '@vaneui/ui/button';
import { Card } from '@vaneui/ui/card';
import { useTheme } from '@vaneui/ui/theme';
```

This is optional, and importing from `@vaneui/ui` works the same way. If your bundler does not remove all unused exports and you use only a few components, per-component imports can make the bundle smaller.

Available subpath imports include: `@vaneui/ui/button`, `@vaneui/ui/iconButton`, `@vaneui/ui/icon`, `@vaneui/ui/badge`, `@vaneui/ui/card`, `@vaneui/ui/checkbox`, `@vaneui/ui/chip`, `@vaneui/ui/code`, `@vaneui/ui/divider`, `@vaneui/ui/img`, `@vaneui/ui/input`, `@vaneui/ui/kbd`, `@vaneui/ui/label`, `@vaneui/ui/mark`, `@vaneui/ui/menu`, `@vaneui/ui/modal`, `@vaneui/ui/navLink`, `@vaneui/ui/overlay`, `@vaneui/ui/popup`, `@vaneui/ui/section`, `@vaneui/ui/container`, `@vaneui/ui/row`, `@vaneui/ui/col`, `@vaneui/ui/stack`, `@vaneui/ui/grid`, `@vaneui/ui/typography`, `@vaneui/ui/layout`, `@vaneui/ui/theme`, `@vaneui/ui/props`.

`@vaneui/ui` 1.6.0 adds `@vaneui/ui/alert`, `@vaneui/ui/field`, `@vaneui/ui/progress`, `@vaneui/ui/radio`, `@vaneui/ui/select`, `@vaneui/ui/spinner`, `@vaneui/ui/switch`, `@vaneui/ui/textarea` and `@vaneui/ui/tooltip`.
