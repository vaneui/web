'use client';

// The motion tokens of the visual token reference (`reference` fence motion-tokens): each duration
// as a bar as long as its ms, each timing as its curve drawn from the cubic-bezier points, and a
// Play button per row that moves a dot across its track with that duration and curve (the live
// variables). Nothing moves on its own; under reduced motion the dots carry no transition, the
// buttons are hidden and a line says the motion is off; without a script the bars and curves show
// and the buttons are hidden.
import React, { useState } from 'react';
import { Button, Code, Col, Text } from '@vaneui/ui';
import { DURATIONS, TIMINGS, curveText } from '../../../lib/reference/tokens';
import { UsedBy } from './parts';

/** The longest duration, which a bar as wide as its track stands for */
const LONGEST = Math.max(...DURATIONS.map((d) => d.ms));
/** The duration a curve row plays at: the components' own */
const CURVE_DURATION = '--transition-duration';

/** A curve from (0, 0) to (1, 1) through the cubic-bezier's control points, y up */
function Curve({ points }: { points: readonly number[] }) {
  const [x1, y1, x2, y2] = points.map((p) => p * 100);
  return (
    <svg className="ref-curve" viewBox="-4 -4 108 108" aria-hidden="true">
      <path className="ref-curve-axis" d="M0 100 H100 M0 100 V0"/>
      <path className="ref-curve-handle" d={`M0 100 L${x1} ${100 - y1} M100 0 L${x2} ${100 - y2}`}/>
      <path className="ref-curve-line" d={`M0 100 C${x1} ${100 - y1} ${x2} ${100 - y2} 100 0`}/>
    </svg>
  );
}

interface PlayRowProps {
  /** The token the dot shows, its data-token */
  token: string;
  /** What the dot's data-measure holds: its duration in ms, or its curve */
  measure: 'duration' | 'timing';
  value?: number;
  duration: string;
  timing: string;
  children: React.ReactNode;
}

/** A row: what it shows, then a track whose dot crosses it when Play is pressed */
function PlayRow({ token, measure, value, duration, timing, children }: PlayRowProps) {
  const [moved, setMoved] = useState(false);
  const style = { '--ref-duration': `var(${duration})`, '--ref-timing': `var(${timing})` } as React.CSSProperties;
  return (
    <li className="ref-motion-row">
      <div className="ref-motion-what">{children}</div>
      <div className="ref-motion-play">
        <span className="ref-track">
          <span
            className="ref-dot"
            data-token={token}
            data-measure={measure}
            {...(value === undefined ? {} : { 'data-value': value })}
            data-moved={moved ? 'true' : 'false'}
            style={style}
          />
        </span>
        <Button xs secondary type="button" className="ref-play" aria-label={`Play ${token}`} onClick={() => setMoved((m) => !m)}>
          Play
        </Button>
      </div>
    </li>
  );
}

export default function MotionTokens() {
  return (
    <div data-reference="motion-tokens" className="ref-block">
      <Col>
        <Text sm secondary className="ref-motion-off">Motion is off: your system asks for reduced motion, so the dots do not move.</Text>
        <Col as="ul" role="list" aria-label="Durations" noGap divided>
          {DURATIONS.map((d) => (
            <PlayRow key={d.name} token={d.css} measure="duration" value={d.ms} duration={d.css} timing="--transition-timing">
              <Code sm>{d.css}</Code>
              <span className="ref-duration">
                <span className="ref-duration-bar" style={{ width: `${(d.ms / LONGEST) * 100}%` }}/>
                <Text sm tabularNums as="span">{d.ms}ms</Text>
              </span>
              {d.description && <Text xs secondary><UsedBy text={d.description}/></Text>}
            </PlayRow>
          ))}
        </Col>
        <Col as="ul" role="list" aria-label="Timings" noGap divided>
          {TIMINGS.map((t) => (
            <PlayRow key={t.name} token={t.css} measure="timing" duration={CURVE_DURATION} timing={t.css}>
              <span className="ref-timing">
                <Curve points={t.points}/>
                <Col noGap minW0>
                  <Code sm>{t.css}</Code>
                  <Text xs tabularNums>{curveText(t.points)}</Text>
                  {t.description && <Text xs secondary><UsedBy text={t.description}/></Text>}
                </Col>
              </span>
            </PlayRow>
          ))}
        </Col>
      </Col>
    </div>
  );
}
