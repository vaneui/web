import { resolveThemeNode } from '../../app/docs/propTableRows';

// One place, so the page route, the Markdown and the search index list the same tables under the same names.

/** One props table on a docs page */
export interface PropsTable {
  /** The component as exported, shown in the table's heading: `MenuItem`, or a run of them: `Grid2 to Grid6` */
  name: string;
  /** Theme node the rows come from: a component key (`button`) or one part (`menu.item`) */
  node: string;
}

/** What a page's metadata says about its props tables (a subset of DocPageMeta) */
export interface PropsTablesPage {
  slug: string;
  name: string;
  componentKey?: string;
  secondaryComponentKey?: string;
  secondaryComponentName?: string;
}

/** The frontmatter keys that decide a page's props tables */
export interface PropsTablesFrontmatter {
  componentKey?: string;
  propsTables?: string;
}

/** A component (`MenuItem`) or a run named in words (`Grid2 to Grid6`): words that start with a letter, one space apart */
const NAME = /^[A-Za-z]\w*(?: [A-Za-z]\w*)*$/;
const NODE = /^[A-Za-z]\w*(\.[A-Za-z]\w*)*$/;

/** `Menu=menu.popup, MenuItem=menu.item`, in page order. A name may be several words: `Grid2 to Grid6=grid3`. */
export function parsePropsTables(value: string): PropsTable[] {
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [name, node, ...rest] = entry.split('=').map((part) => part.trim());
      if (rest.length > 0 || !NAME.test(name) || !NODE.test(node ?? '')) {
        throw new Error(`propsTables entry "${entry}" is not "Name=theme.node"`);
      }
      return { name, node };
    });
}

/** The page's own `propsTables`, else one for its `componentKey`. Throws, naming the page, on a bad entry. */
export function pagePropsTables(page: PropsTablesPage, frontmatter: PropsTablesFrontmatter = {}): PropsTable[] {
  try {
    const tables = frontmatter.propsTables !== undefined
      ? parsePropsTables(frontmatter.propsTables)
      : defaultTables(page, frontmatter);
    const names = new Set<string>();
    for (const table of tables) {
      resolveThemeNode(table.node);
      // Each table's heading is an anchor on the page
      if (names.has(table.name)) throw new Error(`two props tables are named "${table.name}"`);
      names.add(table.name);
    }
    return tables;
  } catch (error) {
    throw new Error(`Docs page "${page.slug}": ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
}

function defaultTables(page: PropsTablesPage, frontmatter: PropsTablesFrontmatter): PropsTable[] {
  const key = page.componentKey ?? frontmatter.componentKey;
  const tables: PropsTable[] = [];
  if (key) tables.push({ name: page.name, node: key });
  if (page.secondaryComponentKey) {
    tables.push({ name: page.secondaryComponentName ?? page.secondaryComponentKey, node: page.secondaryComponentKey });
  }
  return tables;
}

/** A table's heading on the site, and the text its anchor id is made from: "MenuItem Props" */
export function propsTableTitle(table: PropsTable): string {
  return `${table.name} Props`;
}
