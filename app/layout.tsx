import { Plus_Jakarta_Sans, DM_Serif_Display, JetBrains_Mono } from 'next/font/google';
import './globals.css';
// The site frame's styles, on every page. Loaded here and not only by the layouts that use them:
// Next.js preloads the stylesheet of the root not-found page (which shows the site header) on every
// page, so a block preview, which has no site header, preloaded it and never used it.
import './landing/landing.css';
// The blueprint drawings' styles, here for the same reason: pages that link to the landing or the
// docs preloaded them and never used them.
import './blueprint/blueprint.css';
// The visual token reference's layout (the palette, token rows, type specimen), for the same reason
import './docs/reference/reference.css';
import React from 'react';
import ThemeWrapper from "./themeWrapper";
import { SiteAnalytics } from "./components/SiteAnalytics";
import { Metadata, Viewport } from "next";
import { BASE_OPEN_GRAPH } from "./constants"

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-plus-jakarta-sans',
})

const dmSerifDisplay = DM_Serif_Display({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-dm-serif-display',
})

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
})

const SITE_TITLE = 'VaneUI: React Component Library for Tailwind CSS v4';
const SITE_DESCRIPTION = 'React component library with a boolean props API, built on Tailwind CSS v4. Write <Button primary lg filled> instead of variant strings.';

// Vercel preview deployments should not be indexed; production is fine.
// Falls back to allowing indexation everywhere else (self-host, local
// preview via `next start`).
const shouldNoIndex = process.env.VERCEL_ENV === 'preview';

export const metadata: Metadata = {
  metadataBase: new URL('https://vaneui.com'),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: 'VaneUI',
  keywords: ['react', 'ui', 'components', 'tailwind', 'tailwindcss', 'typescript', 'vaneui', 'design system'],
  authors: [{ name: 'VaneUI' }],
  creator: 'VaneUI',
  publisher: 'VaneUI',
  ...(shouldNoIndex
    ? { robots: { index: false, follow: false } }
    : {}),
  openGraph: {
    ...BASE_OPEN_GRAPH,
    type: 'website',
    url: '/',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    // og:image comes from app/opengraph-image.tsx
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    // twitter:image falls back to the og:image from app/opengraph-image.tsx
  },
  // NOTE: no `alternates.canonical` here. A static canonical on the root layout
  // is inherited by every page that does not override `alternates`, which would
  // point non-overriding routes (e.g. /docs) at the homepage. Each page sets its
  // own self-referential canonical instead.
};

export const viewport: Viewport = {
  // The page background in each scheme: white, and VaneUI's dark --color-bg-primary (gray-950)
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#030712' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({children}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
    <head>
      {/* sets data-theme before first paint so dark visitors never see a light flash */}
      <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){}` }}/>
      <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96"/>
      <link rel="icon" type="image/svg+xml" href="/favicon.svg"/>
      <link rel="shortcut icon" href="/favicon.ico"/>
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"/>
      <link rel="manifest" href="/site.webmanifest"/>
    </head>
    <body className={`${plusJakartaSans.variable} ${dmSerifDisplay.variable} ${jetBrainsMono.variable} font-sans min-w-xs`}>
    <ThemeWrapper>
      {children}
    </ThemeWrapper>
    <SiteAnalytics/>
    </body>
    </html>
  );
}
