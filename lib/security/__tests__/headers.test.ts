// The security headers: every route sends them, and the Content-Security-Policy allows each
// outside host the site's own code loads a script, a request or an image from.
// Which hosts a page really loads, and that it loads them without a policy violation, is
// checked in a browser against `next start`; these tests pin the policy that check passed with.
// Run with:
//   npx tsx --test lib/security/__tests__/headers.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'fs';
import { join, relative, resolve } from 'path';

import nextConfig from '../../../next.config.mjs';
import { cspDirectives, contentSecurityPolicy, securityHeaders } from '../headers.mjs';

const ROOT = resolve(__dirname, '../../..');
const SECURITY_KEYS = securityHeaders().map((header) => header.key);

type HeaderRule = { source: string; has?: unknown[]; headers: { key: string; value: string }[] };

async function headerRules(): Promise<HeaderRule[]> {
  return (await nextConfig.headers!()) as HeaderRule[];
}

/** Whether a source list lets the page load `url` (absolute, or relative to the site) */
function allows(sources: string[], url: string): boolean {
  if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) return sources.includes("'self'");
  const { protocol, origin } = new URL(url);
  return sources.includes(origin) || sources.includes(protocol);
}

/** Source files of the site, without the generated demo wrappers */
function sourceFiles(dir: string, extensions: RegExp): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === 'node_modules' || entry.name.startsWith('.') || entry.name === '__tests__'
        ? [] : sourceFiles(path, extensions);
    }
    return extensions.test(entry.name) ? [path] : [];
  });
}

/** `[file:line, url]` for each match of `pattern` (its first group is the URL) in the files */
function urlsIn(files: string[], pattern: RegExp): [string, string][] {
  return files.flatMap((file) => readFileSync(file, 'utf8').split('\n').flatMap((line, i) =>
    [...line.matchAll(pattern)].map((m): [string, string] => [`${relative(ROOT, file)}:${i + 1}`, m[1]])));
}

test('every route sends the security headers, and no later rule replaces them', async () => {
  const rules = await headerRules();
  const all = rules.find((rule) => rule.source === '/:path*' && !rule.has);
  assert.ok(all, 'no headers() rule for every path');
  assert.deepEqual(all.headers.map((header) => header.key), SECURITY_KEYS);
  // For one key, the last matching rule wins, so no other rule may send these keys
  const clashes = rules.filter((rule) => rule !== all)
    .flatMap((rule) => rule.headers.filter((header) => SECURITY_KEYS.includes(header.key)).map((header) => `${rule.source} ${header.key}`));
  assert.deepEqual(clashes, []);
});

test('the policy blocks framing by other sites, plugins and a changed base URL', () => {
  const csp = cspDirectives();
  assert.deepEqual(csp['default-src'], ["'self'"]);
  assert.deepEqual(csp['frame-ancestors'], ["'self'"]);
  assert.deepEqual(csp['object-src'], ["'none'"]);
  assert.deepEqual(csp['base-uri'], ["'self'"]);
  assert.deepEqual(csp['form-action'], ["'self'"]);
  const header = Object.fromEntries(securityHeaders().map(({ key, value }) => [key, value]));
  assert.equal(header['X-Frame-Options'], 'SAMEORIGIN');
  assert.equal(header['X-Content-Type-Options'], 'nosniff');
});

test('a page on another site may show the pictures: a copied block loads them from here', async () => {
  // Any other value of this header makes a browser refuse the picture in another site's page
  const values = (await headerRules()).flatMap((rule) => rule.headers)
    .filter((header) => header.key.toLowerCase() === 'cross-origin-resource-policy').map((header) => header.value);
  assert.deepEqual(values.filter((value) => value !== 'cross-origin'), []);
});

// Features browsers have dropped: a current Chrome logs "Unrecognized feature" for each one in the
// console of every page (interest-cohort since FLoC ended, browsing-topics since Chrome 160).
const RETIRED_FEATURES = ['browsing-topics', 'interest-cohort'];

test('the Permissions-Policy names no feature browsers have dropped', () => {
  const header = Object.fromEntries(securityHeaders().map(({ key, value }) => [key, value]));
  const features = header['Permissions-Policy'].split(',').map((entry) => entry.trim().split('=')[0]);
  assert.deepEqual(features.filter((feature) => RETIRED_FEATURES.includes(feature)), []);
  // the features the site turns off are still off
  for (const feature of ['camera', 'microphone', 'geolocation', 'payment', 'usb']) assert.ok(features.includes(feature), feature);
});

test('the production policy leaves out the dev server and the Vercel Toolbar', () => {
  const production = contentSecurityPolicy();
  assert.doesNotMatch(production, /vercel\.live|pusher|va\.vercel-scripts\.com|\bws:/);
  assert.match(contentSecurityPolicy({ preview: true }), /script-src [^;]*https:\/\/vercel\.live/);
  assert.match(contentSecurityPolicy({ dev: true }), /connect-src [^;]*\bws:/);
  // The extra sources add to a directive; they never replace what production allows
  for (const options of [{ dev: true }, { preview: true }]) {
    const extended = cspDirectives(options);
    for (const [name, sources] of Object.entries(cspDirectives())) {
      assert.ok(sources.every((source) => extended[name].includes(source)), `${name} lost a source with ${JSON.stringify(options)}`);
    }
  }
});

test('every outside script, request and image in the site code is allowed by the policy', () => {
  const csp = cspDirectives();
  const code = sourceFiles(join(ROOT, 'app'), /\.(tsx?|mjs)$/).filter((file) => !file.includes(`${join('app', 'docs', '.generated')}`));
  const docs = sourceFiles(join(ROOT, 'app', 'docs', 'data'), /\.md$/);
  // <Script src> and <script src>: script-src
  const scripts = urlsIn(code, /<script\b[^>]*\bsrc=["'{`]+([^"'`}]+)/gi);
  // fetch() with a literal URL in code that runs in the browser: connect-src
  const clientCode = code.filter((file) => /^['"]use client['"]/m.test(readFileSync(file, 'utf8')));
  const requests = urlsIn(clientCode, /\bfetch\(\s*["'`](https?:\/\/[^"'`]+)/g);
  // Images in components and in the docs demos: img-src
  const images = urlsIn([...code, ...docs], /\bsrc[=:]\s*\{?["'`](https?:\/\/[^"'`]+)/g)
    .filter(([, url]) => !scripts.some(([, script]) => script === url));
  const blocked = [
    ...scripts.filter(([, url]) => !allows(csp['script-src'], url)).map(([at, url]) => `script-src ${url} (${at})`),
    ...requests.filter(([, url]) => !allows(csp['connect-src'], url)).map(([at, url]) => `connect-src ${url} (${at})`),
    ...images.filter(([, url]) => !allows(csp['img-src'], url)).map(([at, url]) => `img-src ${url} (${at})`),
  ];
  assert.deepEqual(blocked, []);
  // The scan sees the analytics script, so a new outside script cannot slip past it
  assert.ok(scripts.some(([, url]) => url.startsWith('https://analytics.ahrefs.com/')), 'the scan found no analytics script');
  assert.ok(images.some(([, url]) => url.startsWith('https://')), 'the scan found no outside image');
});
