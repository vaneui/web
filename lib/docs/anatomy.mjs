// @ts-check
// The `anatomy` fence of a docs page: a labelled picture of a component's named parts, in place of a
// code block. Its body is one key of ANATOMY:
//
//     ```anatomy
//     card
//     ```
//
// The page draws the picture (app/docs/Anatomy.tsx); the page's Markdown (the .md route,
// llms-full.txt) prints the same parts as a list (expandAnatomyFences). Plain ESM, so the examples
// build (scripts/build-examples.mjs) can refuse a key that is no anatomy before the page build.

/**
 * @typedef {{ name: string, what: string }} AnatomyPart
 * @typedef {{ component: string, parts: readonly AnatomyPart[] }} Anatomy
 */

/** The component and its parts, by key, in the order a reader meets them */
export const ANATOMY = /** @type {const} */ ({
  card: {
    component: 'Card',
    parts: [
      { name: 'CardHeader', what: 'the row at the top, for the title and its actions' },
      { name: 'CardBody', what: 'the content, in a column' },
      { name: 'CardFooter', what: 'the row at the bottom, for the buttons, at its end' },
    ],
  },
  modal: {
    component: 'Modal',
    parts: [
      { name: 'ModalHeader', what: 'the row at the top, for the title and the close button' },
      { name: 'ModalCloseButton', what: 'the button in the header that closes the dialog' },
      { name: 'ModalBody', what: 'the content, in a column' },
      { name: 'ModalFooter', what: 'the row at the bottom, for the buttons that finish or cancel the task' },
    ],
  },
  field: {
    component: 'Field',
    parts: [
      { name: 'label', what: 'the text that names the control' },
      { name: 'control', what: 'the input, textarea, select, checkbox, switch or radio group' },
      { name: 'description', what: 'the help text under the control' },
      { name: 'error', what: 'the error message, which also marks the control invalid' },
    ],
  },
  menu: {
    component: 'Menu',
    parts: [
      { name: 'trigger', what: 'the button that opens the dropdown' },
      { name: 'MenuLabel', what: 'a heading over a group of items' },
      { name: 'MenuItem', what: 'an action, or a link' },
      { name: 'Divider', what: 'a line between two groups' },
    ],
  },
  table: {
    component: 'Table',
    parts: [
      { name: 'Caption', what: 'the title of the table' },
      { name: 'Thead', what: 'the head, with the row of column headers' },
      { name: 'Tbody', what: 'the body, with the rows of data' },
      { name: 'Tfoot', what: 'the foot, for totals' },
      { name: 'Tr', what: 'a row' },
      { name: 'Th', what: 'a header cell' },
      { name: 'Td', what: 'a data cell' },
    ],
  },
  accordion: {
    component: 'Accordion',
    parts: [
      { name: 'AccordionItem', what: 'one item, a native details element' },
      { name: 'summary row', what: 'the title row that opens and closes the item' },
      { name: 'content', what: 'what the item shows while it is open' },
      { name: 'chevron', what: 'the arrow at the end of the summary row' },
    ],
  },
});

/** @typedef {keyof typeof ANATOMY} AnatomyKey */

/** @type {AnatomyKey[]} */
export const ANATOMY_KEYS = /** @type {AnatomyKey[]} */ (Object.keys(ANATOMY));

/**
 * Whether `key` names an anatomy
 *
 * @param {string} key
 * @returns {key is AnatomyKey}
 */
export function isAnatomy(key) {
  return Object.hasOwn(ANATOMY, key);
}

/**
 * The anatomy a fence names; throws, naming the key, for one that is no anatomy, so a misspelled key
 * fails the build instead of drawing an empty box
 *
 * @param {string} key
 * @returns {Anatomy}
 */
export function anatomyOf(key) {
  if (!isAnatomy(key)) {
    throw new Error(`An \`anatomy\` fence names "${key}", which is no anatomy. The anatomies are ${ANATOMY_KEYS.join(', ')}.`);
  }
  return ANATOMY[key];
}

/**
 * The `anatomy` fences of a docs page's Markdown, in order: the key each one gives and the 1-based
 * line of its opening fence. Indented fences (in a list item) count; ``` and ~~~ both open one.
 *
 * @param {string} markdown
 * @returns {Array<{ key: string, line: number, start: number, end: number, indent: string }>}
 */
export function findAnatomyFences(markdown) {
  const out = [];
  const re = /^([ \t]*)(`{3,}|~{3,})anatomy[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*\2[ \t]*$/gm;
  let m;
  while ((m = re.exec(markdown)) !== null) {
    out.push({
      key: m[3].trim(),
      line: markdown.slice(0, m.index).split('\n').length,
      start: m.index,
      end: m.index + m[0].length,
      indent: m[1],
    });
  }
  return out;
}

/**
 * The parts of an anatomy as Markdown: a sentence and one list item per part
 *
 * @param {string} key
 * @returns {string}
 */
export function anatomyMarkdown(key) {
  const { component, parts } = anatomyOf(key);
  return [`The parts of a ${component}:`, '', ...parts.map(({ name, what }) => `- \`${name}\`: ${what}.`)].join('\n');
}

/**
 * Markdown with each `anatomy` fence replaced by the list of its parts, indented as the fence was.
 * Throws for a fence that names no anatomy.
 *
 * @param {string} markdown
 * @returns {string}
 */
export function expandAnatomyFences(markdown) {
  let out = '';
  let at = 0;
  for (const fence of findAnatomyFences(markdown)) {
    const text = anatomyMarkdown(fence.key).split('\n').map((line) => (line ? fence.indent + line : line)).join('\n');
    out += markdown.slice(at, fence.start) + text;
    at = fence.end;
  }
  return out + markdown.slice(at);
}
