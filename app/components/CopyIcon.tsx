import React from 'react';
import { Check, CircleExclamationPoint, Copy, type LucideIcon } from 'lucide-react';
import type { CopyState } from '../utils/useCopy';

/** The icon of a copy button: what it copies, then a check, or a warning when the browser refused */
export function CopyIcon({ state, idle: Idle = Copy }: { state: CopyState; idle?: LucideIcon }) {
  if (state === 'copied') return <Check aria-hidden="true"/>;
  if (state === 'failed') return <CircleExclamationPoint aria-hidden="true"/>;
  return <Idle aria-hidden="true"/>;
}
