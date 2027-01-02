// What the block tests read from the installed stylesheets, apart from the code they test. Not a test file.

import { readFileSync } from 'fs';
import { createRequire } from 'module';
import { dirname } from 'path';
import postcss from 'postcss';
import { compile } from 'tailwindcss';

const require = createRequire(import.meta.url);

/** The prebuilt stylesheet of the installed @vaneui/ui */
export const PREBUILT = readFileSync(require.resolve('@vaneui/ui/css'), 'utf8');

/** The package a specifier names: `@vaneui/ui/button` and `lucide-react/dynamic` without their path */
export const packageOf = (specifier: string) => specifier.split('/').slice(0, specifier.startsWith('@') ? 2 : 1).join('/');

/** Every class a stylesheet has a rule for, as it is written in `className` */
export function classNames(css: string): Set<string> {
  const names = new Set<string>();
  postcss.parse(css).walkRules(rule => {
    for (const [, name] of rule.selector.matchAll(/\.((?:\\[0-9a-f]{1,6}\s?|\\.|[\w-]|[^\x00-\x7f])+)/gi)) {
      names.add(name.replace(/\\([0-9a-f]{1,6})\s?|\\(.)/gi, (_, hex, char) => (hex ? String.fromCodePoint(parseInt(hex, 16)) : char)));
    }
  });
  return names;
}

/** Those of `candidates` that the Tailwind setup of the installation guide (option 1) writes a rule for */
export async function tailwindUtilities(candidates: string[]): Promise<Set<string>> {
  const compiler = await compile('@import "tailwindcss";\n@import "@vaneui/ui/tokens";\n@import "@vaneui/ui/vars";', {
    loadStylesheet: async id => {
      const path = require.resolve(id === 'tailwindcss' ? 'tailwindcss/index.css' : id);
      return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
    },
  });
  const built = classNames(compiler.build(candidates));
  return new Set(candidates.filter(name => built.has(name)));
}
