// The scripts the server writes into a page run before React, so they run here in a window of their own.
import test from 'node:test';
import assert from 'node:assert/strict';
import Module from 'node:module';
import vm from 'node:vm';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { BLOCKS, BLOCK_THEMES } from '../../app/blocks/blocks';

const loader = Module as unknown as {
  _extensions: Record<string, (m: { exports: unknown }) => void>;
  _load: (request: string, ...rest: unknown[]) => unknown;
};
// Stylesheets read as empty modules here, and a font of the build as a class name
loader._extensions['.css'] = (m) => { m.exports = {}; };
const load = loader._load;
loader._load = (request, ...rest) => (request === 'next/font/google'
  ? new Proxy({}, { get: () => () => ({ variable: 'font', className: 'font' }) })
  : load(request, ...rest));

/** The inline scripts of some markup, in order */
const scriptsOf = (html: string) => [...html.matchAll(/<script>(.*?)<\/script>/gs)].map((m) => m[1]);

/** Runs scripts against `globals`, each on its own, so one that throws does not stop the next */
function runIn(globals: object, scripts: string[]) {
  const context = vm.createContext(globals);
  for (const script of scripts) vm.runInContext(script, context);
}

/** `data-theme` after the scripts of the layout ran */
function themeAfter(scripts: string[], { system, storage }: { system: 'light' | 'dark'; storage: () => unknown }): string | undefined {
  const dataset: { theme?: string } = {};
  const globals: Record<string, unknown> = {
    document: { documentElement: { dataset, setAttribute: (name: string, value: string) => { if (name === 'data-theme') dataset.theme = value; } } },
    matchMedia: (query: string) => ({ matches: query.includes(`prefers-color-scheme: ${system}`) }),
  };
  globals.window = globals;
  Object.defineProperty(globals, 'localStorage', { get: storage });
  runIn(globals, scripts);
  return dataset.theme;
}

test('a page opens in the chosen theme, else in the one of the system, also where storage is blocked', async () => {
  const { default: RootLayout } = await import('../../app/layout');
  const scripts = scriptsOf(renderToStaticMarkup(RootLayout({ children: null }) as ReactElement));
  assert.ok(scripts.length > 0, 'the layout sets the theme before the first paint');
  const holding = (theme: string | null) => () => ({ getItem: (key: string) => (key === 'theme' ? theme : null) });
  const blocked = () => { throw new Error('SecurityError'); };
  const full = () => ({ getItem: blocked });
  for (const system of ['light', 'dark'] as const) {
    assert.equal(themeAfter(scripts, { system, storage: holding(null) }), system, `nothing chosen, a ${system} system`);
    assert.equal(themeAfter(scripts, { system, storage: holding('dark') }), 'dark', `dark chosen, a ${system} system`);
    assert.equal(themeAfter(scripts, { system, storage: holding('light') }), 'light', `light chosen, a ${system} system`);
    assert.equal(themeAfter(scripts, { system, storage: blocked }), system, `localStorage throws, a ${system} system`);
    assert.equal(themeAfter(scripts, { system, storage: full }), system, `getItem throws, a ${system} system`);
  }
});

type Listener = (event: object) => void;

/** A document that keeps its capturing listeners, which run before any handler of the block */
function previewWindow() {
  const capturing: [string, Listener][] = [];
  const addEventListener = (type: string, listener: Listener, options?: boolean | { capture?: boolean }) => {
    if (options === true || (typeof options === 'object' && options.capture)) capturing.push([type, listener]);
  };
  class Element {
    constructor(readonly tag: string, readonly href: string | null = null) {}
    closest(selector: string) { return selector.split(/[[.#:]/)[0] === this.tag ? this : null; }
    getAttribute(name: string) { return name === 'href' ? this.href : null; }
  }
  const globals: Record<string, unknown> = {
    Element,
    HTMLElement: class extends Element {},
    addEventListener,
    location: { hash: '' },
    document: { addEventListener, hasFocus: () => true, documentElement: { dataset: {} } },
  };
  globals.window = globals;
  globals.top = globals;
  /** Whether the browser would still leave the preview after this event */
  const leaves = (type: string, target: Element) => {
    const event = { type, target, defaultPrevented: false, preventDefault() { event.defaultPrevented = true; } };
    for (const [on, listener] of capturing) if (on === type) listener(event);
    return !event.defaultPrevented;
  };
  return { globals, leaves, Element };
}

test('neither a link nor a form of a block leaves its preview', async () => {
  const { default: BlockPreviewPage } = await import('../../app/blocks/[slug]/preview/[theme]/page');
  const wrong: string[] = [];
  for (const kind of ['page', 'section', 'card', 'dialog']) {
    const { slug } = BLOCKS.find((block) => block.kind === kind)!;
    for (const theme of BLOCK_THEMES) {
      const page = await BlockPreviewPage({ params: Promise.resolve({ slug, theme }) });
      const { globals, leaves, Element } = previewWindow();
      runIn(globals, scriptsOf(renderToStaticMarkup(page as ReactElement)));
      if (leaves('click', new Element('a', '/pricing'))) wrong.push(`${slug} ${theme}: a link opens`);
      if (!leaves('click', new Element('a', '#faq'))) wrong.push(`${slug} ${theme}: a link into the block does nothing`);
      if (leaves('submit', new Element('form'))) wrong.push(`${slug} ${theme}: a form is sent`);
    }
  }
  assert.deepEqual(wrong, []);
});
