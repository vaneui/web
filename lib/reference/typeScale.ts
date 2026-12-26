// The type data behind the visual token reference: the scale of Text, Title, SectionTitle and
// PageTitle at each size and screen width, the steps the type specimen shows, and the control and
// panel scales. The scale is read from the `typography` group of @vaneui/ui/tokens.json (in px, a
// rem at 16px, the line height there a share of the font size), so a change in the library reaches
// the reference; a component, size or width the reference shows that the file does not give fails
// here, naming it. A browser test renders every component and size (scripts/__tests__/
// type-scale.test.mjs), and the site audit compares each specimen with its caption.

import tokenFile from '@vaneui/ui/tokens.json' with { type: 'json' };

export type TextComponent = 'Text' | 'Title' | 'SectionTitle' | 'PageTitle';
export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const TEXT_COMPONENTS: readonly TextComponent[] = ['Text', 'Title', 'SectionTitle', 'PageTitle'];
export const SIZES: readonly Size[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/** A font size and its line height, in px */
export interface TypePair {
  fontSize: number;
  lineHeight: number;
}

/** Desktop from 1024px up, tablet below 1024px, phone below 768px */
export type Width = 'desktop' | 'tablet' | 'phone';
export const WIDTHS: readonly Width[] = ['desktop', 'tablet', 'phone'];
export const WIDTH_LABELS: Record<Width, string> = { desktop: 'Desktop', tablet: 'Tablet', phone: 'Phone' };

/** One component at one size */
export interface TypeStyle extends Record<Width, TypePair> {
  component: TextComponent;
  size: Size;
  weight: number;
  /** In em */
  letterSpacing: number;
}

/** The name tokens.json gives each component, and the tier it gives each width */
const FILE_NAME: Record<TextComponent, string> = { Text: 'text', Title: 'title', SectionTitle: 'section-title', PageTitle: 'page-title' };
const FILE_TIER: Record<Width, string> = { desktop: 'base', tablet: 'tablet', phone: 'mobile' };

type Json = { [key: string]: Json } & { $value?: unknown };
interface Dimension { value: number; unit: string }
interface Typography { fontSize: Dimension; lineHeight: number | string; fontWeight: number | string; letterSpacing?: Dimension | string }

/** A value of the file, aliases followed (`{typography.fontWeight.semibold}`) */
function resolve(file: Json, value: unknown, depth = 0): unknown {
  const alias = typeof value === 'string' ? /^\{([\w.-]+)\}$/.exec(value) : null;
  if (!alias) return value;
  if (depth > 10) throw new Error(`tokens.json: the aliases from ${String(value)} run in a loop`);
  const node = alias[1].split('.').reduce<Json | undefined>((n, k) => n?.[k], file);
  return resolve(file, node?.$value, depth + 1);
}

/** A dimension in px: a rem at 16px */
function pxOf(value: unknown, where: string): number {
  const d = value as Dimension | undefined;
  if (!d || typeof d.value !== 'number') throw new Error(`tokens.json: ${where} is no dimension`);
  if (d.unit === 'px') return d.value;
  if (d.unit === 'rem' || d.unit === 'em') return d.value * 16;
  throw new Error(`tokens.json: ${where} is in ${d.unit}, not px or rem`);
}

const round = (n: number, places: number) => {
  const f = 10 ** places;
  return Math.round(n * f) / f || 0;
};

/**
 * The type scale of a token file: each component at xs to xl, with its size and line height in px
 * at desktop, tablet and phone, its weight and its letter spacing in em. Throws when the file has no
 * entry for a component, a size or a width the reference shows.
 */
export function typeScaleFrom(file: unknown): TypeStyle[] {
  const json = file as Json;
  const group = json?.typography;
  if (!group) throw new Error('tokens.json has no typography group');
  return TEXT_COMPONENTS.flatMap((component) => {
    const name = FILE_NAME[component];
    const sizes = group[name];
    if (!sizes) throw new Error(`tokens.json has no typography.${name}, the type scale of ${component}`);
    return SIZES.map((size) => {
      if (!sizes[size]) throw new Error(`tokens.json has no typography.${name}.${size}, ${component} ${size}`);
      const at = {} as Record<Width, TypePair & { weight: number; letterSpacing: number }>;
      for (const width of WIDTHS) {
        const tier = FILE_TIER[width];
        const where = `typography.${name}.${size}.${tier}`;
        const v = resolve(json, sizes[size][tier]?.$value) as Typography | undefined;
        if (!v || typeof v !== 'object') throw new Error(`tokens.json has no ${where}, ${component} ${size} on a ${width} screen`);
        const fontSize = pxOf(resolve(json, v.fontSize), `${where}.fontSize`);
        const ratio = Number(resolve(json, v.lineHeight));
        const weight = Number(resolve(json, v.fontWeight));
        if (!Number.isFinite(ratio) || !Number.isFinite(weight)) throw new Error(`tokens.json: ${where} gives no line height or weight`);
        const spacing = v.letterSpacing === undefined ? 0 : pxOf(resolve(json, v.letterSpacing), `${where}.letterSpacing`);
        at[width] = { fontSize, lineHeight: round(fontSize * ratio, 2), weight, letterSpacing: round(spacing / fontSize, 4) };
      }
      const pairOf = (width: Width): TypePair => ({ fontSize: at[width].fontSize, lineHeight: at[width].lineHeight });
      return {
        component,
        size,
        desktop: pairOf('desktop'),
        tablet: pairOf('tablet'),
        phone: pairOf('phone'),
        weight: at.desktop.weight,
        letterSpacing: at.desktop.letterSpacing,
      };
    });
  });
}

/** The four text components at xs to xl, in component order, as the installed tokens.json gives them */
export const TYPE_SCALE: readonly TypeStyle[] = typeScaleFrom(tokenFile);

/** A style's name as the reference writes it: `SectionTitle lg` */
export const styleName = (style: { component: string; size: string }) => `${style.component} ${style.size}`;

/** One step of the specimen: a desktop size and line height, and the styles that render it */
export interface TypeStep {
  desktop: TypePair;
  /** In component order (Text, Title, SectionTitle, PageTitle); the first is the specimen's sample */
  uses: TypeStyle[];
}

/** The distinct desktop steps, largest first, each with the component and size combinations that use it */
export function typeSteps(): TypeStep[] {
  const steps = new Map<string, TypeStep>();
  for (const style of TYPE_SCALE) {
    const key = `${style.desktop.fontSize}/${style.desktop.lineHeight}`;
    const step = steps.get(key) ?? { desktop: style.desktop, uses: [] };
    step.uses.push(style);
    steps.set(key, step);
  }
  return [...steps.values()].sort((a, b) => b.desktop.fontSize - a.desktop.fontSize || b.desktop.lineHeight - a.desktop.lineHeight);
}

/** A px value as the reference prints it: at most one decimal (24.89 as 24.9) */
export const px = (value: number) => String(Math.round(value * 10) / 10);

/** A size and line height as the reference prints them: `30/36` */
export const pairText = (p: TypePair) => `${px(p.fontSize)}/${px(p.lineHeight)}`;

/** A letter spacing as the reference prints it: `-0.022em`, or null for none */
export const spacingText = (em: number) => (em === 0 ? null : `${em}em`);

/** The text size and height of a control (Button, IconButton, Input, Textarea, Select) at each size */
export const CONTROL_SCALE: ReadonlyArray<{ size: Size; fontSize: number; height: number }> = [
  { size: 'xs', fontSize: 12, height: 24 },
  { size: 'sm', fontSize: 14, height: 32 },
  { size: 'md', fontSize: 14, height: 36 },
  { size: 'lg', fontSize: 14, height: 40 },
  { size: 'xl', fontSize: 16, height: 48 },
];

/** Title at each size and Text at md inside a Card, Modal, Popup or Accordion content, at every width */
export const PANEL_SCALE: ReadonlyArray<{ component: TextComponent; size: Size } & TypePair> = [
  { component: 'Title', size: 'xs', fontSize: 14, lineHeight: 20 },
  { component: 'Title', size: 'sm', fontSize: 16, lineHeight: 24 },
  { component: 'Title', size: 'md', fontSize: 18, lineHeight: 26 },
  { component: 'Title', size: 'lg', fontSize: 20, lineHeight: 28 },
  { component: 'Title', size: 'xl', fontSize: 24, lineHeight: 32 },
  { component: 'Text', size: 'md', fontSize: 14, lineHeight: 20 },
];
