// No React: the page's blocks, the `.md` route and search all read it. Lengths in px, a rem at 16px.

import tokenFile from '@vaneui/ui/tokens.json' with { type: 'json' };
import { COLOR_USES } from './colorTokens';

export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export const SIZES: readonly Size[] = ['xs', 'sm', 'md', 'lg', 'xl'];
/** Desktop from 1024px up, tablet below 1024px, phone below 768px */
export type Width = 'desktop' | 'tablet' | 'phone';
export const WIDTHS: readonly Width[] = ['desktop', 'tablet', 'phone'];
export type Scheme = 'light' | 'dark';

type Json = { [key: string]: Json } & {
  $value?: unknown;
  $type?: string;
  $description?: string;
  $extensions?: { 'com.vaneui'?: { css?: string } };
};
interface Dimension { value: number; unit: string }
interface RawColor { hex: string; alpha?: number }
interface RawLayer { offsetX: Dimension; offsetY: Dimension; blur: Dimension; spread: Dimension; color: RawColor | string; inset?: boolean }

const FILE = tokenFile as unknown as Json;

/* ---------- reading the file ---------- */

/** The node at a dotted path (`light.shadow.raised`, `palette.neutral.950`) */
function nodeAt(path: string, file: Json = FILE): Json | undefined {
  return path.split('.').reduce<Json | undefined>((node, key) => (node && typeof node === 'object' ? node[key] : undefined), file);
}

/** A value with its aliases followed, anywhere in the file (`{transition.timing}`) */
function resolve(value: unknown, file: Json, depth = 0): unknown {
  const alias = typeof value === 'string' ? /^\{([\w.-]+)\}$/.exec(value) : null;
  if (!alias) return value;
  if (depth > 10) throw new Error(`tokens.json: the aliases from ${String(value)} run in a loop`);
  return resolve(nodeAt(alias[1], file)?.$value, file, depth + 1);
}

/** The value at a path, aliases followed; throws for a path that is no token */
function valueAt(path: string, file: Json = FILE): unknown {
  const node = nodeAt(path, file);
  if (!node || !('$value' in node)) throw new Error(`tokens.json has no token ${path}`);
  return resolve(node.$value, file);
}

/** A dimension in px, a rem at 16px; null for anything else */
export function pxOf(value: unknown): number | null {
  const d = value as Dimension | undefined;
  if (!d || typeof d !== 'object' || typeof d.value !== 'number') return null;
  if (d.unit === 'px') return d.value;
  if (d.unit === 'rem' || d.unit === 'em') return d.value * 16;
  return null;
}

/** A duration in ms; null for anything else */
export function msOf(value: unknown): number | null {
  const d = value as Dimension | undefined;
  if (!d || typeof d !== 'object' || typeof d.value !== 'number') return null;
  if (d.unit === 'ms') return d.value;
  if (d.unit === 's') return d.value * 1000;
  return null;
}

const lengthAt = (path: string, file: Json = FILE) => {
  const px = pxOf(valueAt(path, file));
  if (px === null) throw new Error(`tokens.json: ${path} is no length`);
  return px;
};
const numberAt = (path: string, file: Json = FILE) => {
  const value = valueAt(path, file);
  if (typeof value !== 'number') throw new Error(`tokens.json: ${path} is no number`);
  return value;
};
const cssAt = (path: string, file: Json = FILE) => nodeAt(path, file)?.$extensions?.['com.vaneui']?.css ?? null;
const descriptionAt = (path: string, file: Json = FILE) => nodeAt(path, file)?.$description ?? null;
const keysOf = (node: Json | undefined) => Object.keys(node ?? {}).filter((key) => !key.startsWith('$'));
const requireCss = (path: string) => {
  const css = cssAt(path);
  if (!css) throw new Error(`tokens.json gives ${path} no CSS name`);
  return css;
};

/* ---------- spacing ---------- */

/** `--spacing`, the unit most paddings and gaps multiply (a control's side padding follows its height) */
export const SPACING_BASE: { px: number; css: string } = { px: lengthAt('spacing.base'), css: requireCss('spacing.base') };

/** The steps of the spacing scale, named by their multiplier (4 is 16px) */
export const SPACING_STEPS: ReadonlyArray<{ step: number; px: number; path: string }> = keysOf(FILE.spacing)
  .filter((key) => /^\d+$/.test(key))
  .map((key) => ({ step: Number(key), px: lengthAt(`spacing.${key}`), path: `spacing.${key}` }));

