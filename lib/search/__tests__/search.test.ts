// Unit tests for the docs search index and query, using Node's built-in test runner. Run with:
//   npx tsx --test lib/search/__tests__/search.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'path';

import { buildSearchIndex, inlineToText, splitMarkdown } from '../buildIndex';
import { RENAMED } from '../../docs/__tests__/oldPropNames';
import { docsSectionsMeta } from '../../../app/docs/docsMetadata';
import { parseFrontmatter } from '../../docs/frontmatter';
import { readPageMarkdown } from '../../docs/pageMarkdown';
import { groupHits, highlight, prepareIndex, search, snippet } from '../query';
import type { SearchIndex } from '../types';

const ROOT = resolve(__dirname, '../../..');

test('inlineToText keeps link text and code, drops markup', () => {
  assert.equal(inlineToText('See [Row](/docs/row) and `<Button primary>`'), 'See Row and <Button primary>');
  assert.equal(inlineToText('**Bold** and *em* but snake_case_name stays'), 'Bold and em but snake_case_name stays');
});

test('splitMarkdown skips code fences and suffixes repeated heading ids', () => {
  const md = [
    'Intro with `code`.',
    '',
    '## Sizes',
    'Five sizes.',
    '```tsx',
    '## not a heading',
    '<Button lg/>',
    '```',
    '### Added',
    '- one',
    '### Added',
    '| Prop | Default |',
    '|------|---------|',
    '| `lg` | no |',
  ].join('\n');
  const { intro, sections } = splitMarkdown(md);
  assert.equal(intro, 'Intro with code.');
  assert.deepEqual(sections.map((s) => [s.level, s.title, s.id]), [
    [2, 'Sizes', 'sizes'],
    [3, 'Added', 'added'],
    [3, 'Added', 'added-2'],
  ]);
  assert.equal(sections[0].text, 'Five sizes.');
  assert.equal(sections[2].text, 'Prop Default lg no');
});

test('splitMarkdown ids keep inline code, as the rendered headings do', () => {
  const { sections } = splitMarkdown('## Uncontrolled with `defaultOpen`\n## `Button`\n');
  assert.equal(sections[0].title, 'Uncontrolled with defaultOpen');
  assert.equal(sections[0].id, 'uncontrolled-with-defaultopen');
  assert.equal(sections[1].id, 'button');
});

const fixture: SearchIndex = {
  sections: [{ name: 'Basic Components', index: '02' }, { name: 'Customization', index: '07' }],
  entries: [
    { url: '/docs/b/button', page: 'Button', section: 0, path: [], text: 'Button triggers an action.' },
    { url: '/docs/b/button#sizes', page: 'Button', section: 0, path: ['Sizes'], text: 'Buttons come in five sizes.' },
    { url: '/docs/b/icon-button', page: 'IconButton', section: 0, path: [], text: 'A square icon-only button.' },
    { url: '/docs/c/dark-mode', page: 'Dark Mode', section: 1, path: [], text: 'Set data-theme="dark" on any element.' },
    { url: '/docs/c/row#items', page: 'Row', section: 0, path: ['Items'], text: 'Use itemsCenter to center items.' },
  ],
};
const index = prepareIndex(fixture);
const urls = (q: string) => search(index, q).map((h) => h.entry.url);

test('a page outranks its own headings and pages that only mention the name', () => {
  assert.deepEqual(urls('button').slice(0, 3), ['/docs/b/button', '/docs/b/icon-button', '/docs/b/button#sizes']);
});

test('every query word must match, and a heading match wins over body text', () => {
  assert.deepEqual(urls('button size'), ['/docs/b/button#sizes']);
  assert.deepEqual(urls('button nothing'), []);
});

test('camelCase props match whole and by part, ignoring case', () => {
  assert.deepEqual(urls('itemscenter'), ['/docs/c/row#items']);
  assert.deepEqual(urls('center'), ['/docs/c/row#items']);
});

