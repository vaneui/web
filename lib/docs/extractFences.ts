// The browser's copy of scripts/lib/extract-fences.mjs: both must read a page alike, or demos pair wrongly.

import { dedent } from './fenceBody.mjs';

/** `demo`: live, with its code. `preview`: live, without it. `hide`: type-checked only. `inline`: a code sample. */
export type FenceKind = 'demo' | 'preview' | 'hide' | 'inline';

export interface ExtractedFence {
  /** Explicit id="..." attribute, or default index for demo/preview/hide; null for inline. */
  id: string | null;
  kind: FenceKind;
  /** The fence's code, with the indentation common to its lines removed. */
  body: string;
  /** 1-based line number of the opening ``` in the source. */
  line: number;
}

/** A `setup` fence: the data and helpers a page's demos share, which the page does not draw */
export interface SetupFence {
  /** The fence's code, with the indentation common to its lines removed. */
  body: string;
  /** 1-based line number of the opening ``` in the source. */
  line: number;
}

export interface ExtractedFences {
  /** The body of the first `setup` fence, which the demos are built with */
  setup: string | undefined;
  fences: ExtractedFence[];
  /** Every `setup` fence in document order. Runtime only: the page pairs each with Markdoc's and draws nothing there. */
  setups: SetupFence[];
}

const FENCE_RE = /^([ \t]*)```([^\n]*)\n([\s\S]*?)\n[ \t]*```/gm;

interface ParsedInfo {
  language: string;
  flag: 'setup' | 'demo' | 'preview' | 'hide' | undefined;
  id: string | undefined;
}

function parseInfoString(info: string): ParsedInfo {
  const trimmed = info.trim();
  if (!trimmed) return { language: '', flag: undefined, id: undefined };

  const tokens = trimmed.split(/\s+/);
  const language = tokens[0];

  let flag: ParsedInfo['flag'];
  for (const token of tokens.slice(1)) {
    if (token === 'setup' || token === 'demo' || token === 'preview' || token === 'hide') {
      flag = token;
      break;
    }
  }

  let id: string | undefined;
  const idMatch = trimmed.match(/\bid="([^"]*)"/);
  if (idMatch) id = idMatch[1];

  return { language, flag, id };
}

export function extractFences(mdSource: string): ExtractedFences {
  const result: ExtractedFences = { setup: undefined, fences: [], setups: [] };
  if (!mdSource) return result;

  FENCE_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  let extractedIdx = 0;
  while ((match = FENCE_RE.exec(mdSource)) !== null) {
    const [, , info, rawBody] = match;
    const { language, flag, id } = parseInfoString(info);

    if (language !== 'tsx' && language !== 'jsx') continue;

    const body = dedent(rawBody);
    const line = (mdSource.slice(0, match.index).match(/\n/g) || []).length + 1;

    if (flag === 'setup') {
      if (result.setup === undefined) result.setup = body;
      result.setups.push({ body, line });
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

    // Listed, so a fence takes its place among those with the same body; build-examples.mjs writes no wrapper for it.
    result.fences.push({
      id: null,
      kind: 'inline',
      body,
      line,
    });
  }

  return result;
}
