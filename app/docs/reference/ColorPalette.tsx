// The palette of the visual token reference (`reference` fence color-palette): the ten colors of
// each of the eight appearances, as chips in a light and a dark panel. A picture to look at, with no
// tab stop; a screen reader reads it as a table, with each chip's hex. Plain spans in the 160
// cells keep the block light to hydrate.
import React from 'react';
import { Col, Text } from '@vaneui/ui';
import { APPEARANCE_ROLES, SAME_AS_PAGE, SCHEMES, hexText, paletteRows } from '../../../lib/reference/colorTokens';
import { SCHEME_NAMES, TokenChip } from './parts';

export default function ColorPalette() {
  const rows = paletteRows();
  return (
    <div data-reference="color-palette" className="ref-block">
      <div className="ref-palette">
        {SCHEMES.map((scheme) => (
          <Col key={scheme} sm primary border padding data-theme={scheme} className="ref-palette-panel">
            <Text sm fontSemibold>{SCHEME_NAMES[scheme]}</Text>
            <div role="table" aria-label={`The colors of each appearance, ${scheme} scheme`} className="ref-palette-grid">
              <div role="row" className="ref-palette-row">
                <span role="columnheader" className="ref-palette-corner"><Text srOnly as="span">Appearance</Text></span>
                {APPEARANCE_ROLES.map((role) => (
                  <span key={role.key} role="columnheader" className="ref-palette-colhead">
                    <Text xs secondary as="span" className="ref-vertical">{role.label}</Text>
                  </span>
                ))}
              </div>
              {rows.map((row) => (
                <div key={row.appearance} role="row" className="ref-palette-row">
                  <span role="rowheader" className="ref-palette-name"><Text xs as="span">{row.appearance}</Text></span>
                  {row.cells.map((cell) => (
                    <span key={cell.token} role="cell" className="ref-palette-cell">
                      <TokenChip token={cell.token} scheme={scheme} chip={cell.chip}/>
                      <span className="sr-only">{hexText(cell, scheme) ?? SAME_AS_PAGE}</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </Col>
        ))}
      </div>
    </div>
  );
}