/** How the scale is used, for the picture and the table of it (Markdown inline code for names) */
export const SPACING_USE = `Most paddings and gaps are a step of \`${SPACING_BASE.css}\`, which is ${SPACING_BASE.px}px: step 4 is four times it, ${4 * SPACING_BASE.px}px. The side padding of a control follows the control's height instead.`;

/* ---------- corners ---------- */

/** What each corner variable changes, in plain words (Markdown inline code for names) */
const RADIUS_USES = {
  base: 'The base of the corners of a `Card`, `Accordion`, `Alert`, `Modal` and `Popup`. A control such as a `Button` does not follow it.',
  scale: 'Below 1 corners are sharper (0 is square), above 1 a `Card`, `Modal` and `Popup` are rounder. A `pill` keeps its shape.',
  squircleScale: 'The radius of the default `squircle` shape as a multiple of the `rounded` one, in browsers that draw squircles',
};

const radiusSteps = (group: 'surface' | 'control') => SIZES.map((size) => ({ size, px: lengthAt(`radius.${group}.${size}`), path: `radius.${group}.${size}` }));

export const RADII = {
  /** A surface (Card, Modal, Popup, Accordion) at the rounded shape; an Alert has its own, tighter corner */
  surface: radiusSteps('surface'),
  /** A control (Button, IconButton, the fields) at the rounded shape */
  control: radiusSteps('control'),
  base: { px: lengthAt('radius.base'), css: requireCss('radius.base') },
  /** `--br-scale`: multiplies every corner */
  scale: { value: numberAt('radius.scale'), css: requireCss('radius.scale'), description: RADIUS_USES.scale },
  /** `--squircle-scale`: a squircle's radius as a multiple of the rounded one */
  squircleScale: { value: numberAt('radius.squircleScale'), css: requireCss('radius.squircleScale'), description: RADIUS_USES.squircleScale },
};
export const RADIUS_BASE_USE = RADIUS_USES.base;

/** Where the default squircle and `rounded` look the same (Markdown inline code for names) */
export const SQUIRCLE_SUPPORT = 'The default shape, `squircle`, is a softer curve that begins further from the corner. Firefox and older versions of Safari draw it like `rounded`.';

/** The corner scales the radius block draws a Card and a Button at */
export const CORNER_SCALES: readonly number[] = [0, 0.5, 1, 2];

/* ---------- control heights ---------- */

export const CONTROL_HEIGHTS: ReadonlyArray<{ size: Size; px: number; path: string }> = SIZES.map((size) => ({
  size,
  px: lengthAt(`controlHeight.${size}`),
  path: `controlHeight.${size}`,
}));
/** Which components stand level in a row (Markdown inline code for names) */
export const CONTROL_HEIGHTS_DESCRIPTION = 'Controls of one size are the same height: a `Button`, an `IconButton`, a field, a `NavLink`, a `MenuItem` and an `Avatar`.';
/** Button, IconButton, Input, Textarea and Select default to sm */
export const DEFAULT_CONTROL_SIZE: Size = 'sm';

/* ---------- shadows ---------- */

/** One layer of a shadow, in px, with its color */
export interface ShadowLayer {
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
  color: { hex: string; alpha: number };
  inset?: boolean;
}

function layersAt(path: string, file: Json = FILE): ShadowLayer[] {
  const value = valueAt(path, file);
  if (!Array.isArray(value)) throw new Error(`tokens.json: ${path} is no shadow`);
  return (value as RawLayer[]).map((layer) => {
    const color = resolve(layer.color, file) as RawColor;
    const len = (key: 'offsetX' | 'offsetY' | 'blur' | 'spread') => pxOf(resolve(layer[key], file)) ?? 0;
    return {
      offsetX: len('offsetX'),
      offsetY: len('offsetY'),
      blur: len('blur'),
      spread: len('spread'),
      color: { hex: color.hex.toLowerCase(), alpha: color.alpha ?? 1 },
      ...(layer.inset ? { inset: true } : {}),
    };
  });
}

/** A shadow as CSS writes it: `0px 6px 12px -3px #000000 at 10%` */
export function shadowText(layers: readonly ShadowLayer[]): string {
  if (!layers.length) return 'none';
  return layers.map((l) => `${l.inset ? 'inset ' : ''}${[l.offsetX, l.offsetY, l.blur, l.spread].map((n) => `${n}px`).join(' ')} ${colorText(l.color)}`).join(', ');
}

