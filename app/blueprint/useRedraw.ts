'use client';

import { useEffect, type RefObject } from 'react';

/**
 * Calls `draw` once the page's fonts are ready, and again whenever the drawing or the component in it
 * changes its size (a wider screen, another padding at a breakpoint). The enlargement does not count:
 * a transform changes no size.
 */
export function useRedraw(figure: RefObject<HTMLElement | null>, draw: (figure: HTMLElement, subject: HTMLElement) => void) {
  useEffect(() => {
    const el = figure.current;
    const subject = el?.querySelector<HTMLElement>('[data-blueprint-subject]');
    if (!el || !subject) return;
    const observer = new ResizeObserver(() => draw(el, subject));
    let gone = false;
    document.fonts.ready.then(() => {
      if (gone) return;
      observer.observe(el);
      observer.observe(subject);
    });
    return () => {
      gone = true;
      observer.disconnect();
    };
  }, [figure, draw]);
}
