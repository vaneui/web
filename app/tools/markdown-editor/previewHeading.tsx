import React from 'react';
import { Title } from '@vaneui/ui';

// The sizes MdHeading gives levels 1 to 6
const SIZES = [{ xl: true }, { lg: true }, { md: true }, { sm: true }, { xs: true }, { xs: true }] as const;

interface PreviewHeadingProps {
  level?: number;
  children?: React.ReactNode;
  [attribute: string]: unknown;
}

/** One level below its own, so `#` is an <h2> under the page's <h1>. A replacement renderer gets no `mdContext`. */
export function PreviewHeading({ level, children, ...attributes }: PreviewHeadingProps) {
  const depth = Math.min(Math.max(Math.trunc(Number(level)) || 1, 1), 6);
  const tag = `h${Math.min(depth + 1, 6)}` as 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  return <Title {...attributes} {...SIZES[depth - 1]} as={tag}>{children}</Title>;
}

/** `config` for the preview's `<Md>` */
export const PREVIEW_CONFIG = { components: { MdHeading: PreviewHeading } };
