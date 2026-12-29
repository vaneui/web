import { DocsSection } from "./types";
import { docsSectionsMeta } from "./docsMetadata";

// The dynamic route reads each page's .md file, so there is nothing else to register.
export const docsSections: DocsSection[] = docsSectionsMeta.map(section => ({
  ...section,
  pages: section.pages.map(page => ({ ...page })),
}));
