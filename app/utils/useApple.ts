'use client';

import { useSyncExternalStore } from 'react';

const noSubscribe = () => () => {};

/** An Apple keyboard, where shortcuts use Cmd */
export const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** `isApple`, or null until the client knows it */
export const useApple = () => useSyncExternalStore<boolean | null>(noSubscribe, isApple, () => null);
