// No React: the page's blocks, the `.md` route and search all read the colors here.

import tokenFile from '@vaneui/ui/tokens.json' with { type: 'json' };
import { WCAG, contrastRatio as wcagRatio, oklchToRgb, parseColor } from '../color/color';

export type Scheme = 'light' | 'dark';
export const SCHEMES: readonly Scheme[] = ['light', 'dark'];

type TokenValue = string | { hex: string; alpha?: number };
type TokenFile = Record<Scheme, { color: Record<string, { $value: TokenValue } | string> }>;
const tokens = tokenFile as unknown as TokenFile;

/** The node at a dotted tokens.json path (`dark.color.bg-raised`, `palette.neutral.950`) */
const nodeAt = (path: string): unknown => path.split('.').reduce<unknown>(
  (node, key) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined),
  tokens,
);

/** A token's color in one scheme: its hex as tokens.json gives it, and its alpha (1 when opaque) */
export interface TokenColor {
  hex: string;
  alpha: number;
}

const bare = (token: string) => token.replace(/^--color-/, '');
const varName = (name: string) => `--color-${bare(name)}`;

/** Follows aliases. Null for a path that is no token. */
export function colorAt(path: string): TokenColor | null {
  let at = path;
  for (let depth = 0; depth <= 10; depth++) {
    const entry = nodeAt(at);
    if (!entry || typeof entry !== 'object' || !('$value' in entry)) return null;
    const value = (entry as { $value: TokenValue }).$value;
    if (typeof value !== 'string') return { hex: value.hex.toLowerCase(), alpha: value.alpha ?? 1 };
    const alias = /^\{([\w.-]+)\}$/.exec(value);
    if (!alias) throw new Error(`tokens.json: ${at} is an alias of ${value}, which is no token`);
    at = alias[1];
  }
  throw new Error(`tokens.json: the aliases from ${path} run in a loop`);
}

/** Follows aliases. Null when the scheme leaves the token out; a surface that reads it takes the page color. */
export function tokenColor(scheme: Scheme, token: string): TokenColor | null {
  return colorAt(`${scheme}.color.${bare(token)}`);
}

/** WCAG 2 contrast of two hex colors, in either order: the measure the contrast checker uses */
export function contrastRatio(a: string, b: string): number {
  const rgb = (hex: string) => {
    const parsed = parseColor(hex);
    if (!parsed) throw new Error(`not a color: ${hex}`);
    return oklchToRgb(parsed.oklch);
  };
  return wcagRatio(rgb(a), rgb(b));
}

/** `on` is painted behind the chip when the token is not read on the page color; `paint` colors a chart's own token. */
export interface ChipStyle {
  kind: 'text' | 'fill' | 'ring' | 'line' | 'focus';
  on?: string;
  paint?: Record<Scheme, string>;
}

/** A surface a text color is read on: the token behind it, and its name in a sentence ("the page") */
export interface ReadOn {
  token: string;
  label: string;
}

/** One color token as a table row shows it */
export interface TokenEntry {
  /** The custom property, `--color-text-accent` */
  token: string;
  /** Its hex in each scheme, null when the scheme leaves it out */
  light: string | null;
  dark: string | null;
  /** Its alpha in each scheme, 1 when opaque */
  alpha: Record<Scheme, number>;
  /** What paints it, in plain words (Markdown inline code for names) */
  usedBy: string;
  chip: ChipStyle;
  /** The surfaces a text color is read on; empty for a color that is no text */
  readOn: ReadOn[];
}

function entry(token: string, usedBy: string, chip: ChipStyle, readOn: ReadOn[] = []): TokenEntry {
  const name = varName(token);
  const light = tokenColor('light', name);
  const dark = tokenColor('dark', name);
  if (!light && !dark) throw new Error(`tokens.json has no color ${name}`);
  return {
    token: name,
    light: light?.hex ?? null,
    dark: dark?.hex ?? null,
    alpha: { light: light?.alpha ?? 1, dark: dark?.alpha ?? 1 },
    usedBy,
    chip,
    readOn,
  };
}

/** How well a text color reads, by its WCAG contrast */
const READS = [
  { from: WCAG.text, words: 'easy to read on' },
  { from: WCAG.large, words: 'for large text only on' },
  { from: 0, words: 'too faint for text on' },
] as const;
type Reads = (typeof READS)[number]['words'];

