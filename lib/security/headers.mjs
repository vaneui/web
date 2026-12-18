// Security headers sent with every response; next.config.mjs adds them to all routes.
// Plain ESM with JSDoc types, so next.config.mjs and the tests import the same file.
//
// The Content-Security-Policy names every origin the site loads from:
// - Ahrefs Web Analytics: its script and the events it sends (app/components/SiteAnalytics.tsx).
// - Vercel Web Analytics is served from the site itself (/_vercel/insights), so 'self' covers it.
// - Fonts (next/font), images, the search index and the block previews are all on the site.
// - Images from any https host: docs demos load placeholder images from another host, and the
//   playground and the Markdown editor show whatever image URL a visitor writes.
//
// Two allowances keep the policy working with how the site is built:
// - 'unsafe-inline' in script-src: pages are prerendered and served from the CDN, and each one
//   carries inline scripts (the Next.js page data, the theme script in app/layout.tsx, JSON-LD).
//   A nonce would need a server render on every request, and hashes differ on every page.
// - 'unsafe-eval' in script-src: the playground runs the visitor's code with `new Function`
//   (app/playground/compile.ts). A page keeps the policy of the first page it loaded through
//   client-side navigation, so every page needs it, not only /playground.

/** Origins of Ahrefs Web Analytics: the script and the endpoint it posts page views to */
export const AHREFS_ANALYTICS = 'https://analytics.ahrefs.com';

/**
 * The Vercel Toolbar on preview deployments (vercel.live), with the hosts Vercel's toolbar docs
 * list for a Content-Security-Policy. Production visitors never get the toolbar, so these stay
 * out of the production policy.
 */
const VERCEL_TOOLBAR = {
  'script-src': ['https://vercel.live'],
  'style-src': ['https://vercel.live'],
  'img-src': ['https://vercel.live', 'https://vercel.com'],
  'font-src': ['https://vercel.live', 'https://assets.vercel.com'],
  'connect-src': ['https://vercel.live', 'wss://ws-us3.pusher.com'],
  'frame-src': ['https://vercel.live'],
};

/**
 * `next dev` only: the hot reload socket, and Vercel Analytics, which loads its debug script
 * from Vercel's CDN in development.
 */
const DEV_SERVER = {
  'script-src': ['https://va.vercel-scripts.com'],
  'connect-src': ['ws:'],
};

/**
 * @typedef {object} PolicyOptions
 * @property {boolean} [dev] `next dev`
 * @property {boolean} [preview] a Vercel preview deployment
 */

/**
 * The Content-Security-Policy as directive name to source list
 * @param {PolicyOptions} [options]
 * @returns {Record<string, string[]>}
 */
export function cspDirectives({ dev = false, preview = false } = {}) {
  /** @type {Record<string, string[]>} */
  const directives = {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'", AHREFS_ANALYTICS],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:', 'https:'],
    'font-src': ["'self'"],
    'connect-src': ["'self'", AHREFS_ANALYTICS],
    // The blocks gallery shows each block in an iframe of its own preview page
    'frame-src': ["'self'"],
    'frame-ancestors': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
  };
  for (const extra of [preview && VERCEL_TOOLBAR, dev && DEV_SERVER]) {
    if (!extra) continue;
    for (const [name, sources] of Object.entries(extra)) {
      directives[name] = [...new Set([...directives[name], ...sources])];
    }
  }
  return directives;
}

/**
 * The Content-Security-Policy header value
 * @param {PolicyOptions} [options]
 */
export function contentSecurityPolicy(options) {
  return Object.entries(cspDirectives(options))
    .map(([name, sources]) => `${name} ${sources.join(' ')}`)
    .join('; ');
}

/**
 * Every security header, in the shape of a `headers()` entry in next.config.mjs.
 * HSTS is not here: Vercel sends it on every response of the custom domain.
 * @param {PolicyOptions} [options]
 * @returns {{ key: string, value: string }[]}
 */
export function securityHeaders(options) {
  return [
    { key: 'Content-Security-Policy', value: contentSecurityPolicy(options) },
    // For browsers without frame-ancestors; the block previews are framed by the site itself
    { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    // Features the site never uses; the copy buttons need clipboard-write, which stays allowed.
    // Only features browsers still know: Chrome 160 logs a warning on every page for an unknown
    // one (browsing-topics, the retired Topics API, was listed here until then).
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  ];
}
