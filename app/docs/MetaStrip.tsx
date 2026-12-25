'use client'

import React, { useState } from 'react';
import { Row, Button, Menu, MenuItem, Text } from '@vaneui/ui';
import { Check, ChevronDown, CircleExclamationPoint, Copy, ExternalLink, MessageSquare, Pencil } from 'lucide-react';
import { GitHubMark } from '../landing/frame';
import { DocPageFrontmatter } from './types';
import { docsMarkdownPath, docsMarkdownUrl } from '../../lib/docs/markdownUrls';
import { componentSourceUrl } from '../../lib/docs/sourceUrl';

interface MetaStripProps {
  frontmatter: DocPageFrontmatter;
  slug: string;
  category: string;
}

type CopyStatus = 'idle' | 'copying' | 'copied' | 'error';

const WEB_REPO = 'https://github.com/vaneui/web/blob/main';

// Chat apps that open with a prompt prefilled from the `q` query parameter.
// ChatGPT's `hints=search` turns on web search, so it fetches the page.
const CHAT_APPS = [
  { name: 'ChatGPT', url: 'https://chatgpt.com/?hints=search&q=' },
  { name: 'Claude', url: 'https://claude.ai/new?q=' },
] as const;

export function MetaStrip({ frontmatter, slug, category }: MetaStripProps) {
  const [importStatus, setImportStatus] = useState<CopyStatus>('idle');
  const [mdStatus, setMdStatus] = useState<CopyStatus>('idle');

  const { importPath } = frontmatter;
  const sourceUrl = componentSourceUrl(frontmatter.componentKey);
  const editUrl = `${WEB_REPO}/app/docs/data/${category}/${slug}.md`;
  // The chat apps fetch the public Markdown copy, so the prompt carries its absolute URL
  const chatPrompt = encodeURIComponent(
    `Read ${docsMarkdownUrl(category, slug)} and answer my questions about it.`,
  );

  function handleCopyImport() {
    if (!importPath) return;
    setImportStatus('copying');
    navigator.clipboard.writeText(importPath).then(
      () => {
        setImportStatus('copied');
        setTimeout(() => setImportStatus('idle'), 1500);
      },
      () => {
        setImportStatus('error');
        setTimeout(() => setImportStatus('idle'), 2000);
      },
    );
  }

  async function handleCopyMarkdown() {
    // Not `disabled` while it copies: a disabled button loses keyboard focus to the page
    if (mdStatus === 'copying') return;
    setMdStatus('copying');
    try {
      const res = await fetch(docsMarkdownPath(category, slug));
      if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
      const md = await res.text();
      await navigator.clipboard.writeText(md);
      setMdStatus('copied');
      setTimeout(() => setMdStatus('idle'), 1500);
    } catch (err) {
      console.error('Copy failed:', err);
      setMdStatus('error');
      setTimeout(() => setMdStatus('idle'), 2000);
    }
  }

  function copyIcon(status: CopyStatus) {
    if (status === 'copied') return <Check className="size-3.5 text-success" aria-hidden="true" />;
    if (status === 'error') return <CircleExclamationPoint className="size-3.5" aria-hidden="true" />;
    return <Copy className="size-3.5" aria-hidden="true" />;
  }

  function copyLabel(status: CopyStatus, idleLabel: string, copiedLabel: string) {
    if (status === 'copying') return 'Copying…';
    if (status === 'copied') return copiedLabel;
    if (status === 'error') return 'Failed';
    return idleLabel;
  }

  return (
    <Row justifyBetween flexWrap>
      {importPath && (
        // A long import (Table, Grid) wraps inside the button instead of running past a phone's edge
        <Button
          xs
          secondary
          noShadow
          fontMono
          whitespaceNormal
          textLeft
          onClick={handleCopyImport}
          title={importStatus === 'copied' ? 'Copied!' : `Click to copy: ${importPath}`}
          // The name starts with the code it shows, so a voice command that reads the button works
          aria-label={`${importPath}, copy`}
        >
          {copyIcon(importStatus)}
          {importPath}
        </Button>
      )}
      {/* The button's name stays the code it copies, so the status line tells a screen reader */}
      {importPath && (
        <Text srOnly tag="span" role="status">
          {importStatus === 'copied' ? 'Import copied' : importStatus === 'error' ? 'Copy failed' : ''}
        </Text>
      )}

      <Row justifyEnd flexWrap>
        {sourceUrl && (
          <Button
            xs
            secondary
            noShadow
            href={sourceUrl}
            tag="a"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View source on GitHub"
          >
            <GitHubMark className="size-3.5" />
            Source
            <ExternalLink className="size-3 opacity-60" aria-hidden="true" />
          </Button>
        )}

        <Button
          xs
          secondary
          noShadow
          href={editUrl}
          tag="a"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Edit this page on GitHub"
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          Edit this page
          <ExternalLink className="size-3 opacity-60" aria-hidden="true" />
        </Button>

        {/* The visible text is the name, so it reads "Copied!" while the text says so; the status
            line tells a screen reader that the copy happened */}
        <Button
          xs
          secondary
          noShadow
          onClick={handleCopyMarkdown}
          aria-disabled={mdStatus === 'copying'}
        >
          {copyIcon(mdStatus)}
          {copyLabel(mdStatus, 'Copy as Markdown', 'Copied!')}
        </Button>
        <Text srOnly tag="span" role="status">
          {mdStatus === 'copied' ? 'Page copied as Markdown' : mdStatus === 'error' ? 'Copy failed' : ''}
        </Text>

        {/* One menu for the chat apps keeps the strip to two rows; items are links, so Enter opens them too */}
        <Menu
          trigger={
            <Button xs secondary noShadow aria-label="Open in a chat app">
              <MessageSquare className="size-3.5" aria-hidden="true" />
              Open in
              <ChevronDown className="size-3 opacity-60" aria-hidden="true" />
            </Button>
          }
        >
          {CHAT_APPS.map(app => (
            <MenuItem
              key={app.name}
              href={`${app.url}${chatPrompt}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open this page in ${app.name}`}
            >
              {app.name}
              <ExternalLink className="size-3 opacity-60" aria-hidden="true" />
            </MenuItem>
          ))}
        </Menu>
      </Row>
    </Row>
  );
}
