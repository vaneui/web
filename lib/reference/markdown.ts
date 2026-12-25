// The blocks of the visual token reference as Markdown, for readers without the page: the public
// `.md` route and llms-full.txt (lib/docs/renderPageMarkdown.ts) print each `reference` fence as
// tables of the same data, with hex values for color and px values for type, and search
// (lib/search/buildIndex.ts) indexes that text under the heading the block sits in.

import { findReferenceFences, isReferenceBlock, REFERENCE_BLOCK_NAMES } from './blocks.mjs';
import {
  APPEARANCES, APPEARANCE_MEANINGS, APPEARANCE_ROLES, CHART_TOKENS, OTHER_TOKENS, ROLE_TOKENS, SAME_AS_PAGE,
  appearanceTokens, contrastOf, formatRatio, hexText, paletteRows, type Scheme, type TokenEntry,
} from './colorTokens';
import { WIDTHS, WIDTH_LABELS, pairText, spacingText, styleName, typeSteps } from './typeScale';

/** Escape a table cell: pipes split cells and newlines end the row */
const cell = (text: string) => text.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');

const table = (head: string[], rows: string[][]) => [
  `| ${head.join(' | ')} |`,
  `| ${head.map(() => '---').join(' | ')} |`,
  ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`),
].join('\n');

/** A token's color in one scheme, with its contrast on each surface it is read on */
function schemeCell(e: TokenEntry, scheme: Scheme): string {
  const hex = hexText(e, scheme);
  if (!hex) return `${SAME_AS_PAGE.toLowerCase()} (unset)`;
  const contrast = contrastOf(e).flatMap((line) => {
    const ratio = line[scheme];
    return ratio === null ? [] : [`${formatRatio(ratio)} on ${line.label}`];
  });
  return contrast.length ? `${hex} (${contrast.join(', ')})` : hex;
}

/** A table of tokens: name, light, dark and what uses it */
function tokenTable(entries: readonly TokenEntry[]): string {
  return table(['Token', 'Light', 'Dark', 'Used by'], entries.map((e) => [
    `\`${e.token}\``,
    schemeCell(e, 'light'),
    schemeCell(e, 'dark'),
    e.usedBy,
  ]));
}

function palette(): string {
  const head = ['Appearance', ...APPEARANCE_ROLES.map((r) => r.label)];
  const names = APPEARANCE_ROLES.map((r) => `${r.label.toLowerCase()} \`${r.pattern}\``);
  const schemeTable = (scheme: Scheme) => table(head, paletteRows().map((row) => [
    row.appearance,
    ...row.cells.map((c) => hexText(c, scheme) ?? SAME_AS_PAGE.toLowerCase()),
  ]));
  return [
    `Each cell is the token its column names for the row's appearance: ${names.join(', ')}.`,
    '**Light**',
    schemeTable('light'),
    '**Dark**',
    schemeTable('dark'),
  ].join('\n\n');
}

function appearances(): string {
  return APPEARANCES.flatMap((appearance) => [
    `**${appearance}**: ${APPEARANCE_MEANINGS[appearance].toLowerCase()}`,
    tokenTable(appearanceTokens(appearance)),
  ]).join('\n\n');
}

function typeSpecimen(): string {
  const rows = typeSteps().flatMap((step) => step.uses.map((style) => [
    `\`${styleName(style)}\``,
    ...WIDTHS.map((width) => pairText(style[width])),
    String(style.weight),
    spacingText(style.letterSpacing) ?? '0',
  ]));
  return [
    'Font size and line height in px (`size/line height`). Tablet is below 1024px and phone below 768px.',
    table(['Style', ...WIDTHS.map((w) => WIDTH_LABELS[w]), 'Weight', 'Letter spacing'], rows),
  ].join('\n\n');
}

const BLOCKS: Record<(typeof REFERENCE_BLOCK_NAMES)[number], () => string> = {
  'color-palette': palette,
  'color-roles': () => tokenTable(ROLE_TOKENS),
  'color-appearances': appearances,
  'color-chart': () => tokenTable(CHART_TOKENS),
  'color-other': () => tokenTable(OTHER_TOKENS),
  'type-specimen': typeSpecimen,
};

/** One block as Markdown; throws for a name that is no block */
export function referenceBlockMarkdown(name: string): string {
  if (!isReferenceBlock(name)) {
    throw new Error(`A \`reference\` fence names "${name}", which is no block. The blocks are ${REFERENCE_BLOCK_NAMES.join(', ')}.`);
  }
  return BLOCKS[name]();
}

/**
 * Markdown with each `reference` fence replaced by its block's tables, indented as the fence was.
 * Throws for a fence that names no block, so a misspelled name fails the build.
 */
export function expandReferenceFences(markdown: string): string {
  const fences = findReferenceFences(markdown);
  let out = '';
  let at = 0;
  for (const fence of fences) {
    const block = referenceBlockMarkdown(fence.name)
      .split('\n')
      .map((line) => (line ? fence.indent + line : line))
      .join('\n');
    out += markdown.slice(at, fence.start) + block;
    at = fence.end;
  }
  return out + markdown.slice(at);
}