test('highlight marks word starts, including camelCase parts', () => {
  assert.deepEqual(highlight('IconButton button', ['button']), [
    { text: 'Icon', hit: false },
    { text: 'Button', hit: true },
    { text: ' ', hit: false },
    { text: 'button', hit: true },
  ]);
});

test('snippet cuts long text at word boundaries around the first match', () => {
  const text = `${'lorem '.repeat(40)}needle ${'ipsum '.repeat(40)}`.trim();
  const segments = snippet(text, ['needle']);
  assert.equal(segments[0].text, '…');
  assert.equal(segments[segments.length - 1].text, '…');
  assert.ok(segments.some((s) => s.hit && s.text === 'needle'));
  assert.ok(segments.map((s) => s.text).join('').length < 150);
});

test('groupHits orders groups by their best hit', () => {
  const groups = groupHits(search(index, 'dark'), fixture.sections);
  assert.deepEqual(groups.map((g) => g.section.name), ['Customization']);
});

test('an identifier typed whole ranks the entry that holds it above entries that share its words', () => {
  const ids = prepareIndex({
    sections: fixture.sections,
    entries: [
      { url: '/docs/g/oklch#hex', page: 'OKLCH Color Scales', section: 1, path: ['Convert a hex brand color'], text: 'Scale a brand color into eleven steps.' },
      { url: '/docs/g/oklch', page: 'OKLCH Color Scales', section: 1, path: [], text: 'Build color scales from a brand color.' },
      { url: '/docs/c/css-variables#radius', page: 'CSS Variables', section: 1, path: ['Corner radius for the whole library'], text: 'Set --br-scale on :root to scale every corner.' },
    ],
  });
  // `br` starts `brand` and `scale` starts `scales`, so the words alone ranked the radius section last
  for (const q of ['--br-scale', 'br-scale', ' --BR-scale ']) {
    assert.equal(search(ids, q)[0]?.entry.url, '/docs/c/css-variables#radius', q);
  }
  // Plain words keep their ranking: no phrase bonus
  assert.equal(search(ids, 'brand scale')[0]?.entry.url, '/docs/g/oklch#hex');
});

// A `reference` fence (a block of the visual token reference) is indexed as the tables the `.md` route
// prints for it (expandReferenceFences). Those tables list every token by name and value, so an entry
// keeps their text apart from its prose: `text` is what the section says in words, and
// `SearchEntry.reference` is the text of the reference blocks in the section (or on the page, before
// its first heading), which buildIndex fills. Both are searched; only the prose documents a name.
test('an identifier typed whole finds the prose that documents it before the reference tables that list it', () => {
  const ids = prepareIndex({
    sections: [{ name: 'Foundations', index: '01' }, { name: 'Guides', index: '05' }, { name: 'Customization', index: '07' }],
    entries: [
      // Earlier in the sidebar, so on a tie of the identifier alone the tables came first
      {
        url: '/docs/f/design-tokens#radius-by-size', page: 'Design Tokens', section: 0, path: ['Shape', 'Radius by size'],
        text: 'A Tooltip has its own radius: 5px to 11px from xs to xl.',
        reference: 'Token Value What it does --br-base 4px The unit a radius multiplies. --br-scale 1 Multiplies every corner radius; pill and sharp keep their shape.',
      },
      {
        url: '/docs/f/all-tokens', page: 'All Tokens', section: 0, path: [],
        text: 'Every VaneUI design token, with its value and a description.',
        reference: 'Radius radius.control.md 9px --br-base 4px (0.25rem) The unit a radius multiplies. --br-scale 1 Multiplies every corner radius.',
      },
      { url: '/docs/g/oklch#hex', page: 'OKLCH Color Scales', section: 1, path: ['Convert a hex brand color'], text: 'Scale a brand color into eleven steps.' },
      { url: '/docs/c/css-variables#radius', page: 'CSS Variables', section: 2, path: ['Corner radius for the whole library'], text: 'Every corner radius in VaneUI is multiplied by --br-scale. Set it once to make the library sharper or rounder.' },
    ],
  });
  const prose = '/docs/c/css-variables#radius';
  const tables = ['/docs/f/design-tokens#radius-by-size', '/docs/f/all-tokens'];
  for (const q of ['--br-scale', 'br-scale', ' --BR-scale ']) {
    const order = search(ids, q).map((h) => h.entry.url);
    // The section that says what it does, then the tables that give its value, then pages that only
    // share its words (`br` starts `brand`)
    assert.equal(order[0], prose, q);
    assert.deepEqual(order.slice(1, 3).toSorted(), tables.toSorted(), q);
    assert.equal(order[3], '/docs/g/oklch#hex', q);
  }

  // A name or value that only a table holds is still found, and the excerpt shows it
  const [hit] = search(ids, 'radius.control.md');
  assert.equal(hit?.entry.url, '/docs/f/all-tokens');
  assert.ok(hit.snippet.some((s) => s.hit), 'the excerpt marks no match');
  assert.match(hit.snippet.map((s) => s.text).join(''), /radius\.control\.md 9px/);
  assert.deepEqual(search(ids, 'multiplies').map((h) => h.entry.url).toSorted(), tables.toSorted());
});

