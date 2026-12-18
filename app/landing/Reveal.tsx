'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';

/** Fades its child in on first scroll into view; content stays visible without JS or with reduced motion */
export function Reveal({ children, delay = 0, className = '' }: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'idle' | 'out' | 'in'>('idle');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Hide only content fully below the fold, so anything already visible never fades out
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setState('in');
        io.disconnect();
      } else if (e.boundingClientRect.top >= window.innerHeight) {
        setState(s => (s === 'idle' ? 'out' : s));
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keyboard focus reveals the block for good (landing.css shows it at once while it has focus),
  // also when it stops in the bottom tenth of the screen, where the observer does not count it
  return (
    <div ref={ref} data-reveal={state} className={className} style={{ '--reveal-delay': `${delay}ms` } as React.CSSProperties}
         onFocus={() => setState('in')}>
      {children}
    </div>
  );
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

/** True when the visitor asked for reduced motion. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}
