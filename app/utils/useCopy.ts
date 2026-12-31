'use client';

import { useEffect, useRef, useState } from 'react';

export type CopyState = 'idle' | 'copying' | 'copied' | 'failed';

/** How long a button says that it copied, or that the browser refused */
const SAYS_FOR = 1500;

/** Copies a text, or what a function loads, and says how it went. Copying again starts the time again. */
export function useCopy() {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (text: string | (() => Promise<string>)) => {
    clearTimeout(timer.current);
    // Empties the status line, so the same words are announced again
    setState('copying');
    const outcome = await write(text);
    clearTimeout(timer.current);
    setState(outcome);
    timer.current = setTimeout(() => setState('idle'), SAYS_FOR);
  };
  return { state, copy };
}

async function write(text: string | (() => Promise<string>)): Promise<CopyState> {
  try {
    // Without a permission the write is refused, and on a page without https there is no clipboard at all
    await navigator.clipboard.writeText(typeof text === 'string' ? text : await text());
    return 'copied';
  } catch {
    return 'failed';
  }
}
