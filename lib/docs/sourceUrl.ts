/** Where the @vaneui/ui sources live on GitHub */
const VANEUI_REPO = 'https://github.com/vaneui/vaneui/blob/main';

// Under src/components/ui/typography/<key>/. Keep it in step with the vaneui repository.
const TYPOGRAPHY_KEYS = new Set([
  'blockquote', 'link', 'list', 'listItem',
  'pageTitle', 'sectionTitle', 'text', 'title',
]);

/** Not from the frontmatter's `sourceUrl`, whose paths do not match the repository. */
export function componentSourceUrl(componentKey: string | undefined): string | undefined {
  if (!componentKey) return undefined;
  const pascal = componentKey.charAt(0).toUpperCase() + componentKey.slice(1);
  const dir = componentKey.replace(/^grid\d$/, 'grid');
  const subdir = TYPOGRAPHY_KEYS.has(componentKey) ? `typography/${dir}` : dir;
  return `${VANEUI_REPO}/src/components/ui/${subdir}/${pascal}.tsx`;
}
