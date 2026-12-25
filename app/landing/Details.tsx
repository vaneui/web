'use client';

import React from 'react';
import { Col } from '@vaneui/ui';
import { ZoomDrawing } from '../blueprint/ZoomDrawing';
import { FrameRow, SectionHead } from './frame';

/** The sizes a card brings with it, as a drawing the visitor zooms into */
export function Details() {
  return (
    <FrameRow id="details" label="Details">
      <SectionHead index="03" eyebrow="Details" title="The small details are already decided">
        Corners, padding and line heights come with the size you pick, so a card, its text and its buttons line
        up without extra styles.
      </SectionHead>
      <Col noGap borderT>
        <ZoomDrawing/>
      </Col>
    </FrameRow>
  );
}
