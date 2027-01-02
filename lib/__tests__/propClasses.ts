// Which class each prop of the installed VaneUI emits. Not a test file.

import * as ui from '@vaneui/ui';

interface ThemeNode {
  categories: readonly string[];
  getClasses: (props: Record<string, boolean>) => string[];
}

const theme = ui.defaultTheme as unknown as Record<string, unknown>;
const keys = ui.ComponentKeys as unknown as Record<string, readonly string[]>;
const old = ui.DeprecatedKeys as unknown as Record<string, string>;

/** These do more than their class: a size sets the padding, the gap and the corners too */
const MORE_THAN_A_CLASS = new Set(['size', 'skeleton', 'autosize']);
/** Exported without the name of their parent */
const TABLE_PARTS = new Set(['Thead', 'Tbody', 'Tfoot', 'Tr', 'Th', 'Td', 'Caption']);
/** The part of a compound theme that takes the component's own props */
const ROOTS = ['main', 'root', 'content', 'input', 'popup'];

const isNode = (value: unknown): value is ThemeNode => typeof (value as ThemeNode | undefined)?.getClasses === 'function';
const lower = (name: string) => name[0].toLowerCase() + name.slice(1);
const camel = (name: string) => name.replace(/[-:](\w)/g, (_, letter: string) => letter.toUpperCase());

/** `Button` is `button.main`, `ModalBody` is `modal.body`, `Td` is `table.td` */
function nodeOf(component: string): ThemeNode | undefined {
  const part = (parent: string, name: string) => (theme[parent] as Record<string, unknown> | undefined)?.[name];
  const words = component.match(/[A-Z][a-z0-9]*/g) ?? [];
  return [
    TABLE_PARTS.has(component) ? part('table', lower(component)) : undefined,
    theme[lower(component)],
    ...ROOTS.map(root => part(lower(component), root)),
    ...words.slice(1).map((_, i) => part(lower(words.slice(0, i + 1).join('')), lower(words.slice(i + 1).join('')))),
  ].find(isNode);
}

/** Tailwind's own names for the widths of the library's breakpoints */
const WIDTHS: Record<string, string> = { md: 'mobile', lg: 'tablet', xl: 'desktop' };

/** A class with its screen width under the library's name: `max-md:hidden` is `max-mobile:hidden` */
export const atBreakpoints = (name: string) =>
  name.replace(/^(max-)?(md|lg|xl):/, (_, max = '', width: string) => `${max}${WIDTHS[width]}:`);

/** `maxWProse` is 65ch: a width this close in `ch` looks the same */
const PROSE = { from: 64, to: 66 };

/** The prop for a maximum width: `max-w-md` is `maxWMd`, `max-w-[64ch]` is `maxWProse` */
export function maxWidthProp(name: string): string | undefined {
  const [, characters] = /^max-w-\[([\d.]+)ch\]$/.exec(name) ?? [];
  if (characters) return Number(characters) >= PROSE.from && Number(characters) <= PROSE.to ? 'maxWProse' : undefined;
  return keys.maxW.find(prop => camel(name) === prop);
}

/** The prop of a Grid for a column count on smaller screens: `max-tablet:grid-cols-1` is `tabletCols1` */
export const columnsProp = (name: string): string | undefined =>
  [...keys.tabletCols, ...keys.mobileCols].find(prop => atBreakpoints(name) === `max-${prop.replace('Cols', ':grid-cols-')}`);

export interface PropClasses {
  /** A class to the prop that emits it: `w-full` to `wFull`, `max-mobile:hidden` to `mobileHide` */
  classes: Map<string, string>;
  /** A utility to the prop that sets it from the size: `py` to `paddingY`, `mt` to `marginT`, `gap` to `gap` */
  scales: Map<string, string>;
  /** The kinds of prop the component takes: `size`, `appearance`, `minH` */
  categories: Set<string>;
  /** Its size sets the size of its text, not only the room around it */
  sizesText: boolean;
}

const read = new Map<string, PropClasses | undefined>();

/** What the props of a component cover; undefined when `@vaneui/ui` has no component of that name */
export function propClasses(component: string): PropClasses | undefined {
  if (read.has(component)) return read.get(component);
  const node = nodeOf(component);
  const found: PropClasses | undefined = node && { classes: new Map(), scales: new Map(), categories: new Set(node.categories), sizesText: false };
  if (node && found) {
    const tokens = (prop: string, on: boolean) => node.getClasses({ [prop]: on }).flatMap(entry => entry.split(/\s+/)).filter(Boolean);
    found.sizesText = tokens('md', true).includes('text-(length:--fs)');
    const kinds = node.categories.filter(category => !MORE_THAN_A_CLASS.has(category));
    for (const prop of kinds.flatMap(category => keys[category] ?? []).filter(prop => !old[prop])) {
      const off = new Set(tokens(prop, false));
      const own = tokens(prop, true).filter(name => !off.has(name));
      // `padding` emits `px` and `py`, and `paddingY` the last one alone
      const scaled = own.flatMap(name => /^(p|px|py|m|mx|my|mt|mb|gap)-\(--[\w-]+\)$/.exec(name)?.[1] ?? []);
      const utility = scaled.length > 1 ? scaled[0][0] : scaled[0];
      if (utility && !found.scales.has(utility)) found.scales.set(utility, prop);
      // `srOnly` emits `vane-sr-only`, the library's own copy of the class of that name
      const plain = own.map(name => name.replace(/^vane-/, '')).filter(name => !/[([*]/.test(name));
      const name = plain.find(token => camel(token) === prop) ?? (own.length === 1 ? plain[0] : undefined);
      if (name && !found.classes.has(name)) found.classes.set(name, prop);
    }
  }
  read.set(component, found);
  return found;
}
