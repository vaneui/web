'use client';

// Loads the drawing of a docs page, on that page only. A drawing brings its component along, so one
// static import here would put it into the script of every docs page. `next/dynamic` renders it on the
// server and asks for its script early, as for the live demos.
import React from 'react';
import dynamic from 'next/dynamic';
import type { BlueprintPage, DrawnPage } from './pages';
import type { StillProps } from './StillDrawing';

/** The leading underscore keeps the folder out of routing: `icon.tsx` would be an icon route */
const drawings: Record<DrawnPage, React.ComponentType<StillProps>> = {
  accordion: dynamic(() => import('./_drawings/accordion')),
  alert: dynamic(() => import('./_drawings/alert')),
  avatar: dynamic(() => import('./_drawings/avatar')),
  badge: dynamic(() => import('./_drawings/badge')),
  blockquote: dynamic(() => import('./_drawings/blockquote')),
  breadcrumb: dynamic(() => import('./_drawings/breadcrumb')),
  button: dynamic(() => import('./_drawings/button')),
  card: dynamic(() => import('./_drawings/card')),
  checkbox: dynamic(() => import('./_drawings/checkbox')),
  chip: dynamic(() => import('./_drawings/chip')),
  code: dynamic(() => import('./_drawings/code')),
  col: dynamic(() => import('./_drawings/col')),
  container: dynamic(() => import('./_drawings/container')),
  divider: dynamic(() => import('./_drawings/divider')),
  field: dynamic(() => import('./_drawings/field')),
  grid: dynamic(() => import('./_drawings/grid')),
  icon: dynamic(() => import('./_drawings/icon')),
  'icon-button': dynamic(() => import('./_drawings/icon-button')),
  img: dynamic(() => import('./_drawings/img')),
  input: dynamic(() => import('./_drawings/input')),
  kbd: dynamic(() => import('./_drawings/kbd')),
  label: dynamic(() => import('./_drawings/label')),
  link: dynamic(() => import('./_drawings/link')),
  list: dynamic(() => import('./_drawings/list')),
  mark: dynamic(() => import('./_drawings/mark')),
  menu: dynamic(() => import('./_drawings/menu')),
  modal: dynamic(() => import('./_drawings/modal')),
  navlink: dynamic(() => import('./_drawings/navlink')),
  overlay: dynamic(() => import('./_drawings/overlay')),
  'page-title': dynamic(() => import('./_drawings/page-title')),
  popup: dynamic(() => import('./_drawings/popup')),
  progress: dynamic(() => import('./_drawings/progress')),
  radio: dynamic(() => import('./_drawings/radio')),
  row: dynamic(() => import('./_drawings/row')),
  section: dynamic(() => import('./_drawings/section')),
  'section-title': dynamic(() => import('./_drawings/section-title')),
  'segmented-control': dynamic(() => import('./_drawings/segmented-control')),
  select: dynamic(() => import('./_drawings/select')),
  skeleton: dynamic(() => import('./_drawings/skeleton')),
  spinner: dynamic(() => import('./_drawings/spinner')),
  stack: dynamic(() => import('./_drawings/stack')),
  switch: dynamic(() => import('./_drawings/switch')),
  table: dynamic(() => import('./_drawings/table')),
  text: dynamic(() => import('./_drawings/text')),
  textarea: dynamic(() => import('./_drawings/textarea')),
  title: dynamic(() => import('./_drawings/title')),
  tooltip: dynamic(() => import('./_drawings/tooltip')),
};
const Ladder = dynamic(() => import('./SizeLadder'));

/** The sheet of a drawing: it has its place on the page before the drawing on it has loaded, so nothing below moves */
const Sheet = ({ height: [wide, phone], children }: { height: [wide: number, phone: number]; children: React.ReactNode }) => (
  <div className="bp-sheet" style={{ '--bp-high': `${wide}rem`, '--bp-low': `${phone}rem` } as React.CSSProperties}>{children}</div>
);

/** One component with its sizes marked: the drawing in _drawings with this slug */
export function StillDrawing({ slug, height = [18.75, 15], ...props }: Omit<StillProps, 'slug'> & Pick<BlueprintPage, 'height'> & { slug: DrawnPage }) {
  const Drawing = drawings[slug];
  return <Sheet height={height}><Drawing slug={slug} {...props}/></Sheet>;
}

/** The five Button sizes on one ruler */
export const SizeLadder = () => <Sheet height={[13.75, 11.25]}><Ladder/></Sheet>;
