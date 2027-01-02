This guide sets up VaneUI in a Next.js project that uses the App Router and Tailwind CSS v4. You add the styles, the root layout and a first page, then dark mode and links.

## Create a Next.js app with Tailwind CSS

Start from a Next.js app with Tailwind CSS, then add VaneUI:

```bash
npx create-next-app@latest my-app --typescript --tailwind --app
cd my-app
npm install @vaneui/ui
```

For an existing app without Tailwind CSS, install it with `npm install -D tailwindcss @tailwindcss/postcss` and add `"@tailwindcss/postcss": {}` to the plugins in `postcss.config.mjs`.

## Import the VaneUI styles

Replace the contents of `app/globals.css`:

```css
@import "tailwindcss";
@import "@vaneui/ui/tokens";
@import "@vaneui/ui/vars";
@source "../node_modules/@vaneui/ui";
```

The `@source` line lets Tailwind find the classes VaneUI components use. Its path is relative to the CSS file. If your app has a `src` folder, the file is `src/app/globals.css` and the line needs one more step up:

```css
@source "../../node_modules/@vaneui/ui";
```

A wrong path gives no error. Parts of the look go missing instead, such as the layouts for phones. To check yours, make the browser window narrow: a `Row` with `mobileStack` should turn into a column.

See [Installation](/docs/getting-started/installation) for the prebuilt stylesheet if you don't use Tailwind CSS.

## Wrap the root layout in ThemeProvider

VaneUI components ship with the `'use client'` directive, so a Server Component such as the root layout can render them directly:

```tsx
// app/layout.tsx
import { ThemeProvider } from '@vaneui/ui';
import './globals.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

You can set app-wide defaults here, for example `<ThemeProvider themeDefaults={{ button: { main: { pill: true } } }}>`. Only `themeOverride` needs [its own file](#theme-override-in-a-client-file), because it takes a function.

## Show a first page

Replace `app/page.tsx`:

```tsx
// app/page.tsx
import { Button, Card, Container, Row, Section, Text, Title } from '@vaneui/ui';

export default function Home() {
  return (
    <Container>
      <Section>
        <Card>
          <Title>VaneUI on Next.js</Title>
          <Text>Boolean props set the size, color and layout.</Text>
          <Row>
            <Button filled>Save</Button>
            <Button secondary>Cancel</Button>
          </Row>
        </Card>
      </Section>
    </Container>
  );
}
```

`npm run dev` shows a bordered card with two buttons.

## Dark mode without a flash

VaneUI switches to dark colors when `<html>` has `data-theme="dark"`. To follow the system setting with no script, render `<html data-theme="system">`: the page is dark while the system prefers dark, and the server markup already carries the attribute, so there is no flash.

When visitors can also pick a theme, set the attribute before the page paints with a script in the root layout's `<head>`. It reads the saved choice and falls back to `system`:

```tsx
<head>
  <script
    dangerouslySetInnerHTML={{
      __html: `try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'system'}catch(e){}`,
    }}
  />
</head>
```

`suppressHydrationWarning` on `<html>` stops React from warning about the attribute the script adds. To switch themes, a toggle sets `document.documentElement.dataset.theme` to `dark`, `light` or `system` and saves the choice to `localStorage` under `theme`, the key the script reads. [Dark Mode](/docs/customization/dark-mode) covers the color tokens.

## Client-side links with `next/link`

`Button`, `Card`, `NavLink` and `Badge` render an `<a>` when you pass `href`. Pass `as={Link}` to route them through Next.js.

A Server Component cannot pass `next/link` to a VaneUI component directly: the build fails. Add this file once:

```tsx
// app/next-link.tsx
'use client';

import Link from 'next/link';

export default Link;
```

In a Server Component, such as `app/page.tsx`, import `Link` from this file. In a file with `'use client'`, import it from `next/link`.

```tsx
// app/page.tsx
import { Button } from '@vaneui/ui';
import Link from './next-link';

export default function Home() {
  return <Button href="/docs" as={Link}>Documentation</Button>;
}
```

## Theme override in a client file

`themeOverride` takes a function, and a Server Component can't pass a function to a client component. Put it in a client file:

```tsx
// app/theme-provider.tsx
'use client';

import { ThemeProvider, type ThemeProps } from '@vaneui/ui';

const override = (theme: ThemeProps) => {
  theme.button.main.base += ' uppercase';
  return theme;
};

export function AppThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ThemeProvider themeOverride={override}>{children}</ThemeProvider>;
}
```

Then render `AppThemeProvider` in the layout instead of `ThemeProvider`. [Override a Theme](/docs/customization/theme-and-override) explains what the function can change.
