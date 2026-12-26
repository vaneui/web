'use client';

// The token tables of the eight appearances (`reference` fence color-appearances): a segmented
// control picks one, and the choice lives in the URL (`?appearance=accent`), so Back, a reload and
// a shared link keep it. The page is prerendered without a query, so the server and hydration show
// primary. Which table shows follows the checked segment in CSS (reference.css), and a small script
// in the server's HTML checks the URL's segment as the page loads, so a linked or restored choice
// shows before React hydrates the block. Without a script all eight tables show, one after
// another, and the control is hidden.
import React, { useSyncExternalStore } from 'react';
import { Col, SegmentedControl, SegmentedControlItem, Text } from '@vaneui/ui';
import { APPEARANCES, APPEARANCE_MEANINGS, appearanceTokens, type Appearance } from '../../../lib/reference/colorTokens';
import { TokenRows } from './parts';

const CHOICE_EVENT = 'reference-appearance';
const PARAM = 'appearance';

const subscribe = (onChange: () => void) => {
  window.addEventListener('popstate', onChange);
  window.addEventListener(CHOICE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(CHOICE_EVENT, onChange);
  };
};
const currentSearch = () => window.location.search;
const noSearch = () => '';

const noSubscribe = () => () => {};
const scriptedNow = () => true;
const notScripted = () => false;

/**
 * Checks the URL's segment while the page loads, before React hydrates: rendered in the server's
 * HTML and in hydration only, never on a client render, where React would not run it
 */
const CHECK_FROM_URL = `(function(){try{var a=new URLSearchParams(location.search).get(${JSON.stringify(PARAM)});var p=document.currentScript&&document.currentScript.parentElement;if(!a||!p)return;p.querySelectorAll('input[type=radio]').forEach(function(r){if(r.value===a)r.checked=true;});}catch(e){}})();`;

const appearanceIn = (search: string): Appearance => {
  const value = new URLSearchParams(search).get(PARAM);
  return (APPEARANCES as readonly string[]).includes(value ?? '') ? (value as Appearance) : 'primary';
};

/** Puts the appearance in the URL in place of the current entry, so Back still leaves the page */
function choose(appearance: Appearance) {
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  if (appearance === 'primary') params.delete(PARAM);
  else params.set(PARAM, appearance);
  const query = params.toString();
  window.history.replaceState(null, '', `${pathname}${query ? `?${query}` : ''}${hash}`);
  window.dispatchEvent(new Event(CHOICE_EVENT));
}

/** One appearance: what it is for, then its ten tokens */
function AppearanceTable({ appearance }: { appearance: Appearance }) {
  return (
    <Col sm data-appearance-table={appearance}>
      <Text sm><Text as="span" sm fontSemibold>{appearance}</Text>: {APPEARANCE_MEANINGS[appearance]}</Text>
      <TokenRows entries={appearanceTokens(appearance)} label={`The ${appearance} tokens`}/>
    </Col>
  );
}

export default function AppearanceTokens() {
  const chosen = appearanceIn(useSyncExternalStore(subscribe, currentSearch, noSearch));
  const scripted = useSyncExternalStore(noSubscribe, scriptedNow, notScripted);
  return (
    <div data-reference="color-appearances" className="ref-block">
      <Col className="ref-appearances">
        <SegmentedControl
          aria-label="Appearance"
          value={chosen}
          onChange={(event) => choose(event.target.value as Appearance)}
          className="flex-wrap noscript:hidden"
        >
          {APPEARANCES.map((appearance) => (
            <SegmentedControlItem key={appearance} value={appearance}>{appearance}</SegmentedControlItem>
          ))}
        </SegmentedControl>
        {!scripted && <script dangerouslySetInnerHTML={{ __html: CHECK_FROM_URL }}/>}
        {APPEARANCES.map((appearance) => <AppearanceTable key={appearance} appearance={appearance}/>)}
      </Col>
    </div>
  );
}
