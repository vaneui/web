'use client';

// The chart palette of the visual token reference (`reference` fence chart-palette): the tokens a
// chart of @vaneui/charts reads, `--chart-1` to `--chart-8` and the status colors, one row per token
// with its chip and its color in light and dark, as the installed charts stylesheet declares it.
import React from 'react';
import { CHART_PALETTE_TOKENS } from '../../../lib/reference/chartPaletteTokens';
import { TokenRows } from './parts';

export default function ChartPalette() {
  return (
    <div data-reference="chart-palette" className="ref-block">
      <TokenRows entries={CHART_PALETTE_TOKENS} label="Chart palette tokens"/>
    </div>
  );
}
