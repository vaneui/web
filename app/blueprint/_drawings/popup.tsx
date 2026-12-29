'use client';

import { useRef } from 'react';
import { Popup, Text, Title } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

// Drawn open in place: kept mounted while closed, it opens nothing; the class given replaces the one that hides it.
function OpenPopup() {
  const anchor = useRef<HTMLElement>(null);
  return (
    <Popup anchorRef={anchor} keepMounted portal={false} relative wFull className="bp-on-steps" aria-label="Saved filters">
      <Title>Saved filters</Title>
      <Text>Three saved views.</Text>
    </Popup>
  );
}

export default stillOf(<OpenPopup/>);
