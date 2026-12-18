/**
 * The blocks gallery keeps its category filter in the URL (`?category=charts`), so Back from a
 * block, a reload and a shared link show the same blocks. The filter is read from and written to
 * the query string here; the gallery itself only renders.
 */

/** The query parameter that holds the category */
export const CATEGORY_PARAM = 'category';

/** A category as it is written in the URL: `E-commerce` is `e-commerce`, `AI` is `ai` */
export function categorySlug(category: string): string {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** The category a query string names, among `categories`; null for none or one not on this page */
export function categoryFromSearch<C extends string>(search: string, categories: readonly C[]): C | null {
  const slug = new URLSearchParams(search).get(CATEGORY_PARAM);
  if (!slug) return null;
  return categories.find(c => categorySlug(c) === slug.toLowerCase()) ?? null;
}

/** The query string with `category` in it, or without the parameter for null; other parameters stay */
export function searchWithCategory(search: string, category: string | null): string {
  const params = new URLSearchParams(search);
  if (category) params.set(CATEGORY_PARAM, categorySlug(category));
  else params.delete(CATEGORY_PARAM);
  const query = params.toString();
  return query ? `?${query}` : '';
}
