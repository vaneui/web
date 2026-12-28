// The color data behind the visual token reference: every color of @vaneui/ui/tokens.json, in the
// groups the reference shows (the palette of the eight appearances, the role tokens for a page's
// own elements, the chart series and the rest), with its hex in the light and the dark scheme, what
// uses it, how to draw its chip and the contrast it reaches. No React: the page's blocks
// (app/docs/reference/), the `.md` route and search (lib/reference/markdown.ts) all read it here.

import tokenFile from '@vaneui/ui/tokens.json' with { type: 'json' };
import { contrastRatio as wcagRatio, oklchToRgb, parseColor } from '../color/color';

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

/**
 * A color at a tokens.json path, aliases followed wherever they point (the other scheme,
 * `{dark.color.bg-raised}`, or the neutral ramp, `{palette.neutral.950}`). Null for a path that is
 * no token, or an alias that leads to none.
 */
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

/**
 * A token's color in a scheme, aliases followed (across schemes and into the neutral ramp). Null
 * when the scheme leaves the token out; the surfaces that read such a token take the page color.
 */
export function tokenColor(scheme: Scheme, token: string): TokenColor | null {
  return colorAt(`${scheme}.color.${bare(token)}`);
}

/** Every color token of tokens.json, as `--color-*` names, in the file's order (light first) */
export function allColorTokens(): string[] {
  const names = SCHEMES.flatMap((scheme) => Object.keys(tokens[scheme].color).filter((key) => !key.startsWith('$')));
  return [...new Set(names)].map(varName);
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

/** A ratio as the reference prints it: cut to two decimals, so 4.499 never reads as 4.5 */
export function formatRatio(ratio: number): string {
  return `${(Math.floor(ratio * 100) / 100).toFixed(2).replace(/\.?0+$/, '')}:1`;
}

/**
 * How a chip shows a token: `text` as the letters "Aa" in its color, `fill` as a painted square,
 * `ring` as an edge, `line` as a line across a square of the surface it is drawn on, and `focus` as
 * a focus ring around a square. `on` is the token painted behind it, when the panel's page color is
 * not the surface the token is read on (text or a line on a fill). `paint` gives the color in each
 * scheme for a token that is declared on no element around the chip (a chart's own tokens, which
 * only a chart declares); the chip paints the token itself otherwise.
 */
export interface ChipStyle {
  kind: 'text' | 'fill' | 'ring' | 'line' | 'focus';
  on?: string;
  paint?: Record<Scheme, string>;
}

/** A surface a text token is read on, for its contrast: the token behind it and a short name */
export interface ReadOn {
  token: string;
  label: string;
}

/** One color token as a table row shows it */
export interface TokenEntry {
  /** The custom property, `--color-text-accent` */
  token: string;
  /** Its hex in each scheme (a chart token: its color as the charts stylesheet writes it), null when the scheme leaves it out */
  light: string | null;
  dark: string | null;
  /** Its alpha in each scheme, 1 when opaque */
  alpha: Record<Scheme, number>;
  /** What paints it, in plain words (Markdown inline code for names) */
  usedBy: string;
  chip: ChipStyle;
  /** The surfaces its contrast is given on, for a text token */
  readOn: ReadOn[];
}

/** The contrast of a text token on one surface, in both schemes */
export interface ContrastLine {
  label: string;
  light: number | null;
  dark: number | null;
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

/** The contrast of an entry's color on each surface it is read on; the page color stands in for a token a scheme leaves out */
export function contrastOf(e: TokenEntry): ContrastLine[] {
  const ratio = (scheme: Scheme, on: string) => {
    const fg = e[scheme];
    const bg = tokenColor(scheme, on) ?? tokenColor(scheme, 'bg-primary');
    return fg && bg ? contrastRatio(fg, bg.hex) : null;
  };
  return e.readOn.map((r) => ({ label: r.label, light: ratio('light', r.token), dark: ratio('dark', r.token) }));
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
  usedBy: string;
  chip: (appearance: Appearance) => ChipStyle;
  readOn: (appearance: Appearance) => ReadOn[];
}

const role = (
  key: string,
  label: string,
  prefix: string,
  usedBy: string,
  chip: (a: Appearance) => ChipStyle,
  readOn: (a: Appearance) => ReadOn[] = () => [],
): AppearanceRole => ({ key, label, token: (a) => `--color-${prefix}-${a}`, pattern: `--color-${prefix}-<appearance>`, usedBy, chip, readOn });

/** The ten roles of an appearance, in the palette's order */
export const APPEARANCE_ROLES: readonly AppearanceRole[] = [
  role('text', 'Text', 'text', 'Text and icons of an outline or ghost component', () => ({ kind: 'text' }),
    (a) => [{ token: 'bg-primary', label: 'page' }, { token: `bg-${a}`, label: 'tint' }]),
  role('tint', 'Tint', 'bg', 'The background of an outline surface, such as a `Card`', () => ({ kind: 'fill' })),
  role('hover', 'Hover', 'bg-hover', 'The hue of the step under the pointer on an outline or ghost component', () => ({ kind: 'fill' })),
  role('pressed', 'Pressed', 'bg-active', 'The hue of the pressed step on an outline or ghost component', () => ({ kind: 'fill' })),
  role('filled', 'Filled', 'bg-filled', 'The background of a filled component', () => ({ kind: 'fill' })),
  role('filled-hover', 'Filled hover', 'bg-filled-hover', 'The hue of the step under the pointer on a filled component', () => ({ kind: 'fill' })),
  role('filled-pressed', 'Filled pressed', 'bg-filled-active', 'The hue of the pressed step on a filled component', () => ({ kind: 'fill' })),
  role('text-filled', 'Text on filled', 'text-filled', 'Text and icons on the filled background', (a) => ({ kind: 'text', on: `--color-bg-filled-${a}` }),
    (a) => [{ token: `bg-filled-${a}`, label: 'fill' }]),
  role('border', 'Border', 'border', 'The edge of an outline surface or control', () => ({ kind: 'ring' })),
  role('focus', 'Focus', 'focus', 'The focus ring around a control', () => ({ kind: 'focus' })),
];

/** The ten tokens of an appearance, as its table shows them */
export function appearanceTokens(appearance: Appearance): TokenEntry[] {
  return APPEARANCE_ROLES.map((r) => entry(r.token(appearance), r.usedBy, r.chip(appearance), r.readOn(appearance)));
}

/** One row per appearance, one cell per role, in the palette's order */
export function paletteRows(): Array<{ appearance: Appearance; cells: Array<TokenEntry & { role: AppearanceRole }> }> {
  return APPEARANCES.map((appearance) => ({
    appearance,
    cells: appearanceTokens(appearance).map((cell, i) => ({ ...cell, role: APPEARANCE_ROLES[i] })),
  }));
}

/* ---------- role tokens, chart, the rest ---------- */

const onPage: ReadOn[] = [{ token: 'bg-primary', label: 'page' }];
const onSurface: ReadOn[] = [{ token: 'surface', label: 'surface' }];

/** The role tokens for a page's own elements: no component reads them */
export const ROLE_TOKENS: readonly TokenEntry[] = [
  entry('surface', 'The page, a primary `Section`', { kind: 'fill' }),
  entry('surface-raised', 'A primary `Card`, one step lighter than the page in dark mode', { kind: 'fill' }),
  entry('surface-overlay', 'A `Popup`, Menu dropdown or `Modal`, one step lighter than the page in dark mode', { kind: 'fill' }),
  entry('ink', 'Primary text', { kind: 'text' }, onSurface),
  entry('ink-secondary', 'Secondary text', { kind: 'text' }, onSurface),
  entry('ink-tertiary', 'Tertiary text', { kind: 'text' }, onSurface),
  entry('ink-placeholder', 'The placeholder of an outline or read-only `primary` field (the default `Input`)', { kind: 'text' }, onSurface),
  entry('line', 'The line of a `Divider` and the edge of a primary `Card`', { kind: 'ring' }),
  entry('line-strong', 'The edge of an unchecked `Checkbox`, `Radio` or `Switch`', { kind: 'ring' }),
  entry('selected', 'A checked accent `Checkbox`', { kind: 'fill' }),
  entry('on-selected', 'The mark of a checked accent `Checkbox`', { kind: 'text', on: '--color-selected' }, [{ token: 'selected', label: 'selected' }]),
];

/** The chart series: a copy of the palette of `@vaneui/charts`, for a page's own elements */
export const CHART_TOKENS: readonly TokenEntry[] = Array.from({ length: 8 }, (_, i) => entry(
  `chart-${i + 1}`,
  i === 0 ? 'Series 1, for your own elements; follows `--seed-accent`' : `Series ${i + 1}, for your own elements`,
  { kind: 'fill' },
));

/** Every other color: links, fields and toggles, dividers and the raised background */
export const OTHER_TOKENS: readonly TokenEntry[] = [
  entry('text-link', 'The text of a `Link`, apart from the accent', { kind: 'text' }, onPage),
  entry('text-filled-link', 'Link text on a filled surface, for your own elements: a `Link` on a fill takes the fill\'s text color', { kind: 'fill' }),
  entry('bg-raised', 'A primary `Card`, `Modal`, `Popup`, the open `Select` list and an outline `Button` in dark mode. Light mode leaves it unset, so they take the page color', { kind: 'fill' }),
  entry('bg-form', 'An outline `primary` `Input`, `Textarea` and `Select`, the box of a `Checkbox` or `Radio` and the track of an outline or ghost `Switch`', { kind: 'fill' }),
  entry('border-form', 'The 3:1 line of an outline `Input`, `Textarea` or `Select` in a neutral appearance', { kind: 'ring' }),
  entry('border-toggle', 'The 3:1 edge of an unchecked `Checkbox`, `Radio` or `Switch`, and the knob of an outline `Switch`', { kind: 'ring' }),
  entry('bg-toggle', 'The track of a filled `Switch` (the default) while it is off', { kind: 'fill' }),
  entry('bg-toggle-knob', 'The knob of a filled `Switch`', { kind: 'fill' }),
  entry('divider-segment', 'The divider between the segments of a `SegmentedControl`', { kind: 'ring' }),
  entry('divider-filled', 'Dividers and table row rules on a filled surface', { kind: 'line', on: '--color-bg-filled-accent' }),
];

/**
 * How the token tables draw a color token, for a list that draws every color as a square (All
 * Tokens): the chip of the role, chart or other token of that name, null for any other token
 */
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
