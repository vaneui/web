// @ts-check
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { IncludeError, resolveIncludes } from '@vaneui/md/include';

// Every reader of a page's Markdown goes through this file, so all see the same text. `_` files are never pages.

/**
 * @typedef {object} DocIncludeOptions
 * @property {string} [dataDir] Docs content root. Default: `docsDataDir()`.
 * @property {(absolutePath: string, fromPath: string) => void} [onInclude] called for each file, in document order
 */

/**
 * The docs content root: includes must resolve inside it, and a leading `/` resolves from it.
 *
 * @param {string} [cwd]
 * @returns {string}
 */
export function docsDataDir(cwd = process.cwd()) {
  return path.join(cwd, 'app', 'docs', 'data');
}

/**
 * True for a partial's file or directory name.
 *
 * @param {string} name
 * @returns {boolean}
 */
export function isPartialName(name) {
  return name.startsWith('_');
}

const MISSING_FILE_CODES = new Set(['ENOENT', 'ENOTDIR', 'EISDIR', 'ENAMETOOLONG']);

/**
 * Also for a path that is a directory, runs through a file or is too long: any URL can name one.
 * @param {unknown} error
 * @returns {boolean}
 */
export function isMissingFileError(error) {
  return typeof error === 'object' && error !== null && 'code' in error
    && MISSING_FILE_CODES.has(String(error.code));
}

/**
 * Relative to `base` with `/`, so terminals and editors can open it; absolute when it lies outside.
 * @param {string} file
 * @param {string} [base]
 * @returns {string}
 */
export function displayPath(file, base = process.cwd()) {
  const relative = path.relative(base, file);
  if (relative === '' || relative.startsWith('..') || path.isAbsolute(relative)) return file;
  return relative.split(path.sep).join('/');
}

/**
 * A broken include throws with the file and line of its tag, so the build fails instead of showing an error.
 * @param {string} source
 * @param {string} filePath
 * @param {DocIncludeOptions} [options]
 * @returns {string}
 */
export function expandDocIncludes(source, filePath, options = {}) {
  try {
    return resolveIncludes(source.replace(/^\uFEFF/, ''), {
      filePath,
      root: options.dataDir ?? docsDataDir(),
      onInclude: options.onInclude,
    });
  } catch (error) {
    if (!(error instanceof IncludeError)) throw error;
    const message = error.message.replace(/ \(in [^()]*:\d+\)$/, '');
    throw new IncludeError(`${displayPath(error.from)}:${error.line}: ${message}`, {
      code: error.code,
      target: error.target,
      file: error.file,
      from: error.from,
      line: error.line,
      chain: error.chain,
      cause: error,
    });
  }
}

/**
 * Read a docs file with its includes expanded. Null when the file does not exist.
 *
 * @param {string} filePath
 * @param {DocIncludeOptions} [options]
 * @returns {string | null}
 */
export function readDocMarkdown(filePath, options = {}) {
  let source;
  try {
    source = readFileSync(filePath, 'utf8');
  } catch (error) {
    if (isMissingFileError(error)) return null;
    throw error;
  }
  return expandDocIncludes(source, filePath, options);
}

/**
 * Nested ones too, each once, in the order they are first seen. Empty when the file does not exist.
 * @param {string} filePath
 * @param {Pick<DocIncludeOptions, 'dataDir'>} [options]
 * @returns {string[]}
 */
export function docIncludes(filePath, options = {}) {
  /** @type {Set<string>} */
  const files = new Set();
  readDocMarkdown(filePath, { ...options, onInclude: (file) => files.add(file) });
  return [...files];
}

/**
 * 1-based. The library's parser finds them, with every read failing on purpose, so tags in code are skipped.
 * @param {string} source
 * @param {string} filePath
 * @param {Pick<DocIncludeOptions, 'dataDir'>} [options]
 * @returns {number[]}
 */
export function includeTagLines(source, filePath, options = {}) {
  /** @type {number[]} */
  const lines = [];
  resolveIncludes(source.replace(/^\uFEFF/, ''), {
    filePath,
    root: options.dataDir ?? docsDataDir(),
    readFile: () => {
      throw Object.assign(new Error('not read'), { code: 'ENOENT' });
    },
    onError: (error) => {
      lines.push(error.line);
      return '';
    },
  });
  return lines;
}
