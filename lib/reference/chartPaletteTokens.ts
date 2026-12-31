// The chart-palette rows, read by the examples build from the installed stylesheet; each chip paints its color itself.

import palette from '../../app/docs/.generated/chart-palette.json' with { type: 'json' };
import { oklchToRgbUnclamped, parseColor, toHex } from '../color/color';
import { CHART_PALETTE_NAMES, CHART_PALETTE_USES } from './chartPalette.mjs';
import type { TokenEntry } from './colorTokens';

type Name = (typeof CHART_PALETTE_NAMES)[number];

/** The hex of the color a browser paints: `toHex` cuts each channel to sRGB, as the screen does */
const hexOf = (css: string) => {
  const color = parseColor(css);
  if (!color) throw new Error(`app/docs/.generated/chart-palette.json: ${css} is no color`);
  return toHex(oklchToRgbUnclamped(color.oklch));
};

/** One row per chart token, in the block's order */
export const CHART_PALETTE_TOKENS: readonly TokenEntry[] = CHART_PALETTE_NAMES.map((token: Name) => {
  const color = (palette as Array<{ token: string; light: string; dark: string }>).find((p) => p.token === token);
  if (!color) throw new Error(`app/docs/.generated/chart-palette.json has no ${token}: run npm run build:examples`);
  return {
    token,
    light: hexOf(color.light),
    dark: hexOf(color.dark),
    alpha: { light: 1, dark: 1 },
    usedBy: CHART_PALETTE_USES[token],
    chip: { kind: 'fill', paint: { light: color.light, dark: color.dark } },
    readOn: [],
  };
});
