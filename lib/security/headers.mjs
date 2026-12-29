// 'unsafe-inline': pages are prerendered and hold inline scripts, and a nonce would need a render per request.

/** Origins of Ahrefs Web Analytics: the script and the endpoint it posts page views to */
export const AHREFS_ANALYTICS = 'https://analytics.ahrefs.com';

/** Preview deployments only: the hosts Vercel's toolbar docs list. They stay out of the production policy. */
const VERCEL_TOOLBAR = {
  'script-src': ['https://vercel.live'],
  'style-src': ['https://vercel.live'],
  'img-src': ['https://vercel.live', 'https://vercel.com'],
  'font-src': ['https://vercel.live', 'https://assets.vercel.com'],
  'connect-src': ['https://vercel.live', 'wss://ws-us3.pusher.com'],
  'frame-src': ['https://vercel.live'],
};

/** `next dev` only: the hot reload socket, and the debug script of Vercel Analytics. */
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
    // 'unsafe-eval' on every page: /playground needs it, and a visit to it keeps the first page's policy
    'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'", AHREFS_ANALYTICS],
    'style-src': ["'self'", "'unsafe-inline'"],
    // Any https host: the playground and the Markdown editor show whatever image a visitor names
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
 * As a `headers()` entry of next.config.mjs. HSTS is not here: Vercel sends it.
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
    // clipboard-write stays allowed for the copy buttons. Only features browsers know: Chrome warns about others.
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  ];
}