/** How a text color reads on each of its surfaces. The page color stands in for a token that a scheme leaves out. */
function readsOf(e: TokenEntry, scheme: Scheme): Array<{ label: string; reads: Reads }> {
  const color = e[scheme];
  if (!color) return [];
  return e.readOn.map(({ token, label }) => {
    const on = tokenColor(scheme, token) ?? tokenColor(scheme, 'bg-primary');
    const ratio = on ? contrastRatio(color, on.hex) : 0;
    return { label, reads: READS.find(({ from }) => ratio >= from)!.words };
  });
}

const sentenceCase = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** How a text color reads, in one line ("Easy to read on the page and on its tint"); null for a color that is no text */
export function readability(e: TokenEntry, scheme: Scheme): string | null {
  const surfaces = readsOf(e, scheme);
  const parts = READS.flatMap(({ words }) => {
    const on = surfaces.filter(({ reads }) => reads === words).map(({ label }) => label);
    return on.length ? [`${words} ${on.join(' and on ')}`] : [];
  });
  return parts.length ? sentenceCase(parts.join(', ')) : null;
}

/** One line for the text colors of a table that all read alike; null where each has its own line */
export function sharedReadability(entries: readonly TokenEntry[]): string | null {
  const texts = entries.filter((e) => e.readOn.length);
  const reads = new Set(texts.flatMap((e) => SCHEMES.flatMap((scheme) => readsOf(e, scheme).map((s) => s.reads))));
  if (texts.length < 2 || reads.size !== 1) return null;
  return `Every text color here is ${[...reads][0]} the backgrounds it is used on, in light and in dark mode.`;
}

/** The color as text: its hex, with the alpha when it is translucent */
export function hexText(e: TokenEntry, scheme: Scheme): string | null {
  const hex = e[scheme];
  if (!hex) return null;
  const alpha = e.alpha[scheme];
  return alpha < 1 ? `${hex} at ${Math.round(alpha * 100)}%` : hex;
}

/** What the reference says for a color a scheme leaves out */
export const SAME_AS_PAGE = 'Same as the page';

/* ---------- the eight appearances ---------- */

export const APPEARANCES = ['primary', 'secondary', 'tertiary', 'accent', 'success', 'danger', 'warning', 'info'] as const;
export type Appearance = (typeof APPEARANCES)[number];

/** What each appearance is for, as the Color page says it */
export const APPEARANCE_MEANINGS: Record<Appearance, string> = {
  primary: 'Everyday ink and main actions',
  secondary: 'Help text and quiet actions',
  tertiary: 'Quieter gray surfaces',
  accent: 'Checked, on, current',
  success: 'Done, paid, healthy',
  danger: 'Errors, overdue, delete',
  warning: 'Needs attention soon',
  info: 'Tips and work in progress',
};

/** One of the ten colors of an appearance */
export interface AppearanceRole {
  key: string;
  /** A column head of the palette */
  label: string;
  /** The token for an appearance */
  token: (appearance: Appearance) => string;
  /** The token's name with the appearance left open: `--color-text-<appearance>` */
  pattern: string;
  usedBy: (appearance: Appearance) => string;
  chip: (appearance: Appearance) => ChipStyle;
  readOn: (appearance: Appearance) => ReadOn[];
}

const role = (
  key: string,
  label: string,
  prefix: string,
  note: string | ((a: Appearance) => string),
  chip: (a: Appearance) => ChipStyle,
  readOn: (a: Appearance) => ReadOn[] = () => [],
): AppearanceRole => ({ key, label, token: (a) => `--color-${prefix}-${a}`, pattern: `--color-${prefix}-<appearance>`, usedBy: (a) => OWN_USES[`${prefix}-${a}`] ?? (typeof note === 'string' ? note : note(a)), chip, readOn });

const STATUSES: readonly Appearance[] = ['accent', 'success', 'danger', 'warning', 'info'];

/** The tokens the components use for more than the rest of their role */
const OWN_USES: Record<string, string> = {
  'text-primary': 'The default color of text and icons, such as a `Title`, a `Text`, the label of a `Button` and the value of an `Input`',
  'text-secondary': 'Quieter text, such as the help text of a `Field`, a placeholder, the links of a `Breadcrumb` and a `MenuLabel`',
  'text-tertiary': 'The quietest text, for a timestamp or a footnote. Also the source under a `Blockquote` and the chevrons of a `Breadcrumb`.',
  'bg-primary': 'The page in light and dark mode, and a primary `Section`. In light mode also a primary `Card`, `Modal`, `Popup` and outline `Button`, which use `--color-bg-raised` in dark mode.',
  'bg-tertiary': 'The gray background of a `Badge`, `Chip`, `Code`, `Kbd`, `Avatar` and `Alert`',
  'border-primary': 'The edge of a `Card`, a `Popup` and an outline `Button`, and the line of a `Divider` or a `Table`',
  ...Object.fromEntries(STATUSES.map((a) => [`focus-${a}`, 'The focus ring around a control, and the line of an outline `Input`, `Textarea` or `Select`'])),
};