/** What each docs entry says in words: its page's Markdown split as the index splits it, the `reference` fences left out */
function proseByUrl(): Map<string, string> {
  const prose = new Map<string, string>();
  for (const section of docsSectionsMeta) {
    for (const page of section.pages) {
      if (page.packageMdPath) continue;
      const { body } = parseFrontmatter(readPageMarkdown(ROOT, section, page) ?? '');
      // A `reference` fence is a code fence, which splitMarkdown skips
      const { intro, sections } = splitMarkdown(body);
      const url = `/docs/${section.slug}/${page.slug}`;
      prose.set(url, `${page.description} ${intro}`);
      for (const s of sections) prose.set(s.id ? `${url}#${s.id}` : url, s.text);
    }
  }
  return prose;
}

test('a CSS variable a docs section documents is found there before the token tables that list it', () => {
  const built = prepareIndex(buildSearchIndex(ROOT));
  const prose = proseByUrl();
  // Each of these ties on the identifier alone with a Design Tokens table and the All Tokens list, which
  // come first in the sidebar
  for (const name of ['--br-scale', '--shadow-raised', '--shadow-overlay', '--shadow-dialog']) {
    const hits = search(built, name);
    assert.ok(prose.get(hits[0]?.entry.url ?? '')?.includes(name), `${name}: ${hits[0]?.entry.url} only lists it in a table`);
    // The tables are still found
    assert.ok(hits.some((h) => h.entry.url === '/docs/foundations/all-tokens'), `${name}: the All Tokens list is not found`);
  }
});

test('--br-scale finds the sections that document it first, before pages that only mention it', () => {
  const built = prepareIndex(buildSearchIndex(ROOT));
  // Two sections say what the variable does and how to set it: the CSS variables guide and the
  // Shape foundation. Either may come first; both come before a page that names it in passing (the
  // shape row of Common Props) and before the token tables that list its value.
  const prose = proseByUrl();
  const order = search(built, '--br-scale').map((h) => h.entry.url);
  const pageOf = (url: string) => url.split('#')[0];
  assert.deepEqual(
    order.slice(0, 2).map(pageOf).toSorted(),
    ['/docs/customization/css-variables', '/docs/foundations/shape'],
    `the first hits are ${order.slice(0, 4).join(', ')}`,
  );
  for (const url of order.slice(0, 2)) assert.ok(prose.get(url)?.includes('--br-scale'), `${url} does not say what --br-scale does`);
  for (const after of ['/docs/reference/common-props#shape', '/docs/foundations/all-tokens']) {
    const at = order.indexOf(after);
    assert.ok(at === -1 || at >= 2, `${after} comes at ${at}, before a section that documents --br-scale`);
  }
  for (const [i, url] of order.entries()) {
    if (url.startsWith('/docs/foundations/design-tokens#')) assert.ok(i >= 2, `the Design Tokens table ${url} comes at ${i}`);
  }
});

