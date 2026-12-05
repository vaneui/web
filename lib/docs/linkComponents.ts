/**
 * Which @vaneui/ui components render a link and a keyboard focus outline, for the llms.txt intro
 * (scripts/generate-llms.ts). The lists are checked against the installed package, by rendering
 * every export, in lib/docs/__tests__/linkComponents.test.ts.
 */

/** Render an `<a>` when given `href`; Link always does */
export const HREF_COMPONENTS = [
  'Button', 'IconButton', 'Badge', 'Chip', 'Code', 'Card', 'Row', 'Col', 'Stack', 'NavLink', 'MenuItem',
  'BreadcrumbItem', 'Text', 'Title', 'SectionTitle', 'PageTitle',
] as const;

/** Show a keyboard focus-visible outline by default, next to the form controls */
export const FOCUS_VISIBLE_COMPONENTS = ['Button', 'IconButton', 'NavLink', 'MenuItem', 'BreadcrumbItem', 'AccordionItem', 'Link'] as const;

/** The form controls, which show the outline by default too */
export const FORM_CONTROLS = ['Input', 'Textarea', 'Select', 'Checkbox', 'Radio', 'Switch'] as const;

/** Add the outline when given `href`; Chip also when it has `onClick` or `tag="button"` */
export const FOCUS_VISIBLE_WITH_HREF = ['Badge', 'Chip', 'Code', 'Card', 'Row', 'Col', 'Stack'] as const;

/** `A, B and C` */
export function listNames(names: readonly string[]): string {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** The llms.txt paragraph on links and focus outlines */
export function linkAndFocusParagraph(): string {
  const withHref = FOCUS_VISIBLE_WITH_HREF.filter((name) => name !== 'Chip');
  return [
    `${listNames(HREF_COMPONENTS)} render an \`<a>\` when given \`href\`; Link always does.`,
    `${listNames([...FOCUS_VISIBLE_COMPONENTS, 'the form controls'])} show a keyboard focus-visible outline by default.`,
    `${listNames(withHref)} add it when given \`href\`, and Chip also when it has \`onClick\` or \`tag="button"\`.`,
    '`noFocusVisible` opts out.',
  ].join(' ');
}
