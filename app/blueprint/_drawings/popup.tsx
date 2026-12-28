'use client';

import { useRef } from 'react';
import { Popup, Text, Title } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

// The panel as it stands open, drawn in place. Kept mounted while closed, it opens nothing on the page
// (no top layer, no focus); the class given takes the place of the one that hides it
function OpenPopup() {
  const anchor = useRef<HTMLElement>(null);
  return (
    <Popup anchorRef={anchor} keepMounted portal={false} relative wFull className="" aria-label="Saved filters">
      <Title>Saved filters</Title>
      <Text>Three saved views.</Text>
    </Popup>
  );
}

export default stillOf(<OpenPopup/>);
