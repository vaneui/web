/** Where the @vaneui/ui sources live on GitHub */
const VANEUI_REPO = 'https://github.com/vaneui/vaneui/blob/main';

// Components under src/components/ui/typography/<key>/ instead of src/components/ui/<key>/.
// Keep this list in sync with vaneui's repo structure when new typography components ship.
const TYPOGRAPHY_KEYS = new Set([
  'blockquote', 'link', 'list', 'listItem',
  'pageTitle', 'sectionTitle', 'text', 'title',
]);

/**
 * The GitHub source URL of a component, from its componentKey. The page frontmatter's `sourceUrl`
 * is not used: the migration script filled it with flat paths that do not match the repo, and
 * authors should not have to edit it when files move. Grid2 to Grid6 share one directory, `grid`.
 */
export function componentSourceUrl(componentKey: string | undefined): string | undefined {
  if (!componentKey) return undefined;
  const pascal = componentKey.charAt(0).toUpperCase() + componentKey.slice(1);
  const dir = componentKey.replace(/^grid\d$/, 'grid');
  const subdir = TYPOGRAPHY_KEYS.has(componentKey) ? `typography/${dir}` : dir;
  return `${VANEUI_REPO}/src/components/ui/${subdir}/${pascal}.tsx`;
}
