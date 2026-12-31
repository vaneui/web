import {
  ComponentKeys,
  defaultTheme,
  DeprecatedKeys,
  type ComponentCategoryKey,
} from '@vaneui/ui';
import { PropDescriptions, getCategoryName } from '@vaneui/ui/props';
import { COMMON_DOC_CATEGORIES } from './commonCategories';

/** What a props table reads from a theme node: the element's defaults and the prop categories it takes */
export interface ThemeNode {
  defaults: Record<string, boolean>;
  categories: readonly string[];
}

function isThemeNode(value: unknown): value is ThemeNode {
  if (!value || typeof value !== 'object') return false;
  const { defaults, categories } = value as { defaults?: unknown; categories?: unknown };
  return Boolean(defaults) && typeof defaults === 'object' && Array.isArray(categories);
}

/** In the order tried. Menu spreads its props on the popup, and its items are a part of their own. */
const ROOT_PARTS = ['main', 'content', 'root', 'popup', 'input'] as const;

/** `badge`, `button` (its root part) or `menu.item`. Throws on an unknown path, so a typo fails the build. */
export function resolveThemeNode(path: string): ThemeNode {
  let value: unknown = defaultTheme;
  for (const segment of path.split('.')) {
    value = value && typeof value === 'object' && Object.hasOwn(value, segment)
      ? (value as Record<string, unknown>)[segment]
      : undefined;
  }
  if (isThemeNode(value)) return value;
  if (value && typeof value === 'object') {
    const parts = value as Record<string, unknown>;
    for (const part of ROOT_PARTS) {
      if (Object.hasOwn(parts, part) && isThemeNode(parts[part])) return parts[part] as ThemeNode;
    }
  }
  throw new Error(`"${path}" is not a theme node of @vaneui/ui (a component key such as "button", or one part such as "menu.item")`);
}

/** The library's descriptions name the usual default, which is wrong for a node that sets another one. */
const DEFAULT_NOTE = /\s*\((?:the )?default\)/gi;

/** A prop description without the library's fixed "(default)" note */
function propDescription(text: string): string {
  return text.replace(DEFAULT_NOTE, '');
}

/** A prop the library keeps for old code only, such as one that does nothing */
function isDeprecated(prop: string, description: string): boolean {
  return Object.hasOwn(DeprecatedKeys, prop) || description.startsWith('Deprecated');
}

export interface PropRow {
  prop: string;
  categoryKey: string;
  category: string;
  isDefault: boolean;
  description: string;
  isCommon: boolean;
}

/** Defaults and categories come from the theme node of the element that takes the props. Deprecated props have no row. */
export function getPropTableRows(node: string): PropRow[] {
  const { defaults, categories } = resolveThemeNode(node);
  return categories.flatMap((catKey) => {
    const categoryName = getCategoryName(catKey as ComponentCategoryKey) ?? catKey;
    const categoryDescriptions = PropDescriptions[catKey as ComponentCategoryKey]?.props ?? {};
    const describe = (prop: string) => categoryDescriptions[prop]?.description ?? '';
    const propKeys = ((ComponentKeys as Record<string, readonly string[]>)[catKey] ?? [])
      .filter((prop) => !isDeprecated(prop, describe(prop)));
    return propKeys.map((prop) => ({
      prop,
      categoryKey: catKey,
      category: categoryName,
      isDefault: defaults[prop] === true,
      description: propDescription(describe(prop)),
      isCommon: COMMON_DOC_CATEGORIES.has(catKey as ComponentCategoryKey),
    }));
  });
}
