'use client';

// A token table of the visual token reference: the role tokens, the chart series or every other
// color, one row per token with its chip and hex in light and dark (`reference` fences
// color-roles, color-chart and color-other).
import React from 'react';
import { tokenGroup, type TokenGroup } from '../../../lib/reference/colorTokens';
import { TokenRows } from './parts';

const BLOCK_OF: Record<'roles' | 'chart' | 'other', { name: string; label: string }> = {
  roles: { name: 'color-roles', label: 'Role tokens' },
  chart: { name: 'color-chart', label: 'Chart tokens' },
  other: { name: 'color-other', label: 'Other color tokens' },
};

export default function ColorTokenTable({ group }: { group: Exclude<TokenGroup, 'primary' | 'secondary' | 'tertiary' | 'accent' | 'success' | 'danger' | 'warning' | 'info'> }) {
  const { name, label } = BLOCK_OF[group];
  return (
    <div data-reference={name} className="ref-block">
      <TokenRows entries={tokenGroup(group)} label={label}/>
    </div>
  );
}
