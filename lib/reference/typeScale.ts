// The type data behind the visual token reference: the scale of Text, Title, SectionTitle and
// PageTitle at each size and screen width, the steps the type specimen shows, and the control and
// panel scales. tokens.json has no type tokens yet, so the values are written here, in px as the
// installed @vaneui/ui renders them. Two checks hold them to the library: a browser test renders
// every component and size (scripts/__tests__/type-scale.test.mjs), and the site audit compares each
// specimen with its caption on the pages that show it.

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

const pair = (fontSize: number, lineHeight: number): TypePair => ({ fontSize, lineHeight });

/** Headings are semibold and body text regular; the display titles are set tighter */
const WEIGHT: Record<TextComponent, number> = { Text: 400, Title: 600, SectionTitle: 600, PageTitle: 600 };
const LETTER_SPACING: Record<TextComponent, number> = { Text: 0, Title: 0, SectionTitle: -0.022, PageTitle: -0.025 };

/** [desktop, tablet, phone] for each component and size; line heights to two decimals */
const SCALE: Record<TextComponent, Record<Size, [TypePair, TypePair, TypePair]>> = {
  Text: {
    xs: [pair(12, 16), pair(12, 16), pair(12, 16)],
    sm: [pair(14, 20), pair(14, 20), pair(14, 20)],
    md: [pair(16, 24), pair(16, 24), pair(16, 24)],
    lg: [pair(18, 28), pair(18, 28), pair(18, 28)],
    xl: [pair(20, 28), pair(20, 28), pair(20, 28)],
  },
  Title: {
    xs: [pair(14, 20), pair(14, 20), pair(14, 20)],
    sm: [pair(16, 24), pair(16, 24), pair(16, 24)],
    md: [pair(18, 28), pair(18, 28), pair(16, 24.89)],
    lg: [pair(20, 28), pair(20, 28), pair(18, 25.2)],
    xl: [pair(24, 32), pair(22, 29.33), pair(20, 26.67)],
  },
  SectionTitle: {
    xs: [pair(16, 24), pair(16, 24), pair(16, 24)],
    sm: [pair(18, 28), pair(18, 28), pair(16, 24.89)],
    md: [pair(20, 28), pair(20, 28), pair(18, 25.2)],
    lg: [pair(30, 36), pair(28, 33.6), pair(24, 28.8)],
    xl: [pair(36, 40), pair(32, 35.56), pair(28, 31.11)],
  },
  PageTitle: {
    xs: [pair(20, 28), pair(20, 28), pair(18, 25.2)],
    sm: [pair(24, 32), pair(22, 29.33), pair(20, 26.67)],
    md: [pair(30, 36), pair(28, 33.6), pair(24, 28.8)],
    lg: [pair(48, 52.8), pair(40, 44), pair(32, 35.2)],
    xl: [pair(60, 63), pair(48, 50.4), pair(36, 37.8)],
  },
};

/** The four text components at xs to xl, in component order */
export const TYPE_SCALE: readonly TypeStyle[] = TEXT_COMPONENTS.flatMap((component) => SIZES.map((size) => {
  const [desktop, tablet, phone] = SCALE[component][size];
  return { component, size, desktop, tablet, phone, weight: WEIGHT[component], letterSpacing: LETTER_SPACING[component] };
}));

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
