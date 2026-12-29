'use client';

// The `reference` fence chart-palette: each token a chart reads, with its color in light and dark from the charts CSS.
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
