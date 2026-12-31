This guide sets up VaneUI in a Vite project that uses React, TypeScript and Tailwind CSS v4. It covers five pieces: the Tailwind CSS plugin, the CSS entry, ThemeProvider, an inline dark-mode script, and client-side links with React Router.

## Create a Vite app and install VaneUI

Start from the React TypeScript template, then add VaneUI and the Tailwind CSS plugin for Vite:

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install
npm install @vaneui/ui
npm install -D tailwindcss @tailwindcss/vite
```

## Add the Tailwind CSS plugin to the Vite config

Add `tailwindcss()` to the `plugins` array in `vite.config.ts`:

```ts
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

## Import the VaneUI styles in the CSS entry

Replace the contents of `src/index.css`, the stylesheet `src/main.tsx` imports:

```css
@import "tailwindcss";
@import "@vaneui/ui/tokens";
@import "@vaneui/ui/vars";
@source "../node_modules/@vaneui/ui";
```

The `@source` line lets Tailwind find the classes VaneUI components use, and its path is relative to the CSS file. The `tokens` import registers the `mobile`, `tablet` and `desktop` breakpoints. Without it, responsive props such as `mobileStack` produce no CSS. The template's `src/App.css` is not needed anymore: delete it together with the line that imports it.

### The prebuilt stylesheet as the only CSS

A project without Tailwind CSS skips the plugin and puts one line in `src/index.css`:

```css
@import "@vaneui/ui/css";
```

[Installation](/docs/getting-started/installation) compares the two setups.

## Wrap the app in ThemeProvider

Render `ThemeProvider` around the app in `src/main.tsx`:

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@vaneui/ui'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
```

A Vite app renders in the browser only, so `themeDefaults`, `extraClasses` and `themeOverride` can all be passed here. Then replace `src/App.tsx` with a first screen:

```tsx
import { Button, Card, Container, Row, Section, Text, Title } from '@vaneui/ui'

export default function App() {
  return (
    <Container>
      <Section>
        <Card>
          <Title>VaneUI on Vite</Title>
          <Text>Boolean props set the size, color and layout.</Text>
          <Row mobileStack itemsStretch>
            <Button filled mobileWFull>Save</Button>
            <Button secondary mobileWFull>Cancel</Button>
          </Row>
        </Card>
      </Section>
    </Container>
  )
}
```

`npm run dev` shows a bordered card with two buttons. Below 768px the buttons stack, which confirms that the `tokens` import is in place.

## Dark mode without a flash

VaneUI switches to dark colors when `<html>` has `data-theme="dark"`. To follow the system setting with no script, write `<html data-theme="system">` in `index.html`: the page is dark while the system prefers dark, with no flash.

When visitors can also pick a theme, set the attribute with a script in the `<head>` of `index.html`. It runs before the first paint and falls back to `system`:

```html
<script>
  try {
    document.documentElement.dataset.theme = localStorage.getItem('theme') || 'system';
  } catch (e) {}
</script>
```

To switch themes, a toggle sets `document.documentElement.dataset.theme` to `dark`, `light` or `system` and saves the choice to `localStorage` under `theme`, the key the script reads. [Dark Mode](/docs/customization/dark-mode) covers the color tokens.

## Client-side links with React Router

Button, Card and NavLink render an `<a>` when you pass `href`, and the `as` prop swaps that element for a router link. Set up the router first:

1. Run `npm install react-router`.
2. In `src/main.tsx`, import `BrowserRouter` from `react-router` and put it around `<App />`, inside `ThemeProvider`:

```tsx
import { BrowserRouter } from 'react-router'

// inside createRoot(...).render()
<ThemeProvider>
  <BrowserRouter>
    <App />
  </BrowserRouter>
</ThemeProvider>
```

React Router's `Link` takes `to` where VaneUI passes `href`, so add this small wrapper:

```tsx
// src/RouterLink.tsx
import { forwardRef } from 'react'
import { Link, type LinkProps } from 'react-router'

type RouterLinkProps = Omit<LinkProps, 'to'> & { href: string }

export const RouterLink = forwardRef<HTMLAnchorElement, RouterLinkProps>(
  ({ href, ...props }, ref) => <Link ref={ref} to={href} {...props} />,
)
```

Pass the wrapper to `as`. The component keeps its VaneUI styling and navigates without a page load:

```tsx
import { useLocation } from 'react-router'
import { Button, NavLink } from '@vaneui/ui'
import { RouterLink } from './RouterLink'

export function Nav() {
  const { pathname } = useLocation()

  return (
    <>
      <NavLink href="/profile" as={RouterLink} active={pathname === '/profile'}>
        Profile
      </NavLink>
      <Button href="/settings" as={RouterLink}>Settings</Button>
    </>
  )
}
```

`active` marks the current page on a NavLink and sets `aria-current="page"`.