/** What casts each shadow, in plain words (Markdown inline code for names) */
const SHADOW_USES: Record<string, string> = {
  color: 'The color of every shadow, set as its red, green and blue numbers (0 0 0 is black)',
  alpha: 'How strong the first layer of a shadow is',
  'alpha-soft': 'How strong the second, smaller layer of a shadow is',
  raised: 'The shadow of a `<Card shadow>` at `md`, for your own raised elements',
  overlay: 'The shadow of a `Popup`, the Menu dropdown, a `Tooltip` and the open `Select` list, for your own floating elements',
  dialog: 'The shadow of a `Modal`, for your own dialogs',
  ...Object.fromEntries(SIZES.flatMap((size) => [
    [`ui-${size}`, `A \`Button\`, \`Badge\` or \`Input\` at \`${size}\` with \`shadow\`, and the selected part of a \`SegmentedControl\``],
    [`layout-${size}`, `A \`Card\`, \`Accordion\`, \`Alert\` or \`Section\` at \`${size}\` with \`shadow\``],
  ])),
  popup: 'A `Popup`, the Menu dropdown, a `Tooltip` and the open `Select` list; for your own elements use `--shadow-overlay`',
  modal: 'A `Modal`; for your own dialogs use `--shadow-dialog`',
};

/** The elevation tokens first, then the `ui-*` and `layout-*` steps, light and dark */
export const SHADOWS: ReadonlyArray<{ name: string; css: string; light: ShadowLayer[]; dark: ShadowLayer[]; usedBy: string }> = [
  'raised', 'overlay', 'dialog', ...SIZES.map((s) => `ui-${s}`), ...SIZES.map((s) => `layout-${s}`),
].map((name) => ({
  name,
  css: `--shadow-${name}`,
  light: layersAt(`light.shadow.${name}`),
  dark: layersAt(`dark.shadow.${name}`),
  usedBy: SHADOW_USES[name],
}));

/* ---------- motion ---------- */

const DURATION_USES: Record<string, string> = {
  'duration-fast': 'A hover, a toggle or a tooltip, for your own animation',
  duration: 'Most transitions of the components, such as the Accordion and the `SegmentedControl` slide. A Menu keeps its own 150ms. For a `Modal`, `Popup` or `Overlay`, set the `transitionDuration` prop to the same time.',
  'duration-slow': 'A panel or a sheet that crosses the screen, for your own animation',
};
const TIMING_USES: Record<string, string> = {
  timing: 'Every transition of the components: it starts fast and slows down',
  'timing-enter': 'Something coming in, for your own animation: the same curve as `--transition-timing`',
  'timing-exit': 'Something leaving, for your own animation: it starts slowly and speeds up',
};

export const DURATIONS: ReadonlyArray<{ name: string; css: string; ms: number; description: string | null }> = ['duration-fast', 'duration', 'duration-slow'].map((name) => {
  const ms = msOf(valueAt(`transition.${name}`));
  if (ms === null) throw new Error(`tokens.json: transition.${name} is no duration`);
  return { name, css: `--transition-${name}`, ms, description: descriptionAt(`transition.${name}`) ?? DURATION_USES[name] };
});

export const TIMINGS: ReadonlyArray<{ name: string; css: string; points: [number, number, number, number]; description: string | null }> = ['timing', 'timing-enter', 'timing-exit'].map((name) => {
  const points = valueAt(`transition.${name}`);
  if (!Array.isArray(points) || points.length !== 4) throw new Error(`tokens.json: transition.${name} is no cubic-bezier`);
  return { name, css: `--transition-${name}`, points: points as [number, number, number, number], description: descriptionAt(`transition.${name}`) ?? TIMING_USES[name] };
});

/** A curve as CSS writes it */
export const curveText = (points: readonly number[]) => `cubic-bezier(${points.join(', ')})`;

/* ---------- z-index and breakpoints ---------- */

const Z_USES: Record<string, string> = {
  overlay: 'An `Overlay`, the backdrop over the page',
  modal: 'A `Modal`',
  popup: 'A `Popup`, the Menu dropdown and a `Tooltip`',
};

export const Z_LAYERS: ReadonlyArray<{ name: string; css: string; value: number; usedBy: string | null }> = keysOf(FILE.zIndex).map((name) => ({
  name,
  css: requireCss(`zIndex.${name}`),
  value: numberAt(`zIndex.${name}`),
  usedBy: Z_USES[name] ?? null,
}));
export const Z_DESCRIPTION = 'A layer with a higher number covers one with a lower number. Of two open overlays, the one opened last is on top.';

