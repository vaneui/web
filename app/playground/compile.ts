import type { ComponentType } from 'react';
import { transform } from 'sucrase';
import { scope } from './scope';

// The parameters of new Function must be identifiers, and a namespace has keys like `default`.
const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const RESERVED = new Set(['default', 'import', 'export', 'return', 'function', 'class', 'new', 'delete', 'typeof', 'void', 'in', 'this', 'super', 'yield', 'await', 'enum', 'let', 'const', 'var']);

const scopeKeys = Object.keys(scope).filter((k) => IDENT.test(k) && !RESERVED.has(k));
const scopeValues = scopeKeys.map((k) => scope[k]);

export type CompileResult =
  | { ok: true; Component: ComponentType }
  | { ok: false; error: string };

/** What a snippet threw, in words. It can throw anything, also an error without a message. */
export function errorText(err: unknown): string {
  const message = err instanceof Error ? err.message : typeof err === 'object' ? '' : String(err);
  return message || 'Error without a message';
}

// The snippet's body runs on every render, so hooks work. The scope wraps it, so it can redeclare a scope name.
export function compile(code: string): CompileResult {
  try {
    const { code: js } = transform(code, {
      transforms: ['jsx', 'typescript'],
      jsxRuntime: 'classic',
      production: true,
    });
    const body = new Function(...scopeKeys, `return function () {\n${js}\n};`)(...scopeValues) as () => unknown;
    const Component = (() => body()) as ComponentType;
    return { ok: true, Component };
  } catch (err) {
    return { ok: false, error: errorText(err) };
  }
}
