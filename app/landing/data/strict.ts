import type { ThemeDefaults } from '@vaneui/ui';
import type { CssVars } from './themeUtils';

export const strictCssVars: CssVars = {
  '--bw': '2px',
  '--rw': '2px',
  '--color-bg-primary': '#ffffff',
  '--color-bg-raised': '#ffffff',
  '--color-bg-secondary': '#ffffff',
  '--color-bg-tertiary': '#f3f4f6',
  '--color-border-primary': '#111827',
  '--color-border-secondary': '#000000',
  '--color-text-primary': '#000000',
  '--color-text-secondary': '#111827',
  '--color-bg-filled-success': '#111827',
  '--color-bg-filled-hover-success': '#000000',
  '--color-bg-filled-active-success': '#374151',
};

export const strictDefaults: ThemeDefaults = {
  title: {
    fontMono: true,
    uppercase: true,
  },
  text: {
    fontMono: true,
  },
  img: {
    sm: true,
    sharp: true,
  },
  button: {
    main: { sharp: true, lg: true },
  },
  card: {
    main: { sm: true, sharp: true, noShadow: true },
  },
  chip: {
    primary: true,
    sharp: true,
    xs: true,
    uppercase: true,
  },
  divider: {
    primary: true,
  }
}
