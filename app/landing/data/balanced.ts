import type { ThemeDefaults } from '@vaneui/ui';
import type { CssVars } from './themeUtils';

export const balancedCssVars: CssVars = {
  '--br-scale': '1.5',
};

export const balancedDefaults: ThemeDefaults = {
  img: {
    xs: true,
  },
  button: {
    main: { sm: true },
  },
  card: {
    main: { shadow: true, md: true },
  },
  chip: {
    sm: true,
    fontBold: true,
  },
}