/** The props that act below each breakpoint */
export const BREAKPOINT_PROPS: Record<string, string[]> = {
  mobile: ['mobileStack', 'mobileHide', 'mobileShow', 'mobileWFull'],
  tablet: ['tabletStack', 'tabletHide', 'tabletShow', 'tabletWFull'],
  desktop: ['laptopStack', 'laptopHide', 'laptopShow', 'laptopWFull'],
};

export const BREAKPOINTS: ReadonlyArray<{ name: string; css: string; px: number; props: string[] }> = ['mobile', 'tablet', 'desktop'].map((name) => ({
  name,
  css: `--breakpoint-${name}`,
  px: lengthAt(`breakpoint.${name}`),
  props: BREAKPOINT_PROPS[name],
}));

/** The ruler of the breakpoints block runs from a small phone to a wide desktop */
export const RULER = { from: 320, to: 1440 };

/* ---------- the size steps of the components ---------- */

const LAYOUT_BOXES = ['Row', 'Col', 'Stack', 'Card', 'Grid2', 'Grid3', 'Grid4', 'Grid5', 'Grid6'];

/** [desktop, tablet, phone] in px at each size */
type Steps = Record<Size, [number, number, number]>;
const steps = (values: Steps): Record<Size, Record<Width, number>> => Object.fromEntries(
  SIZES.map((size) => [size, { desktop: values[size][0], tablet: values[size][1], phone: values[size][2] }]),
) as Record<Size, Record<Width, number>>;
const same = (xs: number, sm: number, md: number, lg: number, xl: number): Steps => ({ xs: [xs, xs, xs], sm: [sm, sm, sm], md: [md, md, md], lg: [lg, lg, lg], xl: [xl, xl, xl] });

/** tokens.json does not hold them, so they are written here; size-steps.test.mjs and the audit check each one. */
export const SIZE_STEPS: ReadonlyArray<{
  what: string;
  components: string[];
  draw: string;
  measure: 'gap' | 'padding-block';
  values: Record<Size, Record<Width, number>>;
  note?: string;
}> = [
  { what: 'Gap of a layout box', components: LAYOUT_BOXES, draw: 'Row', measure: 'gap', values: steps(same(8, 12, 16, 24, 32)) },
  {
    what: 'Padding of a Card or Modal', components: ['Card', 'Modal'], draw: 'Card', measure: 'padding-block',
    values: steps({ xs: [12, 12, 8], sm: [16, 16, 12], md: [24, 20, 16], lg: [32, 24, 20], xl: [40, 32, 24] }),
    note: 'The parts of a Card or Modal have the same padding, and a row of an Accordion has the same side padding.',
  },
  {
    what: 'Padding of a Popup or Alert', components: ['Popup', 'Alert'], draw: 'Alert', measure: 'padding-block',
    values: steps({ xs: [8, 8, 6], sm: [12, 10, 8], md: [16, 12, 10], lg: [20, 16, 12], xl: [24, 20, 16] }),
  },
  {
    what: 'Padding of a Stack', components: ['Stack'], draw: 'Stack', measure: 'padding-block',
    values: steps({ xs: [8, 8, 4], sm: [12, 10, 8], md: [16, 12, 8], lg: [24, 16, 12], xl: [32, 24, 16] }),
  },
  {
    what: 'Padding of a Section', components: ['Section'], draw: 'Section', measure: 'padding-block',
    values: steps({ xs: [24, 12, 8], sm: [36, 18, 12], md: [48, 24, 16], lg: [72, 36, 24], xl: [96, 48, 32] }),
    note: 'At lg and xl the side padding is at most 32px on a tablet and 16px on a phone.',
  },
  {
    what: 'Gap in a Section', components: ['Section'], draw: 'Section', measure: 'gap',
    values: steps({ xs: [16, 12, 8], sm: [24, 18, 12], md: [32, 24, 16], lg: [48, 36, 24], xl: [64, 48, 32] }),
  },
  { what: 'Icon to label gap in a Button', components: ['Button'], draw: 'Button', measure: 'gap', values: steps(same(4, 6, 6, 8, 8)) },
];

/** Three px values as a caption gives them: desktop, tablet and phone */
export const stepsText = (at: Record<Width, number>) => WIDTHS.map((w) => at[w]).join(' · ');

