import React from 'react';
import { blueprintPages, ladderPages } from './pages';
import { SizeLadder } from './SizeLadder';
import { StillDrawing } from './StillDrawing';

/** The drawing a docs page opens with, by the page's slug; null on a page without one */
export function pageDrawing(slug: string, name: string): React.ReactElement | null {
  if (ladderPages.has(slug)) return <SizeLadder/>;
  if (!Object.hasOwn(blueprintPages, slug)) return null;
  const { specimen, ...drawing } = blueprintPages[slug];
  return <StillDrawing slug={slug} name={name} {...drawing}>{specimen}</StillDrawing>;
}
