// The data behind stage 2 of the visual token reference: spacing, corners, control heights,
// shadows, motion, z-index and breakpoints, read from @vaneui/ui/tokens.json (lengths in px, a rem
// at 16px; durations in ms; aliases followed), the size steps of the components (which the file
// does not hold), and the all-tokens list: every token of the file in one row, by the CSS name the
// stylesheet declares or else its path. No React: the page's blocks (app/docs/reference/), the `.md`
// route and search (lib/reference/markdown.ts) all read it here. A token the library adds shows up
// in the all-tokens list by itself; the tests fail when a group the blocks draw gains one they miss.

import tokenFile from '@vaneui/ui/tokens.json' with { type: 'json' };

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

/** What the spacing group says of itself */
export const SPACING_DESCRIPTION = descriptionAt('spacing');

/* ---------- corners ---------- */

const radiusSteps = (group: 'surface' | 'control') => SIZES.map((size) => ({ size, px: lengthAt(`radius.${group}.${size}`), path: `radius.${group}.${size}` }));

export const RADII = {
  /** A surface (Card, Modal, Popup, Accordion) at the rounded shape; an Alert has its own, tighter corner */
  surface: radiusSteps('surface'),
  /** A control (Button, IconButton, the fields) at the rounded shape */
  control: radiusSteps('control'),
  surfaceDescription: descriptionAt('radius.surface'),
  controlDescription: descriptionAt('radius.control'),
  base: { px: lengthAt('radius.base'), css: requireCss('radius.base') },
  /** `--br-scale`: multiplies every corner; its description says where a control stops changing */
  scale: { value: numberAt('radius.scale'), css: requireCss('radius.scale'), description: descriptionAt('radius.scale') ?? '' },
  /** `--squircle-scale`: a squircle's radius as a multiple of the rounded one */
  squircleScale: { value: numberAt('radius.squircleScale'), css: requireCss('radius.squircleScale'), description: descriptionAt('radius.squircleScale') },
};

/** Where the default squircle and `rounded` look the same (Markdown inline code for names) */
export const SQUIRCLE_SUPPORT = 'The default shape, `squircle`, draws `corner-shape: squircle` at 2.4 times the radius. Browsers without `corner-shape` (Firefox, and Safari before 27.3) draw a squircle exactly like `rounded`.';

/** The corner scales the radius block draws a Card and a Button at */
export const CORNER_SCALES: readonly number[] = [0, 0.5, 1, 2];

/* ---------- control heights ---------- */

export const CONTROL_HEIGHTS: ReadonlyArray<{ size: Size; px: number; path: string }> = SIZES.map((size) => ({
  size,
  px: lengthAt(`controlHeight.${size}`),
  path: `controlHeight.${size}`,
}));
export const CONTROL_HEIGHTS_DESCRIPTION = descriptionAt('controlHeight');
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
  raised: 'A `<Card shadow>` at `md`; for your own raised elements',
  overlay: 'A `Popup`, the Menu dropdown, a `Tooltip` and the open `Select` list; for your own floating elements',
  dialog: 'A `Modal`; for your own dialogs',
  'ui-xs': 'A control at `xs` with `shadow` (`Button`, `Badge`, `Input`)',
  'ui-sm': 'A control at `sm` with `shadow`',
  'ui-md': 'A control at `md` with `shadow`',
  'ui-lg': 'A control at `lg` with `shadow`',
  'ui-xl': 'A control at `xl` with `shadow`',
  'layout-xs': 'A surface at `xs` with `shadow` (`Card`, `Modal`, `Popup`)',
  'layout-sm': 'A surface at `sm` with `shadow`',
  'layout-md': 'A surface at `md` with `shadow`',
  'layout-lg': 'A surface at `lg` with `shadow`',
  'layout-xl': 'A surface at `xl` with `shadow`',
  popup: 'A `Popup`, the Menu dropdown, a `Tooltip` and the open `Select` list; `--shadow-overlay` names it',
  modal: 'A `Modal`; `--shadow-dialog` names it',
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
  duration: 'Every transition of the components: overlays opening and closing, the Accordion, the `SegmentedControl` slide',
  'duration-slow': 'A panel or a sheet that crosses the screen, for your own animation',
};
const TIMING_USES: Record<string, string> = {
  timing: 'The ease-out curve every transition of the components runs on',
  'timing-enter': 'Something coming in, for your own animation: the same curve as `--transition-timing`',
  'timing-exit': 'Something leaving, for your own animation: an ease-in',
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
  overlay: 'An `Overlay` scrim',
  modal: 'A `Modal`',
  popup: 'A `Popup`, the Menu dropdown and a `Tooltip`',
};

export const Z_LAYERS: ReadonlyArray<{ name: string; css: string; value: number; description: string | null; usedBy: string | null }> = keysOf(FILE.zIndex).map((name) => ({
  name,
  css: requireCss(`zIndex.${name}`),
  value: numberAt(`zIndex.${name}`),
  description: descriptionAt(`zIndex.${name}`),
  usedBy: Z_USES[name] ?? null,
}));
export const Z_DESCRIPTION = descriptionAt('zIndex');