/* ---------- every token ---------- */

/** The groups of the all-tokens list, as tokens.json groups its tokens */
export const ALL_TOKEN_GROUPS: ReadonlyArray<{ id: TokenGroupId; label: string }> = [
  { id: 'color', label: 'Color' },
  { id: 'typography', label: 'Typography' },
  { id: 'spacing', label: 'Spacing' },
  { id: 'radius', label: 'Radius' },
  { id: 'height', label: 'Control height' },
  { id: 'shadow', label: 'Shadow' },
  { id: 'motion', label: 'Motion' },
  { id: 'z-index', label: 'Z-index' },
  { id: 'breakpoint', label: 'Breakpoints' },
  { id: 'other', label: 'Other' },
];
export type TokenGroupId = 'color' | 'typography' | 'spacing' | 'radius' | 'height' | 'shadow' | 'motion' | 'z-index' | 'breakpoint' | 'other';

/** What each group's tokens are for, in a reader's words: shown under its name, and searched ("padding" finds spacing) */
export const GROUP_DESCRIPTIONS: Record<TokenGroupId, string> = {
  color: 'The text, background, border and focus colors of each appearance in light and dark, the role and chart colors for your own elements, and the ramp of neutral grays. To change a gray of the components, change the token that uses it, not the ramp. The values for a system set to higher contrast have their own label.',
  typography: 'The font families and weights, and the font size, line height and letter spacing of Text and the titles at each size and screen width. In a Card, a Modal or a Popup, a Text without a size is 14px.',
  spacing: 'The steps that most paddings and gaps of the components are taken from. A step is named by how many times the base it is.',
  radius: 'The corner radius of a surface (a Card, a Modal, a Popup) and of a control (a Button, a field) at each size in the rounded shape, and the scales that make corners rounder or sharper.',
  height: 'The height of a Button, an IconButton, a field, a NavLink, a MenuItem and an Avatar at each size.',
  shadow: 'The shadows of the components at each size, and the three levels of elevation: a raised Card, a Popup or Menu dropdown, and a Modal.',
  motion: 'How long the components take to change, and the curves they change along.',
  'z-index': 'The stacking order of overlays, modals and popups.',
  breakpoint: 'The screen widths the responsive props act below.',
  other: 'The widths of a Container and a Modal, the padding of a Card, the focus ring, the border width, the backdrop of an overlay and the opacity of a disabled control.',
};

/** The group of a token by its path: colors and shadows of both schemes, then the file's own groups */
export function groupOf(path: string): TokenGroupId {
  const [top, second] = path.replace(/^moreContrast\./, '').split('.');
  if (top === 'palette' || ((top === 'light' || top === 'dark') && second === 'color')) return 'color';
  if ((top === 'light' || top === 'dark') && second === 'shadow') return 'shadow';
  const byTop: Record<string, TokenGroupId> = { typography: 'typography', spacing: 'spacing', radius: 'radius', controlHeight: 'height', transition: 'motion', zIndex: 'z-index', breakpoint: 'breakpoint' };
  return byTop[top] ?? 'other';
}

/** How a row draws its token */
export type SampleKind = 'color' | 'shadow' | 'length' | 'duration' | 'curve' | 'type' | 'family' | 'none';

/** One value of a row: a token at one path, as text and as what its sample draws */
export interface RowValue {
  path: string;
  /** The scheme of a scheme color or shadow, and of the overlay's backdrop */
  scheme: Scheme | null;
  /** What a color becomes when the system asks for more contrast */
  moreContrast: boolean;
  text: string;
  /** A color: its hex and alpha */
  color?: { hex: string; alpha: number };
  /** A length in px, a duration in ms */
  amount?: number;
  /** A curve's points */
  points?: number[];
  /** A shadow's layers */
  layers?: ShadowLayer[];
  /** A type style: size and line height in px, weight */
  type?: { fontSize: number; lineHeight: number; weight: number };
}

/** One row of the all-tokens list */
export interface TokenRow {
  group: TokenGroupId;
  /** The CSS name the stylesheet declares, else the token's tokens.json path */
  name: string;
  /** The tokens.json paths it shows: a light and a dark one for a scheme color or shadow, then those of more contrast */
  paths: string[];
  values: RowValue[];
  /** What the token is for, in the site's words; null for one the site does not know yet */
  note: string | null;
  /** What the copy button copies: `var(--name)`, or the path */
  copy: string;
  kind: SampleKind;
  /** The live custom property its sample paints with, when there is one */
  css: string | null;
}

