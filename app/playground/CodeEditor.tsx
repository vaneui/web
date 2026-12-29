'use client';

import CodeMirror, { EditorView } from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { oneDarkHighlightStyle, oneDarkTheme } from '@codemirror/theme-one-dark';
import { useIsDark } from '../utils/useIsDark';
import { EDITOR_HINT_ID } from './editorHint';

const extensions = [
  javascript({ jsx: true, typescript: true }),
  // Names the editable area, and points at the line that says how to leave it, since Tab indents here.
  EditorView.contentAttributes.of({ 'aria-label': 'Code editor', 'aria-describedby': EDITOR_HINT_ID }),
  // The editor's own outline is cut by the column and hidden in dark; this one is the text color, inside the edge.
  EditorView.theme({ '&.cm-focused': { outline: '2px solid currentColor', outlineOffset: '-2px' } }),
];

// Comments and names read under 4.5:1 on the dark background, so they are lighter here: 5.4:1 and 6:1.
const READABLE: Record<string, string> = { '#7d8799': '#9aa1ad', '#e06c75': '#ef8f96' };
// Earlier extensions take precedence, so the gutter color goes before the theme it overrides
const darkTheme = [
  EditorView.theme({ '.cm-gutters': { color: READABLE['#7d8799'] } }, { dark: true }),
  oneDarkTheme,
  syntaxHighlighting(HighlightStyle.define(oneDarkHighlightStyle.specs.map((spec) => (
    typeof spec.color === 'string' && READABLE[spec.color] ? { ...spec, color: READABLE[spec.color] } : spec
  )))),
];

export function CodeEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const isDark = useIsDark();

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      theme={isDark ? darkTheme : 'light'}
      extensions={extensions}
      height="100%"
      className="h-full text-sm"
      basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: false }}
    />
  );
}
