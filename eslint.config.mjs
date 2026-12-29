import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';
import vaneui from '@vaneui/eslint-plugin';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  // `npm run lint` fails on any warning.
  vaneui.configs.recommended,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'app/docs/.generated/**',
    'app/blocks/.generated/**',
  ]),
]);

export default eslintConfig;
