import { Plus_Jakarta_Sans, DM_Serif_Display, JetBrains_Mono } from 'next/font/google';
import './globals.css';
// Here, because Next.js preloads the not-found page's stylesheet everywhere, also where nothing used it.
import './landing/landing.css';
// Here for the same reason: pages that link to the landing or the docs preloaded them.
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

// Only production is indexed on Vercel. Elsewhere (self-hosted, local) indexing stays on.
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
  // No `alternates.canonical`: a page without its own would inherit it and point at the homepage.
};

export const viewport: Viewport = {
  // The page background in each scheme: white, and VaneUI's dark --color-bg-primary (neutral-950)
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  width: 'device-width',
  initialScale: 1,
};

/** The chosen theme, else the system's. Only the read is caught: a browser that blocks storage still has a system. */
const THEME_SCRIPT = `var t;try{t=localStorage.getItem('theme')}catch(e){}
document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')`;

export default function RootLayout({children}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
    <head>
      {/* sets data-theme before first paint so dark visitors never see a light flash */}
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}/>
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
