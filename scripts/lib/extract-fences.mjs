// The tsx and jsx fences of a page, by their flag. The first `setup` fence is hoisted; an `inline` one has no wrapper.

import { dedent } from '../../lib/docs/fenceBody.mjs';

const FENCE_RE = /^([ \t]*)```([^\n]*)\n([\s\S]*?)\n[ \t]*```/gm;

/** "tsx demo id=\"basic\"" -> { language: 'tsx', flag: 'demo', id: 'basic' } */
function parseInfoString(info) {
  const trimmed = info.trim();
  if (!trimmed) return { language: '', flag: undefined, id: undefined };

  const tokens = trimmed.split(/\s+/);
  const language = tokens[0];

  let flag;
  for (const token of tokens.slice(1)) {
    if (token === 'setup' || token === 'demo' || token === 'preview' || token === 'hide') {
      flag = token;
      break;
    }
  }

  let id;
  const idMatch = trimmed.match(/\bid="([^"]*)"/);
  if (idMatch) id = idMatch[1];

  return { language, flag, id };
}

/**
 * @param {string} mdSource
 * @returns {{ setup: string | undefined, setupLine: number | undefined, fences: Array<{ id: string | null, kind: 'demo'|'preview'|'hide'|'inline', body: string, line: number }> }}
 */
export function extractFences(mdSource) {
  const result = { setup: undefined, setupLine: undefined, fences: [] };
  if (!mdSource) return result;

  FENCE_RE.lastIndex = 0;
  let match;
  // The default id of a fence, which is also in the name of its wrapper file.
  let extractedIdx = 0;
  while ((match = FENCE_RE.exec(mdSource)) !== null) {
    const [, , info, rawBody] = match;
    const { language, flag, id } = parseInfoString(info);

    if (language !== 'tsx' && language !== 'jsx') continue;

    const line = (mdSource.slice(0, match.index).match(/\n/g) || []).length + 1;
    const body = dedent(rawBody);

    if (flag === 'setup') {
      if (result.setup === undefined) {
        result.setup = body;
        result.setupLine = line;
      }
      continue;
    }

    if (flag === 'demo' || flag === 'preview' || flag === 'hide') {
      result.fences.push({
        id: id ?? String(extractedIdx),
        kind: flag,
        body,
        line,
      });
      extractedIdx += 1;
      continue;
    }

    // Kept, so a fence takes its place among those with the same body; it gets no wrapper.
    result.fences.push({
      id: null,
      kind: 'inline',
      body,
      line,
    });
  }

  return result;
}

/** Indentation, blockquote markers and list markers, as `@vaneui/md/include` reads them. */
const CONTAINER_PREFIX = /^(?:[ \t]*(?:>|[-*+][ \t]|\d{1,9}[.)][ \t]))*[ \t]*/;

/**
 * `line` without its first `depth` blockquote markers; null when it has fewer.
 *
 * @param {string} line
 * @param {number} depth
 */
function stripQuoteMarkers(line, depth) {
  let index = 0;
  for (let n = 0; n < depth; n += 1) {
    while (line[index] === ' ' || line[index] === '\t') index += 1;
    if (line[index] !== '>') return null;
    index += 1;
  }
  return line.slice(index);
}

/**
 * extractFences skips these, so they would get no wrapper, type check or live preview without a word.
 * @param {string} mdSource
 * @returns {Array<{ line: number, language: string, flag: 'setup'|'demo'|'preview'|'hide' }>}
 */
export function quotedFences(mdSource) {
  /** @type {Array<{ line: number, language: string, flag: 'setup'|'demo'|'preview'|'hide' }>} */
  const found = [];
  /** @type {{ char: string, length: number, quotes: number } | null} */
  let open = null;
  const lines = mdSource.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (open) {
      const inner = stripQuoteMarkers(line, open.quotes);
      if (inner !== null) {
        const closing = inner.trim();
        if (closing.length >= open.length && [...closing].every((c) => c === open?.char)) open = null;
        continue;
      }
      // The blockquote the fence opened in has ended, and the fence with it
      open = null;
    }
    const prefix = CONTAINER_PREFIX.exec(line)?.[0] ?? '';
    const opener = /^(`{3,}|~{3,})(.*)$/.exec(line.slice(prefix.length));
    if (!opener || (opener[1][0] === '`' && opener[2].includes('`'))) continue;
    const quotes = (prefix.match(/>/g) || []).length;
    open = { char: opener[1][0], length: opener[1].length, quotes };
    if (quotes === 0) continue;
    const { language, flag } = parseInfoString(opener[2]);
    if ((language === 'tsx' || language === 'jsx') && flag) found.push({ line: i + 1, language, flag });
  }
  return found;
}