test('the built index covers every docs page with unique anchors per page', () => {
  const built = buildSearchIndex(ROOT);
  const pages = new Set(built.entries.filter((e) => e.path.length === 0).map((e) => e.url));
  assert.ok(pages.size > 40);
  const anchors = built.entries.map((e) => e.url).filter((u) => u.includes('#'));
  assert.equal(new Set(anchors).size, anchors.length);
});

test('the built index has one entry per props table, each under its own heading', () => {
  const built = buildSearchIndex(ROOT);
  const url = '/docs/overlay-components/menu';
  const tables = built.entries.filter((e) => e.url.startsWith(`${url}#`) && e.path.length === 1 && e.path[0].endsWith(' Props'));
  const byTitle = new Map(tables.map((e) => [e.path[0], e]));
  // The Menu table is the popup's: it has the placement props, the MenuItem table does not
  assert.equal(byTitle.get('Menu Props')?.url, `${url}#menu-props`);
  assert.match(byTitle.get('Menu Props')?.text ?? '', /\bplaceBottomStart\b/);
  assert.equal(byTitle.get('MenuItem Props')?.url, `${url}#menuitem-props`);
  assert.doesNotMatch(byTitle.get('MenuItem Props')?.text ?? '', /\bplace[A-Z]/);

  // A page with a secondary component keeps both tables
  const list = built.entries.filter((e) => e.url.startsWith('/docs/typography-components/list#') && e.path[0]?.endsWith(' Props'));
  assert.deepEqual(list.map((e) => e.path[0]), ['List Props', 'ListItem Props']);
});

test('the props tables in the built index list a renamed prop under its new name only', () => {
  const tables = buildSearchIndex(ROOT).entries.filter((e) => e.path.length === 1 && e.path[0].endsWith(' Props'));
  const old = new Set(Object.keys(RENAMED));
  const found = tables.flatMap((e) => e.text.split(' ').filter((prop) => old.has(prop)).map((prop) => `${e.url}: ${prop}`));
  assert.deepEqual(found, []);
  const propsOf = (page: string) => tables.find((e) => e.url === page)?.text.split(' ') ?? [];
  assert.ok(propsOf('/docs/layout-components/row#row-props').includes('laptopStack'));
  assert.ok(propsOf('/docs/form-components/field#field-props').includes('radioGroup'));
});

test('an old prop name typed in the search box finds the list that gives its new name first', () => {
  const built = prepareIndex(buildSearchIndex(ROOT));
  // `tag`, `popup` and `radiogroup` are ordinary words, which many pages use, and the search does
  // not tell `flexNoWrap` from `flexNowrap`
  const names = Object.keys(RENAMED).filter((n) => /[A-Z]/.test(n) && n.toLowerCase() !== RENAMED[n].toLowerCase());
  assert.ok(names.includes('desktopHide') && names.includes('startSection'));
  for (const name of names) {
    const [first] = search(built, name);
    assert.ok(first?.entry.url.startsWith('/docs/reference/versions-and-upgrades#'), `${name}: ${first?.entry.url}`);
    assert.match(first.entry.text, new RegExp(`\\b${RENAMED[name]}\\b`), name);
  }
});

test('the built index lists the free tools and the UI blocks', () => {
  const built = buildSearchIndex(ROOT);
  const last = built.sections.length - 1;
  assert.equal(built.sections[last].name, 'Tools and blocks');
  const urls = built.entries.filter((e) => e.section === last).map((e) => e.url);
  assert.ok(urls.includes('/tools/theme-generator'));
  assert.ok(urls.includes('/blocks/pricing'));
});