/** The props that act below each breakpoint */
export const BREAKPOINT_PROPS: Record<string, string[]> = {
  mobile: ['mobileStack', 'mobileHide', 'mobileShow', 'mobileWFull'],
  tablet: ['tabletStack', 'tabletHide', 'tabletShow', 'tabletWFull'],
  desktop: ['laptopStack', 'laptopHide', 'laptopShow', 'laptopWFull'],
};

export const BREAKPOINTS: ReadonlyArray<{ name: string; css: string; px: number; description: string | null; props: string[] }> = ['mobile', 'tablet', 'desktop'].map((name) => ({
  name,
  css: `--breakpoint-${name}`,
  px: lengthAt(`breakpoint.${name}`),
  description: descriptionAt(`breakpoint.${name}`),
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

/**
 * The gap and padding of the components at each size and screen width, in px: what the Design
 * Tokens page's "Steps by size" and "Padding on smaller screens" tables gave. tokens.json does not
 * hold them, so they are written here; a browser test (scripts/__tests__/size-steps.test.mjs) and
 * the site audit hold each against the rendered component. `draw` is the component the block
 * draws, and `measure` the CSS property it measures.
 */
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
    note: 'The parts of a Card or Modal pad on the same curve, and an Accordion row takes its inline padding.',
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
    note: 'The top and bottom padding. At lg and xl the side padding stops at 32px below 1024px and 16px below 768px.',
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

/**
 * What the tokens of each group are for, in the words a reader searches with: the list shows it
 * under the group's name, and its search finds every row of a group whose name or description
 * holds the words typed ("padding" finds the spacing steps, "elevation" the shadows)
 */
export const GROUP_DESCRIPTIONS: Record<TokenGroupId, string> = {
  color: 'The text, background, border and focus colors of each appearance in light and dark, the role colors for your own elements and the neutral ramp the grays are steps of.',
  typography: 'The font families and weights, and the font size, line height and letter spacing of Text and the titles at each size and screen width.',
  spacing: 'The steps of the spacing base: most paddings and gaps of the components are one of them.',
  radius: 'The corner radius of a surface (a Card, a Modal, a Popup) and of a control (a Button, a field) at each size, and the scales that multiply it.',
  height: 'The height of a Button, an IconButton, a field and an Avatar at each size.',
  shadow: 'The shadows of the components at each size, and the three levels of elevation: a raised Card, a Popup or Menu dropdown, and a Modal.',
  motion: 'How long the components take to change, and the curves they change along.',
  'z-index': 'The stacking order of overlays, modals and popups.',
  breakpoint: 'The screen widths the responsive props act below.',
  other: 'The opacity of a disabled control, the border width, the focus ring, the scrim of an overlay and the widths of a Modal.',
};

/** The group of a token by its path: colors and shadows of both schemes, then the file's own groups */
export function groupOf(path: string): TokenGroupId {
  const [top, second] = path.split('.');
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
  /** The scheme of a scheme color or shadow */
  scheme: Scheme | null;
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
  /** The tokens.json paths it shows: a light and a dark one for a scheme color or shadow */
  paths: string[];
  values: RowValue[];
  /** What tokens.json says of it: its own description, else the nearest group's */
  description: string | null;
  /** Its own descriptions only, which the row prints */
  own: string | null;
  /**
   * Where it has no description of its own and its group's says nothing of it: what uses it, in
   * plain words with names as Markdown inline code (motion, breakpoints, shadows, z-index)
   */
  note: string | null;
  /** The nearest group's description where it has none of its own, and that group's path ('' for the file) */
  inherited: { from: string; text: string } | null;
  /** What the copy button copies: `var(--name)`, or the path */
  copy: string;
  kind: SampleKind;
  /** The live custom property its sample paints with, when there is one */
  css: string | null;
}

interface Leaf { path: string; node: Json; type: string | null; own: string | null; inherited: { from: string; text: string } | null }

/** Every token of a file, in the file's order, with its `$type` and descriptions */
function leavesOf(file: Json): Leaf[] {
  const out: Leaf[] = [];
  const visit = (node: Json, path: string[], type: string | null, inherited: { from: string; text: string } | null) => {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return;
    const ownType = typeof node.$type === 'string' ? node.$type : type;
    if ('$value' in node) {
      out.push({ path: path.join('.'), node, type: ownType, own: typeof node.$description === 'string' ? node.$description : null, inherited });
      return;
    }
    const here = typeof node.$description === 'string' ? { from: path.join('.'), text: node.$description } : inherited;
    for (const key of keysOf(node)) visit(node[key], [...path, key], ownType, here);
  };
  visit(file, [], null, null);
  return out;
}

/**
 * The CSS name of a token: the one tokens.json names, else the stylesheet's name of a step of the
 * ramp (`--color-neutral-475`: @vaneui/ui 1.18 declares every step, the tuned ones too), a scheme
 * color or shadow, a transition or a breakpoint
 */
export function cssNameOf(path: string, node: Json | undefined = nodeAt(path)): string | null {
  const named = node?.$extensions?.['com.vaneui']?.css;
  if (typeof named === 'string') return named;
  const step = /^palette\.([\w-]+)\.([\w-]+)$/.exec(path);
  if (step) return `--color-${step[1]}-${step[2]}`;
  const m = /^(?:(?:light|dark)\.(color|shadow)|(transition|breakpoint))\.([\w-]+)$/.exec(path);
  return m ? `--${m[1] ?? m[2]}-${m[3]}` : null;
}

/** A color as the reference prints it: its hex, with the alpha when it is translucent */
export const colorText = (c: { hex: string; alpha: number }) => `${c.hex}${c.alpha < 1 ? ` at ${Math.round(c.alpha * 100)}%` : ''}`;
const round = (n: number, places = 2) => Math.round(n * 10 ** places) / 10 ** places || 0;

/** A token's value at a path, as text and as what a sample draws */
function rowValue(leaf: Leaf, file: Json): { value: RowValue; kind: SampleKind } {
  const scheme = /^(light|dark)\./.exec(leaf.path)?.[1] as Scheme | undefined ?? null;
  const base = { path: leaf.path, scheme };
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
  if (typeof raw === 'number' || typeof raw === 'string' || typeof raw === 'boolean') {
    return { value: { ...base, text: String(raw) }, kind: 'none' };
  }
  return { value: { ...base, text: JSON.stringify(raw) ?? '' }, kind: 'none' };
}

const unique = (texts: Array<string | null>) => {
  const list = [...new Set(texts.filter((t): t is string => Boolean(t)))];
  return list.length ? list.join(' ') : null;
};

/** What uses a token the file describes only by its group, from the data the blocks draw */
function noteOf(name: string): string | null {
  const shadow = /^--shadow-(.+)$/.exec(name);
  if (shadow) return SHADOW_USES[shadow[1]] ?? null;
  const transition = /^--transition-(.+)$/.exec(name);
  if (transition) return DURATION_USES[transition[1]] ?? TIMING_USES[transition[1]] ?? null;
  const breakpoint = BREAKPOINTS.find((b) => b.css === name);
  if (breakpoint) return `Below ${breakpoint.px}px: ${breakpoint.props.map((p) => `\`${p}\``).join(', ')}`;
  const z = Z_LAYERS.find((layer) => layer.css === name);
  return z?.usedBy ?? null;
}

/** A note as the page shows it: its inline code marks dropped */
export const plainText = (text: string) => text.replace(/`([^`]+)`/g, '$1');

/**
 * Every token of a file in one row each, in the file's order: a scheme color or shadow is one row
 * for its light and its dark token. A row is named by its CSS name, else by its tokens.json path.
 */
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
  return [...rows].map(([name, { leaves, values, kind }]) => {
    const own = unique(leaves.map((leaf) => leaf.own));
    const inheritedLeaves = leaves.filter((leaf) => !leaf.own && leaf.inherited);
    return {
      group: groupOf(leaves[0].path),
      name,
      paths: leaves.map((leaf) => leaf.path),
      values,
      description: unique(leaves.map((leaf) => leaf.own ?? leaf.inherited?.text ?? null)),
      own,
      note: own ? null : noteOf(name),
      inherited: inheritedLeaves.length
        ? { from: unique(inheritedLeaves.map((leaf) => leaf.inherited!.from)) ?? '', text: unique(inheritedLeaves.map((leaf) => leaf.inherited!.text))! }
        : null,
      copy: name.startsWith('--') ? `var(${name})` : name,
      kind,
      css: name.startsWith('--') ? name : null,
    };
  });
}

/** The rows of each group, in the order of ALL_TOKEN_GROUPS; a group the file has no token of is left out */
export function allTokenGroups(file: unknown = FILE): Array<{ id: TokenGroupId; label: string; rows: TokenRow[] }> {
  const rows = allTokenRows(file);
  return ALL_TOKEN_GROUPS.map((group) => ({ ...group, rows: rows.filter((row) => row.group === group.id) })).filter((group) => group.rows.length);
}

/** The descriptions the rows of a group take from the group they sit in, once each, the file's own and a scheme's left out */
export function groupLeads(rows: readonly TokenRow[]): Array<{ from: string; text: string }> {
  const leads = new Map<string, string>();
  for (const row of rows) {
    if (!row.inherited || row.own) continue;
    const { from, text } = row.inherited;
    if (!from || /^(light|dark)( (light|dark))?$/.test(from)) continue;
    leads.set(from, text);
  }
  return [...leads].map(([from, text]) => ({ from, text }));
}
