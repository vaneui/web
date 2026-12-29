// @ts-check
// The tokens a chart reads and their light and dark colors, from the installed charts stylesheet. Plain ESM for `node`.

/** The tokens a chart reads, in the order the block lists them */
export const CHART_PALETTE_NAMES = /** @type {const} */ ([
  '--chart-1', '--chart-2', '--chart-3', '--chart-4', '--chart-5', '--chart-6', '--chart-7', '--chart-8',
  '--chart-success', '--chart-danger', '--chart-warning', '--chart-info', '--chart-muted',
]);

/** What draws each token, in plain words (Markdown inline code for names) */
export const CHART_PALETTE_USES = /** @type {Record<typeof CHART_PALETTE_NAMES[number], string>} */ ({
  '--chart-1': 'Series 1, and a chart with one series in `accent`; follows `--seed-accent`',
  '--chart-2': 'Series 2',
  '--chart-3': 'Series 3',
  '--chart-4': 'Series 4',
  '--chart-5': 'Series 5',
  '--chart-6': 'Series 6',
  '--chart-7': 'Series 7',
  '--chart-8': 'Series 8; after it the colors repeat',
  '--chart-success': 'A series or part in `success`; follows `--seed-success`',
  '--chart-danger': 'A series or part in `danger`; follows `--seed-danger`',
  '--chart-warning': 'A series or part in `warning`; follows `--seed-warning`',
  '--chart-info': 'A series or part in `info`; follows `--seed-info`',
  '--chart-muted': 'The gray the bars `highlight` dims and the steps of `monochrome` mix with',
});

/**
 * The arguments of the CSS function call that opens at or after `from`, split at its top-level commas
 *
 * @param {string} text
 * @param {number} from
 * @returns {string[]}
 */
function callArgs(text, from) {
  const open = text.indexOf('(', from);
  const args = [];
  let depth = 0;
  let start = open + 1;
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth === 0) { args.push(text.slice(start, i).trim()); break; }
    } else if (ch === ',' && depth === 1) {
      args.push(text.slice(start, i).trim());
      start = i + 1;
    }
  }
  return args;
}

/**
 * A value with a seed's fallback taken: `var(--vane-chart-seed-accent, #155dfc)` is `#155dfc`
 *
 * @param {string} value
 * @returns {string}
 */
function unseeded(value) {
  const v = value.trim();
  return /^var\(\s*--vane-chart-seed-/.test(v) ? unseeded(callArgs(v, 0)[1] ?? '') : v;
}

/**
 * Every value a stylesheet declares for a custom property, in order
 *
 * @param {string} css
 * @param {string} name
 * @returns {string[]}
 */
function declared(css, name) {
  const out = [];
  for (const m of css.matchAll(new RegExp(`(?<![\\w-])${name.replace(/-/g, '\\-')}\\s*:`, 'g'))) {
    let depth = 0;
    let i = (m.index ?? 0) + m[0].length;
    const start = i;
    for (; i < css.length; i++) {
      const ch = css[i];
      if (ch === '(') depth += 1;
      else if (ch === ')') depth -= 1;
      else if ((ch === ';' || ch === '}') && depth === 0) break;
    }
    out.push(css.slice(start, i).trim());
  }
  return out;
}

/**
 * @typedef {{ token: string, light: string, dark: string }} ChartPaletteColor
 */

/**
 * A variable's light color and the dark side of its `light-dark()`, each `var(--x)` followed to the end of the chain
 *
 * @param {string} css
 * @param {string} name
 * @param {Set<string>} [seen] the variables on the chain so far, so a cycle ends
 * @returns {{ light?: string, dark?: string }}
 */
function colorOf(css, name, seen = new Set()) {
  if (seen.has(name)) return {};
  seen.add(name);
  /** @type {string | undefined} */
  let light;
  /** @type {string | undefined} */
  let dark;
  /** @type {string | undefined} */
  let pairLight;
  for (const value of declared(css, name).map(unseeded)) {
    const alias = /^var\(\s*(--[\w-]+)\s*\)$/.exec(value)?.[1];
    if (alias) {
      const next = colorOf(css, alias, new Set(seen));
      light ??= next.light;
      dark ??= next.dark;
    } else if (/^light-dark\(/.test(value)) {
      const [first, second] = callArgs(value, 0);
      pairLight ??= first;
      dark ??= second;
    } else if (value && !/var\(/.test(value)) {
      // Only a color written out: a value that still reads a variable is a mix over the ink on a fill
      light ??= value;
    }
  }
  return { light: light ?? pairLight, dark };
}

/**
 * Each chart token's light and dark color as a charts stylesheet writes them; one it does not declare is left out.
 * @param {string} css
 * @returns {ChartPaletteColor[]}
 */
export function chartPaletteFrom(css) {
  /** @type {ChartPaletteColor[]} */
  const out = [];
  for (const token of CHART_PALETTE_NAMES) {
    const { light, dark } = colorOf(css, token);
    if (!light) continue;
    out.push({ token, light, dark: dark ?? light });
  }
  return out;
}
