'use client'

import { IconButton } from '@vaneui/ui';
import { Moon, Sun } from 'react-feather';
import { useIsDark } from '../utils/useIsDark';

export function ThemeToggle() {
  const dark = useIsDark();

  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // storage can be blocked; the choice then lasts for this page view only
    }
  };

  // A toggle with a fixed name and its state: a screen reader says "Dark theme, pressed" after a
  // press, where a name that flips is not read again while the button keeps focus
  return (
    <IconButton ghost aria-label="Dark theme" aria-pressed={dark} onClick={toggle}>
      {dark ? <Sun aria-hidden="true"/> : <Moon aria-hidden="true"/>}
    </IconButton>
  );
}