/** The note of a hover or pressed background, with the components that take the color all the same */
const stateNote = (state: 'Hover' | 'Pressed', elements: string, taken: (a: Appearance) => string) => (a: Appearance): string =>
  `${state} background for your own ${elements} elements. VaneUI's components shade their own background instead. ${taken(a)}`.trim();

/** The ten roles of an appearance, in the palette's order */
export const APPEARANCE_ROLES: readonly AppearanceRole[] = [
  role('text', 'Text', 'text', 'Text and icons of an outline or ghost component', () => ({ kind: 'text' }),
    (a) => [{ token: 'bg-primary', label: 'the page' }, { token: `bg-${a}`, label: 'its tint' }]),
  role('tint', 'Tint', 'bg', 'The background of an outline surface, such as a `Card`', () => ({ kind: 'fill' })),
  role('hover', 'Hover', 'bg-hover', stateNote('Hover', 'outline or ghost',
    (a) => (STATUSES.includes(a) ? `It is also the background of an outline \`${a}\` \`Button\`, \`IconButton\`, \`Badge\` and \`Chip\` in light mode.` : '')), () => ({ kind: 'fill' })),
  role('pressed', 'Pressed', 'bg-active', stateNote('Pressed', 'outline or ghost',
    (a) => `It is also the background of a \`Mark\`${a === 'warning' ? ', which is `warning` by default' : ` with \`${a}\``}.`), () => ({ kind: 'fill' })),
  role('filled', 'Filled', 'bg-filled', 'The background of a filled component', () => ({ kind: 'fill' })),
  role('filled-hover', 'Filled hover', 'bg-filled-hover', stateNote('Hover', 'filled',
    () => 'A filled `NavLink` or `MenuItem` takes this color unless it is the current one.'), () => ({ kind: 'fill' })),
  role('filled-pressed', 'Filled pressed', 'bg-filled-active', stateNote('Pressed', 'filled',
    (a) => (a === 'primary' ? '' : 'In light mode a filled `NavLink` or `MenuItem` takes this color unless it is the current one.')), () => ({ kind: 'fill' })),
  role('text-filled', 'Text on filled', 'text-filled', 'Text and icons on the filled background', (a) => ({ kind: 'text', on: `--color-bg-filled-${a}` }),
    (a) => [{ token: `bg-filled-${a}`, label: 'its filled background' }]),
  role('border', 'Border', 'border', 'The edge of an outline surface, such as a `Card`, and the line of a `Divider` or a `Table`', () => ({ kind: 'ring' })),
  role('focus', 'Focus', 'focus', 'The focus ring around a control', () => ({ kind: 'focus' })),
];

/** The ten tokens of an appearance, as its table shows them */
export function appearanceTokens(appearance: Appearance): TokenEntry[] {
  return APPEARANCE_ROLES.map((r) => entry(r.token(appearance), r.usedBy(appearance), r.chip(appearance), r.readOn(appearance)));
}

/** One row per appearance, one cell per role, in the palette's order */
export function paletteRows(): Array<{ appearance: Appearance; cells: Array<TokenEntry & { role: AppearanceRole }> }> {
  return APPEARANCES.map((appearance) => ({
    appearance,
    cells: appearanceTokens(appearance).map((cell, i) => ({ ...cell, role: APPEARANCE_ROLES[i] })),
  }));
}

/* ---------- role tokens, chart, the rest ---------- */

const onPage: ReadOn[] = [{ token: 'bg-primary', label: 'the page' }];
const onSurface: ReadOn[] = [{ token: 'surface', label: 'the page' }];

/** The role tokens for a page's own elements: no component reads them */
export const ROLE_TOKENS: readonly TokenEntry[] = [
  entry('surface', 'The color of the page and of a primary `Section`, for your own elements', { kind: 'fill' }),
  entry('surface-raised', 'The color of a primary `Card`, for your own elements; one step lighter than the page in dark mode', { kind: 'fill' }),
  entry('surface-overlay', 'The color of a `Popup`, a Menu dropdown and a `Modal`, for your own elements; one step lighter than the page in dark mode', { kind: 'fill' }),
  entry('ink', 'The color of primary text, for your own elements', { kind: 'text' }, onSurface),
  entry('ink-secondary', 'The color of secondary text, for your own elements', { kind: 'text' }, onSurface),
  entry('ink-tertiary', 'The color of tertiary text, for your own elements', { kind: 'text' }, onSurface),
  entry('ink-placeholder', 'The color of the placeholder in a default `Input`, for your own elements', { kind: 'text' }, onSurface),
  entry('line', 'The color of a `Divider` and of the edge of a primary `Card`, for your own elements', { kind: 'ring' }),
  entry('line-strong', 'The color of the edge of an unchecked `Checkbox` or `Radio`, for your own elements', { kind: 'ring' }),
  entry('selected', 'The color of a checked `Checkbox`, for your own elements; changes with `--seed-accent`', { kind: 'fill' }),
  entry('on-selected', 'The color of the mark in a checked `Checkbox`, for your own elements', { kind: 'text', on: '--color-selected' }, [{ token: 'selected', label: 'a checked box' }]),
];

/** The chart series: a copy of the palette of `@vaneui/charts`, for a page's own elements */
export const CHART_TOKENS: readonly TokenEntry[] = Array.from({ length: 8 }, (_, i) => entry(
  `chart-${i + 1}`,
  `The color of chart series ${i + 1}, for your own elements${i === 0 ? '; changes with `--seed-accent`' : ''}`,
  { kind: 'fill' },
));

/** Every other color: links, fields and toggles, dividers and the raised background */
export const OTHER_TOKENS: readonly TokenEntry[] = [
  entry('text-link', 'The text of a `Link`; the accent color does not change it', { kind: 'text' }, onPage),
  entry('text-filled-link', 'A link on a filled surface, for your own elements; a `Link` there takes the text color of the surface', { kind: 'fill' }),
  entry('bg-raised', 'A primary `Card`, `Accordion`, `Modal`, `Popup`, the open `Select` list and an outline `Button` in dark mode; in light mode they take the page color', { kind: 'fill' }),
  entry('bg-form', 'An outline `primary` `Input`, `Textarea` and `Select`, the box of an unchecked `Checkbox` or `Radio` and the track of an outline or ghost `Switch`', { kind: 'fill' }),
  entry('border-form', 'The line of an outline `Input`, `Textarea` or `Select` that is `primary` (the default), `secondary` or `tertiary`', { kind: 'ring' }),
  entry('border-toggle', 'The edge of an unchecked `Checkbox` or `Radio`, and the edge and the knob of an outline `Switch` while it is off', { kind: 'ring' }),
  entry('bg-toggle', 'The track of a filled `Switch` (the default) while it is off', { kind: 'fill' }),
  entry('bg-toggle-knob', 'The knob of a filled `Switch` (the default) while it is off', { kind: 'fill' }),
  entry('divider-segment', 'The divider between the segments of a `SegmentedControl`', { kind: 'ring' }),
  entry('divider-filled', 'Dividers and the lines between table rows on a filled surface', { kind: 'line', on: '--color-bg-filled-accent' }),
];

/** What paints each color of the schemes, by its custom property */
export const COLOR_USES: ReadonlyMap<string, string> = new Map(
  [...ROLE_TOKENS, ...CHART_TOKENS, ...OTHER_TOKENS, ...APPEARANCES.flatMap(appearanceTokens)].map((e) => [e.token, e.usedBy]),
);

/** The chip of a role, chart or other token of that name, for a list that draws every color as a square; else null */
export function chipOf(token: string): ChipStyle | null {
  return [...ROLE_TOKENS, ...CHART_TOKENS, ...OTHER_TOKENS].find((e) => e.token === token)?.chip ?? null;
}

/** The token groups a table block shows, by the name of its `group` */
export type TokenGroup = 'roles' | 'chart' | 'other' | Appearance;

export function tokenGroup(group: TokenGroup): readonly TokenEntry[] {
  if (group === 'roles') return ROLE_TOKENS;
  if (group === 'chart') return CHART_TOKENS;
  if (group === 'other') return OTHER_TOKENS;
  if ((APPEARANCES as readonly string[]).includes(group)) return appearanceTokens(group);
  throw new Error(`no token group "${group}"`);
}
