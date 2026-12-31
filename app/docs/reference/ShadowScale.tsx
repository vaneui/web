// Each tile's box-shadow is the live variable in its panel's scheme; the layers under it are from tokens.json.
import React from 'react';
import { Code, Col, Text } from '@vaneui/ui';
import { SHADOWS, colorText, type Scheme, type ShadowLayer } from '../../../lib/reference/tokens';
import { SCHEME_NAMES, UsedBy } from './parts';

const ELEVATION = ['raised', 'overlay', 'dialog'];

/** One layer as CSS writes it, the color as hex with its alpha */
const layerText = (l: ShadowLayer) => `${l.inset ? 'inset ' : ''}${[l.offsetX, l.offsetY, l.blur, l.spread].map((n) => `${n}px`).join(' ')} ${colorText(l.color)}`;

function Tile({ shadow, scheme, large }: { shadow: (typeof SHADOWS)[number]; scheme: Scheme; large: boolean }) {
  return (
    <div
      className="ref-shadow-tile"
      data-tile={large ? 'large' : 'small'}
      data-token={shadow.css}
      data-scheme={scheme}
      data-measure="box-shadow"
      style={{ boxShadow: `var(${shadow.css})` }}
    >
      <Code xs>{shadow.css}</Code>
      {large && <Text xs secondary><UsedBy text={shadow.usedBy}/></Text>}
      <Col noGap>
        {shadow[scheme].map((layer) => <Text key={layerText(layer)} xs secondary tabularNums>{layerText(layer)}</Text>)}
      </Col>
    </div>
  );
}

function Panel({ scheme }: { scheme: Scheme }) {
  const elevation = SHADOWS.filter((s) => ELEVATION.includes(s.name));
  const steps = SHADOWS.filter((s) => !ELEVATION.includes(s.name));
  return (
    <Col primary border padding data-theme={scheme} className="ref-shadow-panel">
      <Text sm fontSemibold>{SCHEME_NAMES[scheme]}</Text>
      <div className="ref-shadow-grid" data-tiles="large">
        {elevation.map((s) => <Tile key={s.name} shadow={s} scheme={scheme} large/>)}
      </div>
      <Text xs secondary>What the <Code>shadow</Code> prop draws at each size: a <Code>ui</Code> shadow on a control such as a Button, a <Code>layout</Code> shadow on a surface such as a Card.</Text>
      <div className="ref-shadow-grid" data-tiles="small">
        {steps.map((s) => <Tile key={s.name} shadow={s} scheme={scheme} large={false}/>)}
      </div>
    </Col>
  );
}

export default function ShadowScale() {
  return (
    <div data-reference="shadow-scale" className="ref-block">
      <div className="ref-palette">
        <Panel scheme="light"/>
        <Panel scheme="dark"/>
      </div>
    </div>
  );
}
