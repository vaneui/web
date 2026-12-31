// The color tools answer for VaneUI's own look, so their steps and pages are held to the installed package.
import test from 'node:test';
import assert from 'node:assert/strict';
import Module, { createRequire } from 'node:module';
import fs from 'node:fs';
import { createElement, type FunctionComponent } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppRouterContext, type AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { PathnameContext, SearchParamsContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime';

import { oklchToRgb, parseColor, toHex, type Oklch } from '../color';
import { ROLES, generateTheme, type Role, type Scheme } from '../theme';

// The color fields import stylesheets, which Node cannot load: they read as empty modules here
(Module as unknown as { _extensions: Record<string, (m: { exports: unknown }) => void> })
  ._extensions['.css'] = (m) => { m.exports = {}; };

const SCHEMES: Scheme[] = ['light', 'dark'];

type Token = { $value: string | { components: number[]; hex: string } };
const tokens = JSON.parse(fs.readFileSync(createRequire(__filename).resolve('@vaneui/ui/tokens.json'), 'utf8'));

/** A color of the installed package, `text-accent` or `bg-primary`, with its aliases followed */
function installed(scheme: Scheme, name: string): { color: Oklch; hex: string; step: string | undefined } {
  let token: Token = tokens[scheme].color[name];
  let step: string | undefined;
  while (typeof token.$value === 'string') {
    const keys = token.$value.slice(1, -1).split('.');
    step = keys[0] === 'palette' ? keys.slice(1).join('-') : step;
    token = keys.reduce((node, key) => node[key], tokens);
  }
  const [l, c, h] = token.$value.components;
  return { color: { l, c, h }, hex: token.$value.hex, step };
}

/** The roles of one part at rest, hovered and pressed */
const STATES: [Role, Role, Role][] = [
  ['bg-accent', 'bg-hover-accent', 'bg-active-accent'],
  ['bg-filled-accent', 'bg-filled-hover-accent', 'bg-filled-active-accent'],
];

test('each accent role is as light as the installed one, in light and in dark, whatever the brand', () => {
  const wrong: string[] = [];
  for (const brand of ['#2563eb', '#16a34a', '#e11d48', '#475569']) {
    const { roles } = generateTheme(parseColor(brand)!.oklch);
    for (const scheme of SCHEMES) {
      for (const role of ROLES.filter(r => r !== 'text-filled-accent')) {
        const ours = roles[scheme][role].l;
        const theirs = installed(scheme, role).color.l;
        // The scale keeps lightness targets of its own, less than half a step from the library's
        if (Math.abs(ours - theirs) > 0.03) wrong.push(`${brand} ${scheme} ${role}: lightness ${ours}, installed ${theirs}`);
      }
    }
  }
  assert.deepEqual(wrong, []);
});

test('the hovered and the pressed tint go on in the direction of the installed ones', () => {
  const wrong: string[] = [];
  const { roles } = generateTheme(parseColor('#2563eb')!.oklch);
  for (const scheme of SCHEMES) {
    for (const states of STATES) {
      const [rest, hover, press] = states.map(role => installed(scheme, role).color.l);
      const way = Math.sign(hover - rest);
      assert.equal(Math.sign(press - hover), way, `${scheme} ${states[0]}: the installed steps go two ways`);
      const [ourRest, ourHover, ourPress] = states.map(role => roles[scheme][role].l);
      if ((ourHover - ourRest) * way <= 0 || (ourPress - ourHover) * way <= 0) {
        wrong.push(`${scheme} ${states.join(', ')}: lightness ${ourRest}, ${ourHover}, ${ourPress}; installed ${rest}, ${hover}, ${press}`);
      }
    }
  }
  assert.deepEqual(wrong, []);
});

test('text and focus rings are checked on the page of the installed package', () => {
  const { checks } = generateTheme(parseColor('#2563eb')!.oklch);
  for (const scheme of SCHEMES) {
    for (const c of checks[scheme].filter(({ label }) => /on the page$/.test(label))) {
      assert.equal(toHex(oklchToRgb(c.bg)), installed(scheme, 'bg-primary').hex, `${scheme}: ${c.label}`);
    }
  }
});

const router = {} as unknown as AppRouterInstance;

/** A tool's page as the server sends it */
function toolPage(slug: string, tool: FunctionComponent): string {
  return renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router },
    createElement(PathnameContext.Provider, { value: `/tools/${slug}` },
      createElement(SearchParamsContext.Provider, { value: new URLSearchParams() as never }, createElement(tool)))));
}

test('the theme generator names the dark page it shows, and only the color syntaxes it reads', async () => {
  const { ThemeGenerator } = await import('../../../app/tools/theme-generator/ThemeGenerator');
  const text = toolPage('theme-generator', ThemeGenerator).replace(/<[^>]+>/g, ' ');
  const { step } = installed('dark', 'bg-primary');
  assert.ok(step, 'the installed dark page is a step of the neutral ramp');
  assert.ok(new RegExp(`\\bon ${step}\\b`).test(text), `the dark preview does not say "on ${step}": ${/\bon [a-z]+-\d+/.exec(text)?.[0]}`);
  // `red` and `none` are CSS too, and the field refuses them
  assert.ok(!/any CSS color/i.test(text), 'the field promises any CSS color');
  for (const syntax of ['hex', 'rgb()', 'hsl()', 'oklch()']) assert.ok(text.includes(syntax), `the field does not say it reads ${syntax}`);
});

test('the contrast checker starts on the dark page of the installed package', async () => {
  const { ContrastChecker } = await import('../../../app/tools/contrast-checker/ContrastChecker');
  const values = [...toolPage('contrast-checker', ContrastChecker).matchAll(/<input\b[^>]*\svalue="(#[0-9a-f]{6})"/gi)].map(m => m[1].toLowerCase());
  assert.ok(values.includes('#ffffff'), `the light background is not among the fields: ${values.join(', ')}`);
  assert.ok(values.includes(installed('dark', 'bg-primary').hex), `the fields hold ${values.join(', ')}, not ${installed('dark', 'bg-primary').hex}`);
});