interface Leaf { path: string; node: Json; type: string | null }

/** Every token of a file, in the file's order, with its `$type` */
function leavesOf(file: Json): Leaf[] {
  const out: Leaf[] = [];
  const visit = (node: Json, path: string[], type: string | null) => {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return;
    const ownType = typeof node.$type === 'string' ? node.$type : type;
    if ('$value' in node) {
      out.push({ path: path.join('.'), node, type: ownType });
      return;
    }
    for (const key of keysOf(node)) visit(node[key], [...path, key], ownType);
  };
  visit(file, [], null);
  return out;
}

/** From tokens.json, else as the stylesheet names it (`--color-neutral-475`). */
export function cssNameOf(path: string, node: Json | undefined = nodeAt(path)): string | null {
  const named = node?.$extensions?.['com.vaneui']?.css;
  if (typeof named === 'string') return named;
  const step = /^palette\.([\w-]+)\.([\w-]+)$/.exec(path);
  if (step) return `--color-${step[1]}-${step[2]}`;
  const m = /^(?:(?:moreContrast\.)?(?:light|dark)\.(color|shadow)|(transition|breakpoint))\.([\w-]+)$/.exec(path);
  return m ? `--${m[1] ?? m[2]}-${m[3]}` : null;
}

/** A color as the reference prints it: its hex, with the alpha when it is translucent */
export const colorText = (c: { hex: string; alpha: number }) => `${c.hex}${c.alpha < 1 ? ` at ${Math.round(c.alpha * 100)}%` : ''}`;
const round = (n: number, places = 2) => Math.round(n * 10 ** places) / 10 ** places || 0;

/** A token's value at a path, as text and as what a sample draws */
function rowValue(leaf: Leaf, file: Json): { value: RowValue; kind: SampleKind } {
  const schemed = /^(moreContrast\.)?(light|dark)\.|^overlay\.background\.(light|dark)$/.exec(leaf.path);
  const base = { path: leaf.path, scheme: (schemed?.[2] ?? schemed?.[3] ?? null) as Scheme | null, moreContrast: Boolean(schemed?.[1]) };
  const raw = resolve(leaf.node.$value, file);
  if (raw && typeof raw === 'object' && !Array.isArray(raw) && typeof (raw as RawColor).hex === 'string') {
    const color = { hex: (raw as RawColor).hex.toLowerCase(), alpha: (raw as RawColor).alpha ?? 1 };
    return { value: { ...base, text: colorText(color), color }, kind: 'color' };
  }
  if (leaf.type === 'shadow' && Array.isArray(raw)) {
    const layers = layersAt(leaf.path, file);
    return { value: { ...base, text: shadowText(layers), layers }, kind: 'shadow' };
  }
  if (leaf.type === 'typography' && raw && typeof raw === 'object') {
    const v = raw as { fontSize: unknown; lineHeight: unknown; fontWeight: unknown; letterSpacing?: unknown };
    const fontSize = pxOf(resolve(v.fontSize, file)) ?? 0;
    const lineHeight = round(fontSize * Number(resolve(v.lineHeight, file)));
    const weight = Number(resolve(v.fontWeight, file));
    const spacing = pxOf(resolve(v.letterSpacing, file)) ?? 0;
    const parts = [`${fontSize}/${lineHeight}px`, `weight ${weight}`];
    if (spacing) parts.push(`letter spacing ${round(spacing / fontSize, 4)}em`);
    return { value: { ...base, text: parts.join(', '), type: { fontSize, lineHeight, weight } }, kind: 'type' };
  }
  if (leaf.type === 'cubicBezier' && Array.isArray(raw)) {
    return { value: { ...base, text: curveText(raw as number[]), points: raw as number[] }, kind: 'curve' };
  }
  if (leaf.type === 'fontFamily') {
    return { value: { ...base, text: ([] as unknown[]).concat(raw).join(', ') }, kind: 'family' };
  }
  if (leaf.type === 'duration') {
    const ms = msOf(raw) ?? 0;
    return { value: { ...base, text: `${ms}ms`, amount: ms }, kind: 'duration' };
  }
  if (raw && typeof raw === 'object' && 'unit' in raw) {
    const d = raw as Dimension;
    const px = pxOf(d);
    if (px === null) return { value: { ...base, text: `${d.value}${d.unit}` }, kind: 'none' };
    return { value: { ...base, text: d.unit === 'px' ? `${px}px` : `${px}px (${d.value}${d.unit})`, amount: px }, kind: 'length' };
  }
  // tokens.json gives a letter spacing as a number; the stylesheet declares it in em
  if (typeof raw === 'number' && leaf.path.startsWith('typography.letterSpacing.')) return { value: { ...base, text: `${raw}em` }, kind: 'none' };
  if (typeof raw === 'number' || typeof raw === 'string' || typeof raw === 'boolean') {
    return { value: { ...base, text: String(raw) }, kind: 'none' };
  }
  return { value: { ...base, text: JSON.stringify(raw) ?? '' }, kind: 'none' };
}

