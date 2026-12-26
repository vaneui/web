// The control heights of the visual token reference (`reference` fence control-heights): a real
// Button, Input and Select at each size side by side on one line, each as tall as `controlHeight`
// gives, with the height and the text size beside them and the default size marked. The library's
// own theme, not the docs page's.
import React from 'react';
import { Badge, Button, Col, Input, Row, Select, Text, ThemeProvider } from '@vaneui/ui';
import { CONTROL_HEIGHTS, CONTROL_HEIGHTS_DESCRIPTION, DEFAULT_CONTROL_SIZE } from '../../../lib/reference/tokens';
import { CONTROL_SCALE } from '../../../lib/reference/typeScale';

export default function ControlHeights() {
  return (
    <ThemeProvider mergeStrategy="replace">
      <div data-reference="control-heights" className="ref-block">
        <Col>
          {CONTROL_HEIGHTS_DESCRIPTION && <Text sm secondary>{CONTROL_HEIGHTS_DESCRIPTION}</Text>}
          <Col as="ul" role="list" aria-label="Control heights" noGap divided>
            {CONTROL_HEIGHTS.map((h) => {
              const measured = { [h.size]: true, 'data-token': h.path, 'data-value': h.px, 'data-measure': 'height' };
              const text = CONTROL_SCALE.find((c) => c.size === h.size)?.fontSize;
              return (
                <li key={h.size} className="ref-height-row">
                  <Col noGap className="ref-height-label">
                    <Row sm>
                      <Text sm fontSemibold fontMono as="span">{h.size}</Text>
                      {h.size === DEFAULT_CONTROL_SIZE && <Badge xs>Default</Badge>}
                    </Row>
                    <Text xs secondary tabularNums as="span">{h.px}px tall, {text}px text</Text>
                  </Col>
                  {/* A picture: real controls, out of the tab order and the accessibility tree */}
                  <div inert className="ref-height-controls">
                    <Button {...measured} type="button">Button</Button>
                    <Input {...measured} aria-label={`Input at ${h.size}`} defaultValue="Input"/>
                    <Select {...measured} aria-label={`Select at ${h.size}`} defaultValue="select">
                      <option value="select">Select</option>
                    </Select>
                  </div>
                </li>
              );
            })}
          </Col>
        </Col>
      </div>
    </ThemeProvider>
  );
}
