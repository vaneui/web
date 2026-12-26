// The z-index tokens of the visual token reference (`reference` fence z-layers): the layers drawn
// stacked, the highest on top, each with its token, value and what sits on it, over the page.
// The block is its own stacking context, so its layers never rise over the page's header.
import React from 'react';
import { Code, Col, Row, Text } from '@vaneui/ui';
import { Z_DESCRIPTION, Z_LAYERS } from '../../../lib/reference/tokens';
import { UsedBy } from './parts';

export default function ZLayers() {
  const highestFirst = [...Z_LAYERS].reverse().sort((a, b) => b.value - a.value);
  return (
    <div data-reference="z-layers" className="ref-block">
      <Col>
        {Z_DESCRIPTION && <Text sm secondary>{Z_DESCRIPTION}</Text>}
        <ol className="ref-layers" aria-label="Layers, the highest first">
          {highestFirst.map((z, i) => (
            <li key={z.name} className="ref-layer" data-token={z.css} data-value={z.value} style={{ '--ref-depth': i, zIndex: highestFirst.length - i } as React.CSSProperties}>
              <Row sm flexWrap justifyBetween>
                <Code sm>{z.css}</Code>
                <Text sm fontSemibold tabularNums as="span">{z.value}</Text>
              </Row>
              {z.usedBy && <Text xs secondary><UsedBy text={z.usedBy}/></Text>}
            </li>
          ))}
          <li className="ref-layer" data-page style={{ '--ref-depth': highestFirst.length, zIndex: 0 } as React.CSSProperties}>
            <Text sm>The page</Text>
            <Text xs secondary>Everything outside an open overlay</Text>
          </li>
        </ol>
      </Col>
    </div>
  );
}
