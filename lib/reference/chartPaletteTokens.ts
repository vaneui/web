// The chart-palette block's rows: the tokens a chart of @vaneui/charts reads, with the light and dark
// color the installed charts stylesheet declares for each. The examples build reads them from the
// stylesheet (lib/reference/chartPalette.mjs) into app/docs/.generated/chart-palette.json, so the
// page block (app/docs/reference/ChartPalette.tsx), the `.md` route and search
// (lib/reference/markdown.ts) all show the package's colors. Those tokens are declared on a
// chart's root only, so each chip paints the color itself.

import palette from '../../app/docs/.generated/chart-palette.json' with { type: 'json' };
import { CHART_PALETTE_NAMES, CHART_PALETTE_USES } from './chartPalette.mjs';
import type { TokenEntry } from './colorTokens';

type Name = (typeof CHART_PALETTE_NAMES)[number];

/** One row per chart token, in the block's order */
export const CHART_PALETTE_TOKENS: readonly TokenEntry[] = CHART_PALETTE_NAMES.map((token: Name) => {
  const color = (palette as Array<{ token: string; light: string; dark: string }>).find((p) => p.token === token);
  if (!color) throw new Error(`app/docs/.generated/chart-palette.json has no ${token}: run npm run build:examples`);
  return {
    token,
    light: color.light,
    dark: color.dark,
    alpha: { light: 1, dark: 1 },
    usedBy: CHART_PALETTE_USES[token],
    chip: { kind: 'fill', paint: { light: color.light, dark: color.dark } },
    readOn: [],
  };
});
