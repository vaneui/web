'use client';

import React, { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  CodeIcon, Download, Hash, Italic, LetterB, LinkIcon, ListIcon, MessageSquare, TableIcon,
} from 'lucide-react';
import { Md, strictSanitizePolicy } from '@vaneui/md';
import { parseYamlFrontmatter } from '@vaneui/md/yaml';
import { defaultRegistry } from '@vaneui/md/registry';
import { prismHighlighter } from '@vaneui/md/prism';
import {
  Alert, Button, Card, Col, IconButton, Modal, ModalBody, ModalFooter, ModalHeader, Row, Text, Textarea, Title,
} from '@vaneui/ui';
import { isApple, useApple } from '../../utils/useApple';
import { ToolShell } from '../ToolShell';
import { Segmented } from '../_components/controls';
import { CodeBlock } from '../../components/CodeBlock';
import { darkTheme, lightTheme } from '../../components/themes';
// The preview highlights with the same Prism instance, so it gets the same grammars
import '../../components/prismLanguages';
import { markdownToHtml, markdownToHtmlDocument, markdownToJsx, textStats } from '../../../lib/markdown/exports';
import { SAMPLES, type Sample } from './samples';
import { draftNeedsConfirm, editText, insertBlock, prefixLines, takeShortcut, wrap, type Edit } from './editing';
import { PREVIEW_CONFIG } from './previewHeading';

const STORAGE_KEY = 'vaneui-markdown-editor';
const SAVE_DELAY_MS = 400;

const highlight = { light: prismHighlighter({ theme: lightTheme }), dark: prismHighlighter({ theme: darkTheme }) };

type Scheme = 'light' | 'dark';
type Tab = 'preview' | 'html' | 'jsx' | 'md';

const TABS = [
  { value: 'preview', label: 'Preview' },
  { value: 'html', label: 'HTML' },
  { value: 'jsx', label: 'JSX' },
  { value: 'md', label: 'Md component' },
] as const;

const SCHEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const;

const TABLE = '| Column | Column |\n|:--|:--|\n| Cell | Cell |';

const ACTIONS = [
  { label: 'Bold', key: 'b', icon: LetterB, run: wrap('**', '**', 'bold text') },
  { label: 'Italic', key: 'i', icon: Italic, run: wrap('*', '*', 'italic text') },
  { label: 'Inline code', icon: CodeIcon, run: wrap('`', '`', 'code') },
  { label: 'Link', key: 'k', icon: LinkIcon, run: wrap('[', '](https://)', 'link text') },
  { label: 'Heading', icon: Hash, run: prefixLines(() => '## ') },
  { label: 'Bulleted list', icon: ListIcon, run: prefixLines(() => '- ') },
  { label: 'Quote', icon: MessageSquare, run: prefixLines(() => '> ') },
  { label: 'Table', icon: TableIcon, run: insertBlock(TABLE) },
];

/** Keeps a component that throws while rendering a fence from taking the editor down with it */
class PreviewBoundary extends React.Component<{ children: React.ReactNode; resetKey: string }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: false });
  }
  render() {
    return this.state.error
      ? <Alert danger><Text>This document could not be rendered. Keep typing to try again.</Text></Alert>
      : this.props.children;
  }
}

/** An export, or null: marks nested thousands deep do not fit the browser's call stack */
function tryExport(run: () => string): string | null {
  try {
    return run();
  } catch {
    return null;
  }
}

const TOO_DEEP = 'Some marks or values in this text are nested too deeply to write out. Remove a few levels and try again.';

function mdSnippet(text: string): string {
  const frontmatter = /^---\n[\s\S]*?\n---/.test(text);
  const fences = /^```vaneui/m.test(text);
  const escaped = text.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
  const props = [
    'content={content}',
    ...(frontmatter || fences ? ['parseFrontmatter={parseYamlFrontmatter}'] : []),
    ...(fences ? ['components={defaultRegistry}'] : []),
  ];
  return [
    "import { Md } from '@vaneui/md';",
    ...(frontmatter || fences ? ["import { parseYamlFrontmatter } from '@vaneui/md/yaml';"] : []),
    ...(fences ? ["import { defaultRegistry } from '@vaneui/md/registry';"] : []),
    '',
    `const content = \`${escaped}\`;`,
    '',
    'export function Content() {',
    `  return <Md ${props.join(' ')}/>;`,
    '}',
    '',
  ].join('\n');
}

