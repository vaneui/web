// The llms.txt lists of components that render a link and a focus outline, checked against the
// installed @vaneui/ui by rendering every component it exports. Run with:
//   npx tsx --test lib/docs/__tests__/linkComponents.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement, type ElementType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as Vane from '@vaneui/ui';

import {
  FOCUS_VISIBLE_COMPONENTS, FOCUS_VISIBLE_WITH_HREF, FORM_CONTROLS, HREF_COMPONENTS, linkAndFocusParagraph,
} from '../linkComponents';

// Fields and images take no children
const NO_CHILDREN = new Set(['Input', 'Textarea', 'Img']);

/** Static markup of a component, or undefined when it needs more than props to render on the server */
function render(name: string, props: Record<string, unknown>): string | undefined {
  try {
    return renderToStaticMarkup(createElement(
      (Vane as unknown as Record<string, ElementType>)[name], props, NO_CHILDREN.has(name) ? undefined : 'x',
    )) || undefined;
  } catch {
    return undefined;
  }
}

const components = Object.keys(Vane).filter((name) => /^[A-Z][a-z]/.test(name) && name !== 'ThemeProvider'
  && (typeof (Vane as Record<string, unknown>)[name] === 'object' || typeof (Vane as Record<string, unknown>)[name] === 'function'))
  .filter((name) => render(name, {}) !== undefined);

const isLink = (html = '') => /<a\b[^>]*\shref="#probe"/.test(html);
const hasFocusOutline = (html = '') => /\bfocus-visible:/.test(html);

test('the probe renders the components it checks', () => {
  for (const name of ['Button', 'BreadcrumbItem', 'Card', 'Input', 'Link']) assert.ok(components.includes(name), name);
});

test('the components that render an <a> for href are the ones llms.txt names', () => {
  const links = components.filter((name) => name !== 'Link' && isLink(render(name, { href: '#probe' })));
  // BreadcrumbItem was missing from the list
  assert.deepEqual([...links].sort(), [...HREF_COMPONENTS].sort());
  assert.ok(isLink(render('Link', { href: '#probe' })));
});

test('the components with a focus-visible outline by default are the ones llms.txt names', () => {
  // ModalCloseButton is a Button
  const outlined = components.filter((name) => name !== 'ModalCloseButton' && hasFocusOutline(render(name, {})));
  assert.deepEqual([...outlined].sort(), [...FOCUS_VISIBLE_COMPONENTS, ...FORM_CONTROLS].sort());
});

test('the components that add the outline with href, and Chip with a click handler, are the ones llms.txt names', () => {
  const added = components.filter((name) => !hasFocusOutline(render(name, {})) && hasFocusOutline(render(name, { href: '#probe' })));
  assert.deepEqual([...added].sort(), [...FOCUS_VISIBLE_WITH_HREF].sort());
  assert.ok(hasFocusOutline(render('Chip', { onClick: () => {} })));
  assert.ok(hasFocusOutline(render('Chip', { tag: 'button' })));
  assert.ok(hasFocusOutline(render('Chip', { as: 'button' })));
});

test('the paragraph names the prop that renders another element `as`', () => {
  const paragraph = linkAndFocusParagraph();
  assert.match(paragraph, /Chip also when it has `onClick` or `as="button"`\./);
  assert.doesNotMatch(paragraph, /\btag=/);
});

test('the paragraph names BreadcrumbItem as a link and as an outlined component', () => {
  const paragraph = linkAndFocusParagraph();
  assert.match(paragraph, /MenuItem, BreadcrumbItem, Text, Title, SectionTitle and PageTitle render an `<a>` when given `href`/);
  assert.match(paragraph, /Button, IconButton, NavLink, MenuItem, BreadcrumbItem, AccordionItem, Link and the form controls show/);
  assert.match(paragraph, /Badge, Code, Card, Row, Col and Stack add it when given `href`, and Chip also/);
});
