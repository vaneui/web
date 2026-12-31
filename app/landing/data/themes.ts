import type { ThemeDefaults } from '@vaneui/ui';
import { strictDefaults, strictCssVars } from './strict';
import { balancedDefaults, balancedCssVars } from './balanced';
import { playfulDefaults, playfulCssVars } from './playful';
import type { CssVars } from './themeUtils';

export interface ExampleTheme {
  label: string;
  description: string;
  defaults: ThemeDefaults;
  cssVars: CssVars;
}

export type ThemeKey = 'playful' | 'balanced' | 'strict';

// Example themes for the landing demo; any ThemeProvider values work the same way
export const themes: Record<ThemeKey, ExampleTheme> = {
  playful: {
    label: 'Playful',
    description: 'Pill shapes and larger sizes.',
    defaults: playfulDefaults,
    cssVars: playfulCssVars,
  },
  balanced: {
    label: 'Balanced',
    description: 'Rounded corners and soft shadows.',
    defaults: balancedDefaults,
    cssVars: balancedCssVars,
  },
  strict: {
    label: 'Strict',
    description: 'Sharp edges and a minimal look.',
    defaults: strictDefaults,
    cssVars: strictCssVars,
  },
};