/** What each step of the neutral ramp paints */
const NEUTRAL_USES: Record<string, string> = {
  50: 'Primary text in dark mode, and the secondary background in light mode',
  100: 'Tertiary background in light mode',
  150: 'The secondary and tertiary hover background in light mode, for your own elements',
  200: 'Borders in light mode, and the filled primary background in dark mode',
  300: 'The divider of a `SegmentedControl` in light mode, and in dark mode the knob of a `Switch` that is off',
  325: 'Secondary text in dark mode',
  400: 'Tertiary text in dark mode',
  475: 'The line of an outline field in dark mode',
  500: 'The line of an outline field in light mode, and the edge of an unchecked `Checkbox` in light and dark mode',
  550: 'Tertiary text in light mode, and the filled secondary background in dark mode',
  600: 'Secondary text and the filled secondary background in light mode',
  700: 'The secondary pressed background in dark mode, for your own elements',
  750: 'The divider of a `SegmentedControl` in dark mode, and the primary and tertiary pressed background there for your own elements',
  775: 'The secondary and tertiary hover background in dark mode, for your own elements',
  800: 'Borders and the tertiary background in dark mode',
  900: 'The filled primary background in light mode, and a `Card` in dark mode',
  950: 'Primary text in light mode, and the page in dark mode',
};

/** The tokens that no block of the Design Tokens page describes, by their tokens.json path */
const TOKEN_USES: Record<string, string> = {
  'typography.fontFamily.sans': 'Text, buttons and fields, and the titles too until you set `--font-heading`',
  'typography.fontFamily.serif': 'Text with `fontSerif`',
  'typography.fontFamily.heading': 'A `Title`, `SectionTitle` and `PageTitle`',
  'typography.fontFamily.mono': '`Code`, and text with `fontMono`',
  'typography.lineHeight.base': 'The line height of a `Link` that has a size, such as `<Link sm>`',
  'typography.letterSpacing.base': 'The letter spacing of body text, links and a `Title`',
  'typography.letterSpacing.display': 'The letter spacing of a `SectionTitle`',
  'spacing.base': 'The base that every spacing step multiplies',
  ...Object.fromEntries(Object.entries(RADIUS_USES).map(([name, use]) => [`radius.${name}`, use])),
  'opacity.disabled': 'How faint a disabled control looks',
  'borderWidth.default': 'The border of a `Card`, a field and an outline control',
  'focusRing.width': 'How thick the ring around a focused `Button`, `Checkbox` or `Link` is',
  'focusRing.offset': 'The space between a focused `Button`, `Checkbox` or `Link` and its ring',
  'overlay.background.light': 'The backdrop behind a `Modal` or an `Overlay`',
  'overlay.background.dark': 'The backdrop behind a `Modal` or an `Overlay`',
  'overlay.blur': 'How much an `Overlay` with `backdropBlur` blurs the page behind it',
  'overlay.modalWidth.default': 'The width of a `Modal` at `md`, for your own dialogs. A `Modal` reads the width of its own size.',
};

const SCREENS: Record<string, string> = { base: 'screens from 1024px up', tablet: 'screens from 768 to 1023px', mobile: 'screens below 768px' };

