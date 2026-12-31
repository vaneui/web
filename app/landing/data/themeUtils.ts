import { ThemeDefaults } from '@vaneui/ui';

export function serializeDefaults(defaults: ThemeDefaults): string {
  const lines: string[] = ['const themeDefaults: ThemeDefaults = {'];

  const entries = Object.entries(defaults);
  entries.forEach(([component, props], componentIndex) => {
    lines.push(`  ${component}: {`);
    const propEntries = Object.entries(props as Record<string, unknown>);
    propEntries.forEach(([prop, value], propIndex) => {
      const comma = propIndex < propEntries.length - 1 ? ',' : '';
      if (typeof value === 'object' && value !== null) {
        // Expand nested objects (e.g. main: { sm: true, filled: true })
        const innerEntries = Object.entries(value as Record<string, unknown>);
        lines.push(`    ${prop}: {`);
        innerEntries.forEach(([innerProp, innerValue], innerIndex) => {
          const innerComma = innerIndex < innerEntries.length - 1 ? ',' : '';
          lines.push(`      ${innerProp}: ${JSON.stringify(innerValue)}${innerComma}`);
        });
        lines.push(`    }${comma}`);
      } else {
        lines.push(`    ${prop}: ${JSON.stringify(value)}${comma}`);
      }
    });
    const componentComma = componentIndex < entries.length - 1 ? ',' : '';
    lines.push(`  }${componentComma}`);
  });

  lines.push('};');
  return lines.join('\n');
}

/** CSS variables, by name */
export type CssVars = Record<`--${string}`, string>;

/** The CSS a reader copies: the variables on an element around the components */
export function serializeCssVars(cssVars: CssVars): string {
  return ['.theme-wrapper {', ...Object.entries(cssVars).map(([name, value]) => `  ${name}: ${value};`), '}'].join('\n');
}
