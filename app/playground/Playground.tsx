'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Col, Row, Container, Button, Text, Title } from '@vaneui/ui';
import '../landing/landing.css';
import { LandingHeader, MAIN_CONTENT_ID } from '../landing/LandingHeader';
import { FRAME } from '../landing/frame';
import { STARTER_CODE } from './starter';
import { EDITOR_HINT_ID } from './editorHint';
import { browserStorage, clearSavedCode, loadSavedCode, withoutReset, writeSavedCode } from '../../lib/playground/savedCode';
import { parseDemoProps, propsSnippet, withoutProps } from '../../lib/playground/propsSnippet';

/**
 * The starter code with line numbers, laid out like the editor, until CodeMirror loads. It is
 * also what the server renders, so the page's HTML carries the code instead of a loading notice.
 */
function EditorFallback() {
  return (
    <Row noGap itemsStretch flex1 overflowHidden className="font-[monospace] text-sm leading-[1.4]">
      <Col noGap secondary borderR textRight aria-hidden="true" className="py-1 pr-0.75 pl-1.25">
        {STARTER_CODE.split('\n').map((_, i) => <span key={i}>{i + 1}</span>)}
      </Col>
      <pre className="py-1 pr-0.5 pl-1.5 font-[monospace]">{STARTER_CODE}</pre>
    </Row>
  );
}

// CodeMirror touches `document`, so keep it out of the SSR pass.
const CodeEditor = dynamic(() => import('./CodeEditor').then((m) => m.CodeEditor), {
  ssr: false,
  loading: EditorFallback,
});

// The preview brings every icon there is. A chunk of its own loads when the playground renders, so a
// page that links here and prefetches it does not load them; the server still renders the preview.
const Preview = dynamic(() => import('./Preview').then((m) => m.Preview));

const DEBOUNCE_MS = 400;

export function Playground() {
  const [code, setCode] = React.useState(STARTER_CODE);
  const [preview, setPreview] = React.useState(STARTER_CODE);
  // Nothing is saved until the saved snippet has been read, so the starter never overwrites it
  const [loaded, setLoaded] = React.useState(false);
  // The Button the landing's prop demo opened, kept out of storage until it is edited
  const linked = React.useRef<string | null>(null);

  React.useEffect(() => {
    // `?reset` clears the saved snippet before it can run: the way out when it hangs the page
    const { code: saved, reset } = loadSavedCode(window.location.search, browserStorage());
    // `?props=` from the landing's prop demo opens that Button in place of the saved snippet
    const props = parseDemoProps(window.location.search);
    if (reset || props) {
      // Dropped from the URL, so a reload keeps what is typed next
      window.history.replaceState(window.history.state, '', withoutProps(withoutReset(window.location.href)));
    }
    if (props) linked.current = propsSnippet(props);
    const start = linked.current ?? saved;
    if (start != null) {
      setCode(start);
      setPreview(start);
    }
    setLoaded(true);
  }, []);

  React.useEffect(() => {
    const t = setTimeout(() => setPreview(code), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [code]);

  // Saved only after the snippet rendered: Preview calls this from an effect, once React has
  // committed the snippet and run its own effects. A snippet that never finishes rendering (an
  // endless loop) is therefore never saved, and the next visit starts from the last one that did
  // render. The linked Button is not saved as it is, so following the link keeps an earlier snippet.
  const save = React.useCallback((rendered: string) => {
    if (loaded && rendered !== linked.current) writeSavedCode(browserStorage(), rendered);
  }, [loaded]);

  const reset = () => {
    setCode(STARTER_CODE);
    setPreview(STARTER_CODE);
    clearSavedCode(browserStorage());
  };

  return (
    <Col noGap primary hScreen className="lp-site">
      <LandingHeader/>
      {/* The editor and preview sit in the same railed 80rem frame as every other page */}
      <Row noGap justifyCenter itemsStretch flex1 overflowHidden>
        {/* The skip link's target: focusable from script only, and no ring around the whole region */}
        <Container xl noGap borderX itemsStretch relative tag="main" id={MAIN_CONTENT_ID} tabIndex={-1}
                   className={`${FRAME} outline-none`}>
          <Row justifyBetween borderB noShrink className="px-4 py-2">
            <Title sm tag="h1">Playground</Title>
            <Button secondary onClick={reset}>Reset</Button>
          </Row>
          <Row noGap flex1 overflowHidden wFull mobileStack itemsStretch>
            <Col noGap flex1 overflowHidden minW0 className="max-md:h-1/2 border-(--color-border-primary) md:border-r max-md:border-b">
              <Col noGap flex1 overflowHidden>
                <CodeEditor value={code} onChange={setCode} />
              </Col>
              {/* Tab indents in the editor, so it says how to move on; the editor points at this
                  line with aria-describedby */}
              <Row noShrink borderT className="px-4 py-1.5">
                <Text xs secondary id={EDITOR_HINT_ID}>Tab indents. Press Esc, then Tab, to leave the editor.</Text>
              </Row>
            </Col>
            {/* Preview on the landing's dot-grid canvas */}
            <Col noGap flex1 relative minW0 className="max-md:h-1/2">
              <div aria-hidden="true" className="lp-dots lp-dots--soft"/>
              <Col noGap flex1 overflowYAuto relative lg padding className="styled-scrollbar">
                <Preview code={preview} onRendered={save} />
              </Col>
            </Col>
          </Row>
        </Container>
      </Row>
    </Col>
  );
}
