import * as React from 'react';
import * as VaneUI from '@vaneui/ui';
import * as Lucide from 'lucide-react';
import * as DemoHeadings from '../docs/demoHeadings';
import { GitHubMark } from '../landing/frame';

/** What lucide-react exports next to its icons, and `Infinity`, which stays the number here. */
const NOT_ICONS = new Set(['Icon', 'icons', 'createLucideIcon', 'LucideProvider', 'useLucideContext', 'Infinity']);

/** Lucide has no company marks; saved snippets use this one like an icon */
function GitHub({ size = 24, className = '', ...props }: { size?: number | string } & React.SVGProps<SVGSVGElement>) {
  return React.createElement(GitHubMark, { width: size, height: size, className, ...props });
}

// Only the playground may import this: it loads every icon. Icons come first, so VaneUI's own names win.
export const scope: Record<string, unknown> = {
  React,
  useState: React.useState,
  useEffect: React.useEffect,
  useRef: React.useRef,
  useMemo: React.useMemo,
  useCallback: React.useCallback,
  useReducer: React.useReducer,
  ...Object.fromEntries(Object.entries(Lucide).filter(([name]) => !NOT_ICONS.has(name))),
  GitHub,
  ...(VaneUI as Record<string, unknown>),
  // As <div>, like the docs demos, so a snippet's headings do not join the page's outline.
  ...DemoHeadings,
};
