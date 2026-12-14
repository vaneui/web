import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Col } from '@vaneui/ui';
import { BLOCK_THEMES, BLOCKS, blockHref, findBlock, isBlockTheme } from '../../../blocks';
import { BlockRender } from '../../../BlockRender';

// The block alone, for the iframe on its page: no site header or footer, one theme per URL so the
// page is static (no search params).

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

/**
 * Runs while the page parses: the theme goes on <html> too, so menus that render in a portal and
 * the native controls follow it, and links do not navigate, so the preview stays on the block.
 */
const previewScript = (theme: string) => `
document.documentElement.dataset.theme = ${JSON.stringify(theme)};
document.addEventListener('click', function (event) {
  var link = event.target instanceof Element && event.target.closest('a[href]');
  if (link && link.getAttribute('href').charAt(0) !== '#') event.preventDefault();
}, true);`;

/**
 * A dialog opens with its page and moves focus into itself. In a frame it waits until someone is
 * in the frame, so the block page around the preview keeps its focus and scroll position. The
 * gallery's thumbnail (#thumb) is a picture: nothing in it takes focus or the pointer.
 */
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
        // The page behind the dialog: its button in the middle of a gray screen. The open dialog
        // sits above it in the top layer, outside this root
        <Col noGap secondary itemsCenter justifyCenter data-theme={theme} data-block-root className="min-h-dvh">
          <BlockRender slug={block.slug}/>
        </Col>
      ) : block.kind === 'card' ? (
        // A card on a gray stage, in a slot as wide as the preview's chosen width (--block-slot, set
        // by the block page), with room around it; the slot shrinks with a narrower screen
        <Col noGap secondary itemsCenter data-theme={theme}>
          <div data-block-root className="w-full p-10 max-mobile:p-4"
               style={{ maxWidth: `calc(var(--block-slot, ${block.cardWidth ?? 400}px) + 5rem)` }}>
            <BlockRender slug={block.slug}/>
          </div>
        </Col>
      ) : (
        <Col noGap primary data-theme={theme} data-block-root className="min-h-dvh">
          <BlockRender slug={block.slug}/>
        </Col>
      )}
    </>
  );
}
