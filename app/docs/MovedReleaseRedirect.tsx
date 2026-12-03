'use client'

import { useEffect } from 'react';
import { movedReleaseHref } from '../../lib/docs/changelog';

/**
 * Links to a release of an older minor version still point at the changelog page
 * (`/docs/reference/changelog#id-1-6-0`); the release now lives on its minor's page. The hash
 * never reaches the server, so the move happens here, on load and when the hash changes.
 */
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