function download(name: string, type: string, body: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function MarkdownEditor() {
  const [text, setText] = useState(SAMPLES[0].body);
  const [tab, setTab] = useState<Tab>('preview');
  const [scheme, setScheme] = useState<Scheme>('light');
  const deferred = useDeferredValue(text);
  const area = useRef<HTMLTextAreaElement>(null);
  const loaded = useRef(false);

  // The draft is kept in this browser only
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      // Storage blocked: start from the sample
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser storage lives outside React and is read once, after hydration
    if (saved !== null) setText(saved);
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    const t = setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, text);
      } catch {
        // Storage full or blocked: the draft lives as long as the tab
      }
    }, SAVE_DELAY_MS);
    return () => clearTimeout(t);
  }, [text]);

  const apply = (run: Edit) => {
    const el = area.current;
    if (!el) return;
    const next = run({ value: el.value, start: el.selectionStart, end: el.selectionEnd });
    // The edit fires an input event, and onChange takes the new text from there
    if (editText(el, next.value)) {
      el.setSelectionRange(next.start, next.end);
      return;
    }
    setText(next.value);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(next.start, next.end);
    });
  };

  // A sample replaces the text as an edit, so undo brings the draft back
  const replaceWith = (sample: Sample) => {
    const el = area.current;
    if (el && editText(el, sample.body)) {
      el.setSelectionRange(0, 0);
      el.scrollTop = 0;
    } else {
      setText(sample.body);
    }
  };

  // The draft is kept nowhere else, so a sample asks first unless the draft is empty or an untouched sample
  const [confirm, setConfirm] = useState<{ sample: Sample; button: HTMLElement; open: boolean; replace: boolean } | null>(null);
  const confirmTitle = useId();
  const loadSample = (sample: Sample, button: HTMLElement) => {
    if (draftNeedsConfirm(text, SAMPLES)) setConfirm({ sample, button, open: true, replace: false });
    else replaceWith(sample);
  };
  const closeConfirm = (replace: boolean) => setConfirm(c => c && { ...c, open: false, replace });
  // The page behind the dialog is inert until it closes, so the edit waits for the dialog to go
  const afterConfirm = () => {
    if (!confirm) return;
    if (confirm.replace) replaceWith(confirm.sample);
    confirm.button.focus();
    setConfirm(null);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // The editor owns its shortcuts: Ctrl+K is Link here, not the site search
    const action = takeShortcut(e, ACTIONS, isApple());
    if (action) apply(action.run);
  };

  const output = useMemo(() => {
    if (tab === 'html') return { language: 'html', fileName: 'document.html', code: tryExport(() => markdownToHtml(deferred, { parseYaml: parseYamlFrontmatter })) };
    if (tab === 'jsx') return { language: 'tsx', fileName: 'Content.tsx', code: tryExport(() => markdownToJsx(deferred, { parseYaml: parseYamlFrontmatter })) };
    if (tab === 'md') return { language: 'tsx', fileName: 'Content.tsx', code: mdSnippet(deferred) };
    return null;
  }, [tab, deferred]);

  // The text whose .html could not be written, so the message goes with the next change
  const [notDownloaded, setNotDownloaded] = useState<string | null>(null);
  const downloadHtml = () => {
    const html = tryExport(() => markdownToHtmlDocument(text, { parseYaml: parseYamlFrontmatter }));
    setNotDownloaded(html === null ? text : null);
    if (html !== null) download('document.html', 'text/html', html);
  };

  const stats = textStats(text);
  const modifier = useApple() ? 'Cmd' : 'Ctrl';
  const nameOf = (action: typeof ACTIONS[number]) => action.key ? `${action.label} (${modifier}+${action.key.toUpperCase()})` : action.label;

  return (
    <ToolShell slug="markdown-editor" actions={
      <>
        <Button type="button" secondary onClick={() => download('document.md', 'text/markdown', text)}>
          <Download aria-hidden="true"/> Download .md
        </Button>
        <Button type="button" secondary onClick={downloadHtml}>
          <Download aria-hidden="true"/> Download .html
        </Button>
      </>
    }>
      {notDownloaded === text && <Alert danger><Text>{TOO_DEEP}</Text></Alert>}
      <Row justifyBetween flexWrap>
        <Row xs flexWrap role="group" aria-label="Formatting">
          {ACTIONS.map(a => (
            <IconButton key={a.label} ghost secondary type="button" onClick={() => apply(a.run)}
                        aria-label={nameOf(a)} title={nameOf(a)}>
              <a.icon aria-hidden="true"/>
            </IconButton>
          ))}
        </Row>
        <Row xs flexWrap>
          <Text sm secondary>Start from</Text>
          {SAMPLES.map(s => (
            <Button key={s.id} xs secondary type="button" onClick={e => loadSample(s, e.currentTarget)}>{s.label}</Button>
          ))}
        </Row>
      </Row>

      <Row itemsStretch tabletStack>
        <Col xs flex1 tabletWFull minW0>
          <Textarea ref={area} fontMono value={text} onChange={e => setText(e.target.value)} onKeyDown={onKeyDown}
                    aria-label="Markdown" spellCheck={false}
                    resizeNone className="h-[40rem] max-tablet:h-[24rem]"/>
          <Text xs tertiary>
            {stats.words.toLocaleString('en')} words · {stats.characters.toLocaleString('en')} characters ·{' '}
            {stats.minutes} min read · the draft stays in this browser
          </Text>
        </Col>

        <Col xs flex1 tabletWFull itemsStretch minW0>
          <Row justifyBetween flexWrap>
            <Segmented label="Output" options={TABS} value={tab} onChange={setTab}/>
            {tab === 'preview' && <Segmented label="Preview scheme" options={SCHEMES} value={scheme} onChange={setScheme}/>}
          </Row>
          {output ? (
            <Col noGap block wFull minW0 overflowAuto className="h-[37.5rem] max-tablet:h-auto">
              {output.code === null
                ? <Alert danger><Text>{TOO_DEEP}</Text></Alert>
                : <CodeBlock code={output.code} language={output.language} fileName={output.fileName}/>}
            </Col>
          ) : (
            <Col noGap wFull minW0 data-theme={scheme} className="h-[37.5rem] max-tablet:h-auto">
              <Card hFull overflowAuto tabIndex={0} role="region" aria-label="Preview">
                <PreviewBoundary resetKey={deferred}>
                  {/* Headings render one level down, so the page keeps a single <h1> */}
                  <Md content={deferred} parseFrontmatter={parseYamlFrontmatter} components={defaultRegistry}
                      sanitize={strictSanitizePolicy} highlight={highlight[scheme]} config={PREVIEW_CONFIG}/>
                </PreviewBoundary>
              </Card>
            </Col>
          )}
        </Col>
      </Row>

      <Modal sm open={!!confirm?.open} onClose={() => closeConfirm(false)} onExitComplete={afterConfirm}
             aria-labelledby={confirmTitle}>
        <ModalHeader>
          <Title sm as="h2" id={confirmTitle}>Replace your draft?</Title>
        </ModalHeader>
        <ModalBody>
          <Text sm>
            The {confirm?.sample.label} sample replaces your text. Your draft is kept only in this browser:
            to get it back, press {modifier}+Z in the editor.
          </Text>
        </ModalBody>
        <ModalFooter>
          <Button type="button" secondary onClick={() => closeConfirm(false)}>Cancel</Button>
          <Button type="button" filled onClick={() => closeConfirm(true)}>Replace</Button>
        </ModalFooter>
      </Modal>
    </ToolShell>
  );
}
