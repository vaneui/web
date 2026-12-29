'use client'

import { useEffect } from 'react';
import { movedReleaseHref } from '../../lib/docs/changelog';

/** The hash never reaches the server, so links to an older release move to its minor's page here. */
export function MovedReleaseRedirect({ base, olderSlugs }: { base: string; olderSlugs: string[] }) {
  useEffect(() => {
    const move = () => {
      const href = movedReleaseHref(window.location.hash, base, olderSlugs);
      if (href) window.location.replace(href);
    };
    move();
    window.addEventListener('hashchange', move);
    return () => window.removeEventListener('hashchange', move);
  }, [base, olderSlugs]);
  return null;
}
