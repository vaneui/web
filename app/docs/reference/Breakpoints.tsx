// The breakpoints of the visual token reference (`reference` fence breakpoints): a ruler from a
// small phone (320px) to a wide desktop (1440px) with the three breakpoints marked, the ranges the
// responsive props act in, and under it each breakpoint with its width, token and the props that
// act below it.
import React from 'react';
import { Code, Col, Row, Text } from '@vaneui/ui';
import { BREAKPOINTS, RULER } from '../../../lib/reference/tokens';

const at = (px: number) => `${((px - RULER.from) / (RULER.to - RULER.from)) * 100}%`;

/** What each range of the ruler is: below the first breakpoint, between them, past the last */
const RANGES = ['Phone', 'Tablet', 'Laptop', 'Desktop'];

export default function Breakpoints() {
  const edges = [RULER.from, ...BREAKPOINTS.map((b) => b.px), RULER.to];
  return (
    <div data-reference="breakpoints" className="ref-block">
      <Col>
        <div className="ref-ruler" aria-hidden="true">
          <div className="ref-ruler-marks">
            {BREAKPOINTS.map((b) => (
              <span key={b.name} className="ref-ruler-mark" style={{ insetInlineStart: at(b.px) }}>{b.px}</span>
            ))}
          </div>
          <div className="ref-ruler-bar">
            {RANGES.map((name, i) => (
              <span key={name} className="ref-ruler-range" data-range={i} style={{ insetInlineStart: at(edges[i]), width: `calc(${at(edges[i + 1])} - ${at(edges[i])})` }}>
                <span className="ref-ruler-name">{name}</span>
              </span>
            ))}
          </div>
          <div className="ref-ruler-ends">
            <span className="ref-ruler-mark" data-end="start" style={{ insetInlineStart: '0%' }}>{RULER.from}</span>
            <span className="ref-ruler-mark" data-end="end" style={{ insetInlineStart: '100%' }}>{RULER.to}</span>
          </div>
        </div>
        <Col as="ul" role="list" aria-label="Breakpoints" noGap divided>
          {BREAKPOINTS.map((b) => (
            <li key={b.name} className="ref-breakpoint" data-token={b.css} data-value={b.px}>
              <Row sm flexWrap>
                <Text sm fontSemibold as="span">{b.name}</Text>
                <Text sm tabularNums as="span">{b.px}px</Text>
                <Code sm>{b.css}</Code>
              </Row>
              <Text xs secondary>
                Below {b.px}px: {b.props.map((p, i) => <React.Fragment key={p}>{i ? ', ' : ''}<Code xs>{p}</Code></React.Fragment>)}
              </Text>
            </li>
          ))}
        </Col>
      </Col>
    </div>
  );
}
