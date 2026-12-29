// @ts-check

// Plain ESM with JSDoc types, so the client bundle, `tsx` and plain `node` scripts all import it.

/** Tab stop for leading tabs, as `@vaneui/md/include` and CommonMark use. */
const TAB_STOP = 4;

/**
 * With tab stops of 4, counted from the start of `line`.
 * @param {string} line
 * @returns {string}
 */
export function expandLeadingTabs(line) {
  let column = 0;
  let index = 0;
  for (; index < line.length; index++) {
    if (line[index] === ' ') column++;
    else if (line[index] === '\t') column += TAB_STOP - (column % TAB_STOP);
    else break;
  }
  return line.slice(0, index).includes('\t') ? ' '.repeat(column) + line.slice(index) : line;
}

/**
 * The column of the first character that is not blank, with tab stops of 4.
 * @param {string} line
 * @returns {number}
 */
function indentWidth(line) {
  let column = 0;
  for (const char of line) {
    if (char === ' ') column++;
    else if (char === '\t') column += TAB_STOP - (column % TAB_STOP);
    else break;
  }
  return column;
}

/**
 * As markdown-it strips a container: a tab across the column leaves the rest of its width as spaces.
 * @param {string} line
 * @param {number} columns
 * @returns {string}
 */
function stripColumns(line, columns) {
  let column = 0;
  let index = 0;
  for (; index < line.length && column < columns; index++) {
    if (line[index] === ' ') column++;
    else if (line[index] === '\t') column += TAB_STOP - (column % TAB_STOP);
    else break;
  }
  return ' '.repeat(Math.max(0, column - columns)) + line.slice(index);
}

/**
 * Markdoc strips a container's indentation and keeps the tabs after it, so a body is read the same way here.
 * @param {string} text
 * @returns {string}
 */
export function dedent(text) {
  const lines = text.split('\n').map((line) => (/^[ \t]*$/.test(line) ? '' : line));
  const indents = lines.filter((line) => line !== '').map(indentWidth);
  const cut = indents.length > 0 ? Math.min(...indents) : 0;
  return lines.map((line) => expandLeadingTabs(stripColumns(line, cut))).join('\n');
}

/**
 * For Markdoc's `content` and the extractor's `body` alike. CRLF is folded, or a Windows checkout pairs nothing.
 * @param {string} body
 * @returns {string}
 */
export function fenceKey(body) {
  return dedent(body.replace(/\r\n?/g, '\n')).replace(/\s+$/, '');
}
