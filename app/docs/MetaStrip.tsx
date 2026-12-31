'use client'

import React from 'react';
import { Row, Button, Icon, Menu, MenuItem, Text } from '@vaneui/ui';
import { ChevronDown, ExternalLink, MessageSquare, Pencil } from 'lucide-react';
import { CopyIcon } from '../components/CopyIcon';
import { GitHubMark } from '../landing/frame';
import { DocPageFrontmatter } from './types';
import { docsMarkdownPath, docsMarkdownUrl } from '../../lib/docs/markdownUrls';
import { componentSourceUrl } from '../../lib/docs/sourceUrl';
import { useCopy, type CopyState } from '../utils/useCopy';

interface MetaStripProps {
  frontmatter: DocPageFrontmatter;
  slug: string;
  category: string;
}

const MARKDOWN_LABEL: Record<CopyState, string> = {
  idle: 'Copy as Markdown', copying: 'Copying…', copied: 'Copied!', failed: 'Copy failed',
};

const WEB_REPO = 'https://github.com/vaneui/web/blob/main';

// The prompt is in `q`. `hints=search` turns on web search, so ChatGPT fetches the page.
const CHAT_APPS = [
  { name: 'ChatGPT', url: 'https://chatgpt.com/?hints=search&q=' },
  { name: 'Claude', url: 'https://claude.ai/new?q=' },
] as const;

export function MetaStrip({ frontmatter, slug, category }: MetaStripProps) {
  const importCopy = useCopy();
  const markdownCopy = useCopy();

  const { importPath } = frontmatter;
  const sourceUrl = componentSourceUrl(frontmatter.componentKey);
  const editUrl = `${WEB_REPO}/app/docs/data/${category}/${slug}.md`;
  // The chat apps fetch the public Markdown copy, so the prompt carries its absolute URL
  const chatPrompt = encodeURIComponent(
    `Read ${docsMarkdownUrl(category, slug)} and answer my questions about it.`,
  );

  const loadMarkdown = async () => {
    const res = await fetch(docsMarkdownPath(category, slug));
    if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
    return res.text();
  };

  return (
    <Row justifyBetween flexWrap>
      {importPath && (
        // A long import (Table, Grid) wraps inside the button instead of running past a phone's edge
        <Button
          xs
          secondary={importCopy.state !== 'copied'}
          success={importCopy.state === 'copied'}
          noShadow
          fontMono
          whitespaceNormal
          textLeft
          onClick={() => importCopy.copy(importPath)}
          title={importCopy.state === 'copied' ? 'Copied!' : `Click to copy: ${importPath}`}
          // The name starts with the code it shows, so a voice command that reads the button works
          aria-label={`${importPath}, copy`}
        >
          <CopyIcon state={importCopy.state}/>
          {importPath}
        </Button>
      )}
      {/* The button's name stays the code it copies, so the status line tells a screen reader */}
      {importPath && (
        <Text srOnly as="span" role="status">
          {importCopy.state === 'copied' ? 'Import copied' : importCopy.state === 'failed' ? 'Copy failed' : ''}
        </Text>
      )}

      <Row justifyEnd flexWrap>
        {sourceUrl && (
          <Button
            xs
            secondary
            noShadow
            href={sourceUrl}
            as="a"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View source on GitHub"
          >
            <GitHubMark/>
            Source
            <Icon xs secondary><ExternalLink/></Icon>
          </Button>
        )}

        <Button
          xs
          secondary
          noShadow
          href={editUrl}
          as="a"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Edit this page on GitHub"
        >
          <Pencil aria-hidden="true"/>
          Edit this page
          <Icon xs secondary><ExternalLink/></Icon>
        </Button>

        {/* The visible text is the name, so it reads "Copied!" too; the status line announces the copy. */}
        <Button
          xs
          secondary={markdownCopy.state !== 'copied'}
          success={markdownCopy.state === 'copied'}
          noShadow
          // Not `disabled` while it copies: a disabled button loses keyboard focus to the page
          onClick={() => { if (markdownCopy.state !== 'copying') markdownCopy.copy(loadMarkdown); }}
          aria-disabled={markdownCopy.state === 'copying'}
        >
          <CopyIcon state={markdownCopy.state}/>
          {MARKDOWN_LABEL[markdownCopy.state]}
        </Button>
        <Text srOnly as="span" role="status">
          {markdownCopy.state === 'copied' ? 'Page copied as Markdown' : markdownCopy.state === 'failed' ? 'Copy failed' : ''}
        </Text>

        {/* One menu for the chat apps keeps the strip to two rows; items are links, so Enter opens them too */}
        <Menu
          trigger={
            <Button xs secondary noShadow aria-label="Open in a chat app">
              <MessageSquare aria-hidden="true"/>
              Open in
              <Icon xs secondary><ChevronDown/></Icon>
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
              <Icon xs secondary><ExternalLink/></Icon>
            </MenuItem>
          ))}
        </Menu>
      </Row>
    </Row>
  );
}
