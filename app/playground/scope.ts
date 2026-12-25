import * as React from 'react';
import * as VaneUI from '@vaneui/ui';
import * as Lucide from 'lucide-react';
import * as DemoHeadings from '../docs/demoHeadings';
import { GitHubMark } from '../landing/frame';

/** What lucide-react exports next to its icons, and `Infinity`, which stays the number here (the icon is InfinityIcon) */
const NOT_ICONS = new Set(['Icon', 'icons', 'createLucideIcon', 'LucideProvider', 'useLucideContext', 'Infinity']);

/** Lucide has no company marks; saved snippets use this one like an icon */
function GitHub({ size = 24, className = '', ...props }: { size?: number | string } & React.SVGProps<SVGSVGElement>) {
  return React.createElement(GitHubMark, { width: size, height: size, className, ...props });
}

// Identifiers injected into every playground snippet: the one place on the site that loads every
// icon there is, so only the playground imports this file. The icons are spread first, so a name
// VaneUI has too (Code, Link, Menu) is VaneUI's, as in the docs demos, and the icon goes by its
// suffixed name (CodeIcon, LinkIcon, MenuIcon).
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
  // PageTitle, SectionTitle and Title render as <div> in the preview, as in the docs
  // demos, so a snippet's headings don't join the page outline under its h1
  ...DemoHeadings,
};
