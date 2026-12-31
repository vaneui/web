// A docs page answers in Markdown at its own address only to a client that asks for Markdown first.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { IncomingMessage } from 'node:http';
import type { RouteHas } from 'next/dist/lib/load-custom-routes';
import { matchHas } from 'next/dist/shared/lib/router/utils/prepare-destination';

import nextConfig from '../../../next.config.mjs';

type Rule = { source: string; has?: RouteHas[]; missing?: RouteHas[] };

/** The rules of the config that ask for a header of the request: the rewrite to Markdown and its canonical link */
async function acceptRules(): Promise<[string, Rule][]> {
  const rewrites = await nextConfig.rewrites!() as { beforeFiles: Rule[] };
  const headers = await nextConfig.headers!() as Rule[];
  return [...rewrites.beforeFiles.map((rule) => ['rewrite', rule] as [string, Rule]), ...headers.map((rule) => ['headers', rule] as [string, Rule])]
    .filter(([, { has }]) => has?.some((item) => item.type === 'header' && item.key.toLowerCase() === 'accept'));
}

/** Whether Next.js applies the rule to a request with this Accept header */
const applies = (rule: Rule, accept?: string) => Boolean(matchHas({ headers: { accept } } as unknown as IncomingMessage, {}, rule.has, rule.missing));

const MARKDOWN = ['text/markdown', 'text/markdown, */*', 'text/markdown, text/html;q=0.9', 'text/markdown;q=1.0, text/html;q=0.7, */*;q=0.1'];
const HTML = [
  'text/html, text/markdown;q=0.1',
  'text/html;q=0.9, text/markdown;q=0.8, */*;q=0.1',
  'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  '*/*',
  undefined,
];

test('a client that asks for Markdown first gets it at the page address, one that prefers HTML gets the page', async () => {
  const rules = await acceptRules();
  assert.deepEqual(rules.map(([kind]) => kind), ['rewrite', 'headers'], 'the answer and its canonical link are chosen by one header');
  const wrong = rules.flatMap(([kind, rule]) => [
    ...MARKDOWN.filter((accept) => !applies(rule, accept)).map((accept) => `${kind}: no Markdown for "${accept}"`),
    ...HTML.filter((accept) => applies(rule, accept)).map((accept) => `${kind}: Markdown for "${accept}"`),
  ]);
  assert.deepEqual(wrong, []);
});
