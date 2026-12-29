/** Each H3 under `## Frequently asked questions` is a question, and the text under it is the answer. */

import { splitMarkdown } from '../search/buildIndex';

/** The H2 that holds a page's questions */
export const FAQ_HEADING = 'Frequently asked questions';

export interface FaqEntry {
  question: string;
  answer: string;
}

/** Read with splitMarkdown, so code fences are skipped. A heading below an H3 adds its text to that answer. */
export function faqEntries(md: string): FaqEntry[] {
  const { sections } = splitMarkdown(md);
  const start = sections.findIndex(s => s.level === 2 && s.title === FAQ_HEADING);
  if (start === -1) return [];

  const entries: FaqEntry[] = [];
  for (const section of sections.slice(start + 1)) {
    if (section.level <= 2) break;
    if (section.level === 3) {
      entries.push({ question: section.title, answer: section.text });
    } else if (entries.length > 0) {
      const last = entries[entries.length - 1];
      last.answer = [last.answer, section.title, section.text].filter(Boolean).join(' ');
    }
  }
  // A question without an answer is no use to a reader of the structured data
  return entries.filter(e => e.question && e.answer);
}
