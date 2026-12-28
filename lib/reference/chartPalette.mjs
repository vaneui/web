// @ts-check
// The tokens a chart of @vaneui/charts reads (`--chart-1` to `--chart-8` and the status tokens), as
// the chart-palette block of the visual token reference lists them, and a reader of the charts
// stylesheet that finds each one's light and dark color.
//
// Plain ESM with JSDoc types: the examples build (scripts/build-examples.mjs) runs it with plain
// `node` on the installed stylesheet and writes the result to app/docs/.generated/chart-palette.json,
// which the page block and the `.md` route read (lib/reference/chartPaletteTokens.ts). So the
// values follow the installed @vaneui/charts, never a copy by hand.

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
 * The light and dark color of each chart token in a charts stylesheet, as it writes them. A token
 * names the variable that holds its color (`--chart-1: var(--vane-chart-c1)`); light is that
 * variable's plain value, a seed's fallback taken, and dark the second side of its `light-dark()`
 * pair, or the light value where the sheet gives no pair. A token the sheet does not declare is
 * left out.
 *
 * @param {string} css
 * @returns {ChartPaletteColor[]}
 */
export function chartPaletteFrom(css) {
  /** @type {ChartPaletteColor[]} */
  const out = [];
  for (const token of CHART_PALETTE_NAMES) {
    const inner = declared(css, token).map((v) => /^var\(\s*(--vane-chart-[\w-]+)\s*\)$/.exec(v)?.[1]).find(Boolean);
    if (!inner) continue;
    const values = declared(css, inner).map(unseeded);
    const pair = values.find((v) => /^light-dark\(/.test(v));
    const light = values.find((v) => !/^light-dark\(/.test(v)) ?? (pair ? callArgs(pair, 0)[0] : undefined);
    if (!light) continue;
    out.push({ token, light, dark: pair ? (callArgs(pair, 0)[1] ?? light) : light });
  }
  return out;
}
