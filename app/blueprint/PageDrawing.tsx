import React from 'react';
import { blueprintPages, ladderPages, type DrawnPage } from './pages';
import { SizeLadder, StillDrawing } from './registry';

/** The drawing a docs page opens with, by the page's slug; null on a page without one */
export function pageDrawing(slug: string, name: string): React.ReactElement | null {
  if (ladderPages.has(slug)) return <SizeLadder/>;
  if (!Object.hasOwn(blueprintPages, slug)) return null;
  return <StillDrawing slug={slug as DrawnPage} name={name} {...blueprintPages[slug]}/>;
}