/** The tokens of one family, whose name says the size, the mode or the screen */
const FAMILY_USES: ReadonlyArray<[RegExp, (...parts: string[]) => string | null | undefined]> = [
  [/^palette\.neutral\.(\d+)$/, (step) => NEUTRAL_USES[step]],
  [/^(?:moreContrast\.)?(?:light|dark)\.color\.(.+)$/, (name) => COLOR_USES.get(`--color-${name}`)],
  [/^(?:light|dark)\.shadow\.(.+)$/, (name) => SHADOW_USES[name]],
  [/^typography\.fontWeight\.(\w)(\w+)$/, (first, rest) => `Text with \`font${first.toUpperCase()}${rest}\``],
  [/^typography\.fontSizeUnit\.(\w+)$/, (size) => `The font size of \`Text\`, a \`Link\`, a \`List\` and a \`Table\` at \`${size}\`${size === DEFAULT_CONTROL_SIZE ? ', and by default of a `Label`, a `NavLink` and a `MenuItem`' : ''}, as a multiple of 2px`],
  [/^typography\.[\w-]+\.\w+\.(base|tablet|mobile)$/, (screen) => `On ${SCREENS[screen]}`],
  [/^radius\.surface\.(\w+)$/, (size) => `The \`rounded\` corner of a \`Card\`, \`Modal\`, \`Popup\` and \`Accordion\` at \`${size}\``],
  [/^(radius\.control|controlHeight)\.(\w+)$/, (group, size) => `The ${group === 'controlHeight' ? 'height' : '`rounded` corner'} of a \`Button\`, \`IconButton\` and field at \`${size}\`${size === DEFAULT_CONTROL_SIZE ? ', the default size' : ''}`],
  [/^transition\.(.+)$/, (name) => DURATION_USES[name] ?? TIMING_USES[name]],
  [/^zIndex\.(.+)$/, (name) => Z_USES[name]],
  [/^breakpoint\.(.+)$/, (name) => {
    const breakpoint = BREAKPOINTS.find((b) => b.name === name);
    return breakpoint && `Below ${breakpoint.px}px: ${breakpoint.props.map((p) => `\`${p}\``).join(', ')}`;
  }],
  [/^containerWidth\.(\w+)$/, (size) => `The widest a \`Container\` gets at \`${size}\``],
  [/^surfacePadding\.(\w+)\.(base|tablet|mobile)$/, (size, screen) => `The padding of a \`Card\` and a \`Modal\` at \`${size}\`, on ${SCREENS[screen]}`],
  [/^overlay\.modalWidth\.(\w+)$/, (size) => `A \`Modal\` at \`${size}\``],
];

/** In the site's words: tokens.json explains to a library author how a value was chosen, so its text is not shown. */
function noteOf(path: string): string | null {
  if (path in TOKEN_USES) return TOKEN_USES[path];
  for (const [pattern, note] of FAMILY_USES) {
    const match = pattern.exec(path);
    if (match) return note(...match.slice(1)) ?? null;
  }
  return null;
}

/** A note as the page shows it: its inline code marks dropped */
export const plainText = (text: string) => text.replace(/`([^`]+)`/g, '$1');

/** What a value of a row with several is for: `Light`, or `Dark, more contrast`; null for the only value of a row */
export function valueLabel(row: TokenRow, { scheme, moreContrast }: RowValue): string | null {
  if (!scheme || (row.values.length === 1 && !moreContrast)) return null;
  return `${scheme === 'light' ? 'Light' : 'Dark'}${moreContrast ? ', more contrast' : ''}`;
}

/** In the file's order. The tokens of one CSS name are one row: light, dark and what more contrast makes of them. */
export function allTokenRows(file: unknown = FILE): TokenRow[] {
  const json = file as Json;
  const rows = new Map<string, { leaves: Leaf[]; values: RowValue[]; kind: SampleKind }>();
  for (const leaf of leavesOf(json)) {
    const css = cssNameOf(leaf.path, leaf.node);
    const name = css ?? leaf.path;
    const { value, kind } = rowValue(leaf, json);
    const row = rows.get(name) ?? { leaves: [], values: [], kind };
    row.leaves.push(leaf);
    row.values.push(value);
    rows.set(name, row);
  }
  return [...rows].map(([name, { leaves, values, kind }]) => ({
    group: groupOf(leaves[0].path),
    name,
    paths: leaves.map((leaf) => leaf.path),
    values,
    note: noteOf(leaves[0].path),
    copy: name.startsWith('--') ? `var(${name})` : name,
    kind,
    css: name.startsWith('--') ? name : null,
  }));
}

/** The rows of each group, in the order of ALL_TOKEN_GROUPS; a group the file has no token of is left out */
export function allTokenGroups(file: unknown = FILE): Array<{ id: TokenGroupId; label: string; rows: TokenRow[] }> {
  const rows = allTokenRows(file);
  return ALL_TOKEN_GROUPS.map((group) => ({ ...group, rows: rows.filter((row) => row.group === group.id) })).filter((group) => group.rows.length);
}
