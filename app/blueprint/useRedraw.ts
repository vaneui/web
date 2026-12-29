'use client';

import { useEffect, type RefObject } from 'react';

/** Again on every change of size. The enlargement is a transform, which changes no size. */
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
