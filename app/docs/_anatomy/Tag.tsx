import React from 'react';

/** The name of a part, written on it: a mono word in a dashed box (blueprint.css) */
export function Tag({ children, end = false }: { children: string; end?: boolean }) {
  return <span className={`anatomy-tag${end ? ' anatomy-tag--end' : ''}`}>{children}</span>;
}
