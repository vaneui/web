import type { ThemeDefaults } from '@vaneui/ui';
import type { CssVars } from './themeUtils';

export const playfulCssVars: CssVars = {
  '--br-scale': '2.5',
  '--bw': '4px',
  '--color-bg-raised': '#ffeaf3',
  '--color-bg-secondary': '#fdf2f8',
  '--color-bg-tertiary': '#fbcfe8',
  '--color-border-primary': '#f9a8d4',
  '--color-border-secondary': '#f9a8d4',
  '--color-text-primary': '#1f2937',
  '--color-text-secondary': '#831843',
  '--color-bg-filled-primary': '#facc15',
  '--color-bg-filled-hover-primary': '#eab308',
  '--color-bg-filled-active-primary': '#ca8a04',
  '--color-text-filled-primary': '#1f2937',
  '--color-bg-filled-secondary': '#60a5fa',
  '--color-bg-filled-hover-secondary': '#3b82f6',
  '--color-bg-filled-active-secondary': '#2563eb',
  '--color-text-filled-secondary': '#1f2937',
  '--color-bg-filled-success': '#f472b6',
  '--color-bg-filled-hover-success': '#db2777',
  '--color-bg-filled-active-success': '#be185d',
  '--color-text-filled-success': '#1f2937',
};

export const playfulDefaults: ThemeDefaults = {
  button: {
    main: { pill: true, filled: true, lg: true, fontBold: true, fontSerif: true },
  },
  card: {
    main: { lg: true },
  },
  chip: {
    pill: true,
    fontBold: true,
    fontSerif: true,
  },
  title: {
    fontSerif: true,
  }
};
