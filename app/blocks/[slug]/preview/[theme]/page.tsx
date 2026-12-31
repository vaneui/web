import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Col, Stack } from '@vaneui/ui';
import { BLOCK_THEMES, BLOCKS, blockHref, findBlock, isBlockTheme } from '../../../blocks';
import { BlockRender } from '../../../BlockRender';

// For the iframe on the block's page. One theme per URL, so the page is static.

interface PreviewPageProps {
  params: Promise<{ slug: string; theme: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): { slug: string; theme: string }[] {
  return BLOCKS.flatMap(block => BLOCK_THEMES.map(theme => ({ slug: block.slug, theme })));
}

export async function generateMetadata({ params }: PreviewPageProps): Promise<Metadata> {
  const { slug, theme } = await params;
  const block = findBlock(slug);
  if (!block) return {};
  return {
    title: `${block.name} Block Preview, ${theme === 'dark' ? 'Dark' : 'Light'} | VaneUI`,
    robots: { index: false },
    // The block page is the page to index
    alternates: { canonical: blockHref(block.slug) },
  };
}

/** Runs while the page parses. <html> takes the theme for menus in a portal; links and forms do not navigate. */
const previewScript = (theme: string) => `
document.documentElement.dataset.theme = ${JSON.stringify(theme)};
document.addEventListener('click', function (event) {
  var link = event.target instanceof Element && event.target.closest('a[href]');
  if (link && link.getAttribute('href').charAt(0) !== '#') event.preventDefault();
}, true);
document.addEventListener('submit', function (event) { event.preventDefault(); }, true);`;

/** In a frame a dialog waits until someone is in the frame, so the page around it keeps its focus and scroll. */
const dialogScript = `
if (window.top !== window) {
  var focusElement = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (options) {
    if (document.hasFocus()) focusElement.call(this, options);
  };
}
if (location.hash === '#thumb') document.documentElement.inert = true;`;

export default async function BlockPreviewPage({ params }: PreviewPageProps) {
  const { slug, theme } = await params;
  const block = findBlock(slug);
  if (!block || !isBlockTheme(theme)) notFound();

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: previewScript(theme) + (block.kind === 'dialog' ? dialogScript : '') }}/>
      {block.kind === 'dialog' ? (
        // The page behind the dialog, which sits above it in the top layer, outside this root.
        <Col noGap secondary itemsCenter justifyCenter data-theme={theme} data-block-root minHDvh>
          <BlockRender slug={block.slug}/>
        </Col>
      ) : block.kind === 'card' ? (
        // A slot as wide as the preview's chosen width (--block-slot), which shrinks with a narrower screen.
        <Stack xl noGap flexNowrap secondary itemsCenter data-theme={theme}>
          <Col noGap block wFull data-block-root style={{ maxWidth: `var(--block-slot, ${block.cardWidth ?? 400}px)` }}>
            <BlockRender slug={block.slug}/>
          </Col>
        </Stack>
      ) : (
        <Col noGap primary data-theme={theme} data-block-root minHDvh>
          <BlockRender slug={block.slug}/>
        </Col>
      )}
    </>
  );
}
