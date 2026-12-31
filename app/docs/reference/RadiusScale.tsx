// Real Cards and Buttons in the library's own theme, by size, by shape and by `--br-scale`.
import React from 'react';
import { Button, Card, Code, Col, Row, Text, ThemeProvider } from '@vaneui/ui';
import { CORNER_SCALES, RADII, SQUIRCLE_SUPPORT } from '../../../lib/reference/tokens';
import { UsedBy } from './parts';

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** A caption under a picture */
function Caption({ children }: { children: React.ReactNode }) {
  return <Text xs secondary tabularNums as="span">{children}</Text>;
}

export default function RadiusScale() {
  return (
    <ThemeProvider mergeStrategy="replace">
      <div data-reference="radius-scale" className="ref-block">
        <Col lg>
          <Col sm>
            <Text sm fontSemibold>Surfaces</Text>
            <Text sm secondary>{RADII.surfaceDescription}</Text>
            {/* Pictures: out of the tab order and the accessibility tree; the captions carry the numbers */}
            <div className="ref-tiles">
              {RADII.surface.map((r) => (
                <div key={r.size} className="ref-tile">
                  <div inert>
                    <Card
                      {...{ [r.size]: true }}
                      rounded
                      className="ref-corner-card"
                      data-token={r.path}
                      data-value={r.px}
                      data-measure="radius"
                    >
                      <Text xs>{r.size}</Text>
                    </Card>
                  </div>
                  <Caption>{r.size} {r.px}px</Caption>
                </div>
              ))}
            </div>
          </Col>
          <Col sm>
            <Text sm fontSemibold>Controls</Text>
            <Text sm secondary>{RADII.controlDescription}</Text>
            <div className="ref-tiles">
              {RADII.control.map((r) => (
                <div key={r.size} className="ref-tile">
                  <div inert>
                    <Button
                      {...{ [r.size]: true }}
                      rounded
                      type="button"
                      data-token={r.path}
                      data-value={r.px}
                      data-measure="radius"
                    >
                      {r.size}
                    </Button>
                  </div>
                  <Caption>{r.size} {r.px}px</Caption>
                </div>
              ))}
            </div>
          </Col>
          <Col sm>
            <Text sm fontSemibold>Squircle and rounded</Text>
            <div className="ref-tiles">
              {(['squircle', 'rounded'] as const).map((shape) => (
                <div key={shape} className="ref-tile">
                  <Row inert itemsEnd>
                    <Card {...{ [shape]: true }} className="ref-corner-card"><Text xs>Card</Text></Card>
                    <Button {...{ [shape]: true }} type="button">Button</Button>
                  </Row>
                  <Caption><Code xs>{shape}</Code>{shape === 'squircle' ? ' (the default)' : ''}</Caption>
                </div>
              ))}
            </div>
            <Text sm secondary><UsedBy text={SQUIRCLE_SUPPORT}/></Text>
          </Col>
          <Col sm>
            <Text sm fontSemibold>The corner scale</Text>
            <div className="ref-tiles">
              {CORNER_SCALES.map((scale) => (
                <div key={scale} className="ref-tile">
                  <Row inert itemsEnd style={{ '--br-scale': scale } as React.CSSProperties}>
                    <Card className="ref-corner-card"><Text xs>Card</Text></Card>
                    <Button type="button">Button</Button>
                  </Row>
                  <Caption><Code xs>{RADII.scale.css}: {scale}</Code>{scale === RADII.scale.value ? ' (the default)' : ''}</Caption>
                </div>
              ))}
            </div>
            <Text sm secondary>{RADII.scale.description}</Text>
            <Text sm secondary>
              <Code sm>{RADII.base.css}</Code> is {RADII.base.px}px, the unit the corner of a surface multiplies, and <Code sm>{RADII.squircleScale.css}</Code> is {RADII.squircleScale.value}, {lowerFirst(RADII.squircleScale.description ?? '')}
            </Text>
          </Col>
        </Col>
      </div>
    </ThemeProvider>
  );
}
