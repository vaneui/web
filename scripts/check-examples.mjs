#!/usr/bin/env node
// Runs build-examples and tsc, and points tsc's errors at the Markdown a wrapper came from.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(__filename, '..', '..');

const VANE_SOURCE_RE = /^\/\/\s*@vane-source:\s*(.+?):(\d+)\s*$/;
// [1]=path to the wrapper, [2]=line, [3]=column, [4]=the rest
const DIAG_RE = /([\w./\\-]*\.generated[\\/]examples[\\/][\w.-]+\.tsx)(?::|\()(\d+)[,:](\d+)\)?(.*)$/;

/** @type {Map<string, { md: string, line: number } | null>} */
const headerCache = new Map();

function readVaneHeader(absPath) {
  if (headerCache.has(absPath)) return headerCache.get(absPath);
  let header = null;
  try {
    const fd = fs.openSync(absPath, 'r');
    const buf = Buffer.alloc(512);
    const n = fs.readSync(fd, buf, 0, buf.length, 0);
    fs.closeSync(fd);
    const firstLine = buf.slice(0, n).toString('utf8').split(/\r?\n/, 1)[0];
    const m = firstLine.match(VANE_SOURCE_RE);
    if (m) header = { md: m[1], line: parseInt(m[2], 10) };
  } catch {
    /* ignore — leave header null and pass diagnostic through unchanged. */
  }
  headerCache.set(absPath, header);
  return header;
}

function rewriteLine(line) {
  return line.replace(DIAG_RE, (full, p, _l, col, tail) => {
    const abs = path.isAbsolute(p) ? p : path.resolve(REPO_ROOT, p);
    const hdr = readVaneHeader(abs);
    if (!hdr) return full;
    // The fence's first line: an exact line inside it would be a guess.
    return `${hdr.md}:${hdr.line}:${col}${tail}`;
  });
}

function rewriteStream(text) {
  return text.split(/\r?\n/).map(rewriteLine).join('\n');
}

function run(cmd, args, { useShell = false } = {}) {
  const res = spawnSync(cmd, args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    shell: useShell,
  });
  if (res.error) throw res.error;
  return res;
}

// No shell: on Windows it breaks a path with spaces.
const build = run(process.execPath, ['scripts/build-examples.mjs']);
process.stdout.write(build.stdout || '');
process.stderr.write(build.stderr || '');
if (build.status !== 0) process.exit(build.status ?? 1);

// `npx` is a .cmd on Windows, which needs a shell.
const tsc = run('npx', ['tsc', '--noEmit', '-p', 'tsconfig.examples.json'], {
  useShell: process.platform === 'win32',
});
process.stdout.write(rewriteStream(tsc.stdout || ''));
process.stderr.write(rewriteStream(tsc.stderr || ''));
process.exit(tsc.status ?? 1);
