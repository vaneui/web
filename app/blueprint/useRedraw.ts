'use client';

import { useEffect, type RefObject } from 'react';

/** A turned Spinner has a wider box, so it stands upright while `measure` runs and then turns on from where it was. */
function withSpinnersUpright(subject: HTMLElement, measure: () => void) {
  const turns = [...subject.querySelectorAll('.vane-spinner')].flatMap(spinner => spinner.getAnimations());
  const times = turns.map(turn => turn.currentTime);
  for (const turn of turns) turn.currentTime = 0;
  measure();
  turns.forEach((turn, i) => { turn.currentTime = times[i]; });
}

/** Again on every change of size. The enlargement is a transform, which changes no size. */
export function useRedraw(figure: RefObject<HTMLElement | null>, draw: (figure: HTMLElement, subject: HTMLElement) => void) {
  useEffect(() => {
    const el = figure.current;
    const subject = el?.querySelector<HTMLElement>('[data-blueprint-subject]');
    if (!el || !subject) return;
    const observer = new ResizeObserver(() => withSpinnersUpright(subject, () => draw(el, subject)));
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
