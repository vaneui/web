// @ts-check
// Plain ESM, so the examples build checks the names with `node`, and the page and the `.md` route read one list.

/** Every block a `reference` fence can place */
export const REFERENCE_BLOCK_NAMES = /** @type {const} */ ([
  'color-palette',
  'color-roles',
  'color-appearances',
  'color-chart',
  'chart-palette',
  'color-other',
  'type-specimen',
  'spacing-scale',
  'radius-scale',
  'control-heights',
  'shadow-scale',
  'motion-tokens',
  'z-layers',
  'breakpoints',
  'all-tokens',
]);

/**
 * Whether `name` is a block a `reference` fence can place
 *
 * @param {string} name
 * @returns {name is typeof REFERENCE_BLOCK_NAMES[number]}
 */
export function isReferenceBlock(name) {
  return /** @type {readonly string[]} */ (REFERENCE_BLOCK_NAMES).includes(name);
}

/**
 * The block name and the 1-based line of each. Indented fences count, and so do ~~~ ones.
 * @param {string} markdown
 * @returns {Array<{ name: string, line: number, start: number, end: number, indent: string }>}
 */
export function findReferenceFences(markdown) {
  const out = [];
  const re = /^([ \t]*)(`{3,}|~{3,})reference[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*\2[ \t]*$/gm;
  let m;
  while ((m = re.exec(markdown)) !== null) {
    out.push({
      name: m[3].trim(),
      line: markdown.slice(0, m.index).split('\n').length,
      start: m.index,
      end: m.index + m[0].length,
      indent: m[1],
    });
  }
  return out;
}
