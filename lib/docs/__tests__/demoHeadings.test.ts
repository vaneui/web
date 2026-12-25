// The heading components of the live demos (app/docs/demoHeadings.tsx): a <div>, so a demo adds
// no heading to the page outline, unless the demo names the element itself. `as` is the prop's
// name in @vaneui/ui and `tag` its old one; a demo can use either. Run with:
//   npx tsx --test lib/docs/__tests__/demoHeadings.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement, type ElementType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as VaneUI from '@vaneui/ui';

import * as demo from '../../../app/docs/demoHeadings';

const HEADINGS = ['PageTitle', 'SectionTitle', 'Title'] as const;

const render = (component: ElementType, props: Record<string, unknown>) => renderToStaticMarkup(createElement(component, props, 'Heading'));
const elementOf = (html: string) => /^<([a-z0-9]+)/.exec(html)?.[1];

/** A router's link: it gets what the heading passes on */
function RouterLink({ children, ...props }: { children?: ReactNode; [prop: string]: unknown }) {
  return createElement('a', { ...props, 'data-router': '' }, children);
}

for (const name of HEADINGS) {
  const Heading: ElementType = demo[name];
  const Library = VaneUI[name] as ElementType;

  test(`${name} in a demo is a <div>, and a link with href`, () => {
    assert.equal(elementOf(render(Heading, {})), 'div');
    assert.equal(elementOf(render(Heading, { href: '/x' })), 'a');
    // A demo that sets neither name to a value names no element
    assert.equal(elementOf(render(Heading, { as: undefined })), 'div');
    assert.equal(elementOf(render(Heading, { tag: undefined })), 'div');
    assert.equal(elementOf(render(Heading, { as: undefined, href: '/x' })), 'a');
  });

  test(`${name} in a demo renders the element of \`as\`, of \`tag\`, and of \`as\` when both are set`, () => {
    assert.equal(elementOf(render(Heading, { as: 'h4' })), 'h4');
    assert.equal(elementOf(render(Heading, { tag: 'h4' })), 'h4');
    assert.equal(elementOf(render(Heading, { as: 'h4', tag: 'h5' })), 'h4');
    assert.equal(elementOf(render(Heading, { as: undefined, tag: 'h5' })), 'h5');
    for (const prop of ['as', 'tag']) {
      const html = render(Heading, { [prop]: RouterLink, href: '/x' });
      assert.match(html, /^<a [^>]*href="\/x"[^>]*data-router/, prop);
    }
  });

  test(`${name} in a demo writes no \`as\` or \`tag\` attribute and looks like the library's`, () => {
    for (const props of [{}, { as: 'h4' }, { tag: 'h4' }, { as: 'h4', tag: 'h5' }, { as: RouterLink, href: '/x' }, { lg: true, className: 'x' }]) {
      const html = render(Heading, props);
      assert.doesNotMatch(html, /\s(as|tag)=/, html);
      const classes = (markup: string) => /class="([^"]*)"/.exec(markup)?.[1];
      assert.equal(classes(html), classes(render(Library, props)));
    }
  });
}
