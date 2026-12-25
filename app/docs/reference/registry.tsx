'use client';

// The blocks of the visual token reference, by the name a `reference` fence gives them. Each loads
// with `next/dynamic`, rendered on the server, so a page downloads the blocks it shows and its chips
// and numbers are in the HTML without a script.
import React from 'react';
import dynamic from 'next/dynamic';
import { REFERENCE_BLOCK_NAMES } from '../../../lib/reference/blocks.mjs';

const ColorPalette = dynamic(() => import('./ColorPalette'));
const ColorTokenTable = dynamic(() => import('./ColorTokenTable'));
const AppearanceTokens = dynamic(() => import('./AppearanceTokens'));
const TypeSpecimen = dynamic(() => import('./TypeSpecimen'));

/** The block a `reference` fence names; a name that is no block throws, so the page fails to build instead of showing an empty box */
export function ReferenceBlock({ name }: { name: string }) {
  switch (name) {
    case 'color-palette': return <ColorPalette/>;
    case 'color-roles': return <ColorTokenTable group="roles"/>;
    case 'color-appearances': return <AppearanceTokens/>;
    case 'color-chart': return <ColorTokenTable group="chart"/>;
    case 'color-other': return <ColorTokenTable group="other"/>;
    case 'type-specimen': return <TypeSpecimen/>;
    default:
      throw new Error(`A \`reference\` fence names "${name}", which is no block. The blocks are ${REFERENCE_BLOCK_NAMES.join(', ')}.`);
  }
}
