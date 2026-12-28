// The blocks of the visual token reference as Markdown, for readers without the page: the public
// `.md` route and llms-full.txt (lib/docs/renderPageMarkdown.ts) print each `reference` fence as
// tables of the same data, with hex values for color and px values for type, and search
// (lib/search/buildIndex.ts) indexes that text under the heading the block sits in.

import { findReferenceFences, isReferenceBlock, REFERENCE_BLOCK_NAMES } from './blocks.mjs';
import {
  APPEARANCES, APPEARANCE_MEANINGS, APPEARANCE_ROLES, CHART_TOKENS, OTHER_TOKENS, ROLE_TOKENS, SAME_AS_PAGE,
  appearanceTokens, contrastOf, formatRatio, hexText, paletteRows, type Scheme, type TokenEntry,
} from './colorTokens';
import { CHART_PALETTE_TOKENS } from './chartPaletteTokens';
import { CONTROL_SCALE, WIDTHS, WIDTH_LABELS, pairText, spacingText, styleName, typeSteps } from './typeScale';
import {
  BREAKPOINTS, CONTROL_HEIGHTS, CONTROL_HEIGHTS_DESCRIPTION, DEFAULT_CONTROL_SIZE, DURATIONS, RADII, SHADOWS,
  SIZES, SIZE_STEPS, SPACING_BASE, SPACING_STEPS, TIMINGS, Z_DESCRIPTION, Z_LAYERS,
  GROUP_DESCRIPTIONS, SQUIRCLE_SUPPORT, allTokenGroups, curveText, groupLeads, shadowText, stepsText, type TokenRow,
} from './tokens';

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

function spacingScale(): string {
  const steps = table(['Step', 'px', 'CSS'], SPACING_STEPS.map((s) => [
    String(s.step), `${s.px}px`, `\`calc(var(${SPACING_BASE.css}) * ${s.step})\``,
  ]));
  const bySize = table(['What', 'Components', ...SIZES.map((s) => `\`${s}\``)], SIZE_STEPS.map((row) => [
    row.what,
    componentList(row.components),
    ...SIZES.map((size) => stepsText(row.values[size])),
  ]));
  const notes = SIZE_STEPS.filter((row) => row.note).map((row) => `${row.what}: ${row.note!.charAt(0).toLowerCase()}${row.note!.slice(1)}`);
  return [
    `\`${SPACING_BASE.css}\` is ${SPACING_BASE.px}px. Most paddings and gaps are a step of it, named by the multiplier, while the side padding of a control follows the control's height.`,
    steps,
    'Steps by size, in px at desktop · tablet (below 1024px) · phone (below 768px):',
    bySize,
    ...notes,
  ].join('\n\n');
}

/** A list of component names, with a run of grids written as a range */
function componentList(names: readonly string[]): string {
  const grids = names.filter((n) => /^Grid\d$/.test(n));
  const rest = names.filter((n) => !/^Grid\d$/.test(n)).map((n) => `\`${n}\``);
  if (grids.length > 1) rest.push(`\`${grids[0]}\` to \`${grids.at(-1)}\``);
  else rest.push(...grids.map((n) => `\`${n}\``));
  return rest.join(', ');
}

function radiusScale(): string {
  const sizes = table(['Size', 'Surface (`Card`, `Modal`, `Popup`, `Accordion`)', 'Control (`Button`, `IconButton`, the fields)'], SIZES.map((size, i) => [
    `\`${size}\``, `${RADII.surface[i].px}px`, `${RADII.control[i].px}px`,
  ]));
  const scales = table(['Token', 'Value', 'What it does'], [
    [`\`${RADII.base.css}\``, `${RADII.base.px}px`, 'The unit a radius multiplies.'],
    [`\`${RADII.scale.css}\``, String(RADII.scale.value), RADII.scale.description],
    [`\`${RADII.squircleScale.css}\``, String(RADII.squircleScale.value), RADII.squircleScale.description ?? ''],
  ]);
  return [
    'The corner radius at the `rounded` shape, at each size:',
    sizes,
    SQUIRCLE_SUPPORT,
    scales,
  ].join('\n\n');
}

function controlHeights(): string {
  const rows = CONTROL_HEIGHTS.map((h) => [
    `\`${h.size}\`${h.size === DEFAULT_CONTROL_SIZE ? ' (the default)' : ''}`,
    `${h.px}px`,
    `${CONTROL_SCALE.find((c) => c.size === h.size)?.fontSize ?? ''}px`,
  ]);
  return [
    `${CONTROL_HEIGHTS_DESCRIPTION ?? ''} A \`Button\`, an \`Input\` and a \`Select\` of one size are the same height.`.trim(),
    table(['Size', 'Height', 'Text size'], rows),
  ].join('\n\n');
}

function shadowScale(): string {
  return table(['Token', 'Light', 'Dark', 'Used by'], SHADOWS.map((s) => [
    `\`${s.css}\``, shadowText(s.light), shadowText(s.dark), s.usedBy,
  ]));
}

function motionTokens(): string {
  return [
    table(['Token', 'Duration', 'Used for'], DURATIONS.map((d) => [`\`${d.css}\``, `${d.ms}ms`, d.description ?? ''])),
    table(['Token', 'Curve', 'Used for'], TIMINGS.map((t) => [`\`${t.css}\``, `\`${curveText(t.points)}\``, t.description ?? ''])),
  ].join('\n\n');
}

function zLayers(): string {
  return [
    Z_DESCRIPTION ?? '',
    table(['Token', 'Value', 'Layer'], Z_LAYERS.map((z) => [`\`${z.css}\``, String(z.value), z.usedBy ?? z.description ?? ''])),
  ].filter(Boolean).join('\n\n');
}

function breakpoints(): string {
  return [
    'The props act below their breakpoint: `mobileStack` stacks a row on a screen narrower than 768px.',
    table(['Breakpoint', 'Width', 'Token', 'Props that act below it'], BREAKPOINTS.map((b) => [
      b.name, `${b.px}px`, `\`${b.css}\``, b.props.map((p) => `\`${p}\``).join(', '),
    ])),
  ].join('\n\n');
}

/** A row's value cell: one value, or the light and the dark one */
const valueCell = (row: TokenRow) => row.values.map((v) => (row.values.length > 1 && v.scheme ? `${v.scheme} ${v.text}` : v.text)).join(' · ');

function allTokens(): string {
  return allTokenGroups().flatMap((group) => [
    `**${group.label}**`,
    GROUP_DESCRIPTIONS[group.id],
    ...groupLeads(group.rows).map((lead) => `\`${lead.from}\`: ${lead.text}`),
    table(['Token', 'Value', 'Description'], group.rows.map((row) => [`\`${row.name}\``, valueCell(row), row.own ?? row.note ?? ''])),
  ]).join('\n\n');
}

const BLOCKS: Record<(typeof REFERENCE_BLOCK_NAMES)[number], () => string> = {
  'color-palette': palette,
  'color-roles': () => tokenTable(ROLE_TOKENS),
  'color-appearances': appearances,
  'color-chart': () => tokenTable(CHART_TOKENS),
  'chart-palette': () => tokenTable(CHART_PALETTE_TOKENS),
  'color-other': () => tokenTable(OTHER_TOKENS),
  'type-specimen': typeSpecimen,
  'spacing-scale': spacingScale,
  'radius-scale': radiusScale,
  'control-heights': controlHeights,
  'shadow-scale': shadowScale,
  'motion-tokens': motionTokens,
  'z-layers': zLayers,
  'breakpoints': breakpoints,
  'all-tokens': allTokens,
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

