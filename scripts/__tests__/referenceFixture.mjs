// A page with the stage 2 blocks of the visual token reference, built here from tokens.json and the
// library's own components and stylesheet, for the audit's tests (reference-measure.test.mjs and
// all-tokens-check.test.mjs). It shares only the hooks the reference fixes with the site:
// data-reference on a block; data-token (a CSS name or a tokens.json path), data-scheme,
// data-measure and data-value on a measured item; data-step, data-measure, data-values and a
// data-step-caption on a size step drawn with the real component; data-token-row on a row of the
// all-tokens list. `wrong` names the ways a page can go wrong, one test each. Not a test file.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as ui from '@vaneui/ui';

const require = createRequire(import.meta.url);
export const CSS = fs.readFileSync(require.resolve('@vaneui/ui/css'), 'utf8');
export const TOKENS = JSON.parse(fs.readFileSync(require.resolve('@vaneui/ui/tokens.json'), 'utf8'));

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];
const h = createElement;
const html = (el) => renderToStaticMarkup(el);
const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** The node at a tokens.json path */
const nodeAt = (path, file = TOKENS) => path.split('.').reduce((n, k) => (n && typeof n === 'object' ? n[k] : undefined), file);
/** The value at a path, aliases followed */
export function valueAt(path, file = TOKENS, depth = 0) {
  const value = nodeAt(path, file)?.$value;
  const alias = typeof value === 'string' ? /^\{([\w.-]+)\}$/.exec(value) : null;
  if (alias && depth < 10) return valueAt(alias[1], file, depth + 1);
  if (value && typeof value === 'object' && !Array.isArray(value) && !('unit' in value) && !('hex' in value)) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => {
      const a = typeof v === 'string' ? /^\{([\w.-]+)\}$/.exec(v) : null;
      return [k, a ? valueAt(a[1], file, depth + 1) : v];
    }));
  }
  return value;
}
const px = (v) => (v.unit === 'rem' ? v.value * 16 : v.value);

/** Every token of the file: [path, node, inherited $type] in the file's order */
export function leaves(file = TOKENS) {
  const out = [];
  const visit = (node, path, type) => {
    if (!node || typeof node !== 'object') return;
    const own = node.$type ?? type;
    if ('$value' in node) { out.push([path.join('.'), node, own]); return; }
    for (const [k, c] of Object.entries(node)) if (!k.startsWith('$')) visit(c, [...path, k], own);
  };
  visit(file, [], undefined);
  return out;
}
/** The CSS name a token is known by, else null */
export function cssName(path, node) {
  const named = node?.$extensions?.['com.vaneui']?.css;
  if (named) return named;
  // A step of the neutral ramp: the stylesheet declares palette.neutral.475 as --color-neutral-475
  const step = /^palette\.([\w-]+)\.([\w-]+)$/.exec(path);
  if (step) return `--color-${step[1]}-${step[2]}`;
  const m = /^(?:(?:light|dark)\.(color|shadow)|(transition|breakpoint))\.([\w-]+)$/.exec(path);
  return m ? `--${m[1] ?? m[2]}-${m[3]}` : null;
}
/** What a value reads as, written the way a reader expects it */
export function valueText(path, type, file = TOKENS) {
  const v = valueAt(path, file);
  const color = (c) => `${c.hex}${(c.alpha ?? 1) < 1 ? ` at ${Math.round(c.alpha * 100)}%` : ''}`;
  if (v && typeof v === 'object' && 'hex' in v) return color(v);
  if (type === 'shadow') return v.map((l) => `${['offsetX', 'offsetY', 'blur', 'spread'].map((k) => `${px(l[k])}px`).join(' ')} ${color(l.color)}`).join(', ');
  if (type === 'typography') return `${px(v.fontSize)}/${Math.round(px(v.fontSize) * v.lineHeight * 100) / 100}px`;
  if (type === 'cubicBezier') return `cubic-bezier(${v.join(', ')})`;
  if (type === 'fontFamily') return [].concat(v).join(', ');
  if (type === 'duration') return `${v.unit === 's' ? v.value * 1000 : v.value}ms`;
  if (v && typeof v === 'object' && 'unit' in v) return `${px(v)}px`;
  return String(v);
}

/** The size steps of the library the "steps by size" rows draw: desktop, tablet and phone px */
export const STEPS = [
  { component: 'Row', measure: 'gap', values: { xs: [8, 8, 8], sm: [12, 12, 12], md: [16, 16, 16], lg: [24, 24, 24], xl: [32, 32, 32] } },
  { component: 'Card', measure: 'padding-block', values: { xs: [12, 12, 8], sm: [16, 16, 12], md: [24, 20, 16], lg: [32, 24, 20], xl: [40, 32, 24] } },
  { component: 'Alert', measure: 'padding-block', values: { xs: [8, 8, 6], sm: [12, 10, 8], md: [16, 12, 10], lg: [20, 16, 12], xl: [24, 20, 16] } },
  { component: 'Stack', measure: 'padding-block', values: { xs: [8, 8, 4], sm: [12, 10, 8], md: [16, 12, 8], lg: [24, 16, 12], xl: [32, 24, 16] } },
  { component: 'Section', measure: 'padding-block', values: { xs: [24, 12, 8], sm: [36, 18, 12], md: [48, 24, 16], lg: [72, 36, 24], xl: [96, 48, 32] } },
  { component: 'Section', measure: 'gap', values: { xs: [16, 12, 8], sm: [24, 18, 12], md: [32, 24, 16], lg: [48, 36, 24], xl: [64, 48, 32] } },
  { component: 'Button', measure: 'gap', values: { xs: [4, 4, 4], sm: [6, 6, 6], md: [6, 6, 6], lg: [8, 8, 8], xl: [8, 8, 8] } },
];

const block = (name, body) => `<section data-reference="${name}" class="ref">${body}</section>`;

function spacingScale(wrong) {
  const steps = Object.keys(TOKENS.spacing).filter((k) => /^\d+$/.test(k));
  const bars = steps.map((n) => {
    const value = px(TOKENS.spacing[n].$value);
    const drawn = wrong.has('bar') && n === '4' ? 5 : Number(n);
    const said = wrong.has('value') && n === '4' ? value - 1 : value;
    return `<div class="bar-row"><span>${n}</span><div data-token="spacing.${n}" data-value="${said}" data-measure="width" style="height:8px;width:calc(var(--spacing) * ${drawn});background:var(--color-bg-filled-accent)"></div><span>${value}px</span></div>`;
  }).join('');
  const rows = STEPS.map(({ component, measure, values }) => `<div class="steps">${SIZES.map((size) => {
    const [d, t, p] = values[size];
    const told = wrong.has('step') && component === 'Card' && size === 'md' ? [d, t, p + 4] : [d, t, p];
    const props = { [size]: true };
    const inner = component === 'Button'
      ? h(ui.Button, props, h('svg', { width: 10, height: 10, 'aria-hidden': true }), 'Save')
      : component === 'Row' ? h(ui.Row, props, h('span', null, 'A'), h('span', null, 'B'))
        : h(wrong.has('fake-step') && component === 'Alert' ? ui.Card : ui[component], props, h('span', null, 'A'), h('span', null, 'B'));
    const caption = wrong.has('caption-step') && component === 'Stack' && size === 'lg' ? '' : `${told[0]} · ${told[1]} · ${told[2]}`;
    return `<div class="step" data-step="${component} ${size}" data-measure="${measure}" data-values="${told.join(' ')}">${html(inner)}<p data-step-caption>${component} ${size}: ${caption}</p></div>`;
  }).join('')}</div>`).join('');
  return block('spacing-scale', bars + rows);
}

function radiusScale(wrong) {
  const items = (group, Component) => SIZES.map((size) => {
    const value = px(TOKENS.radius[group][size].$value);
    const drawnSize = wrong.has('radius') && group === 'surface' && size === 'md' ? 'lg' : size;
    return html(h(Component, { [drawnSize]: true, rounded: true, 'data-token': `radius.${group}.${size}`, 'data-value': String(value), 'data-measure': 'radius' }, `${size} ${value}px`));
  }).join('');
  return block('radius-scale', `<div class="tiles">${items('surface', ui.Card)}</div><div class="tiles">${items('control', ui.Button)}</div>`);
}

function controlHeights(wrong) {
  const items = SIZES.map((size) => {
    const value = px(TOKENS.controlHeight[size].$value);
    const at = (extra) => ({ [size]: true, 'data-token': `controlHeight.${size}`, 'data-value': String(value), 'data-measure': 'height', ...extra });
    const select = wrong.has('no-select') ? '' : html(h(ui.Select, at({ 'aria-label': `Select ${size}` }), h('option', null, 'One')));
    return `<div class="tiles">${html(h(ui.Button, at({}), `${size} ${value}px`))}${html(h(ui.Input, at({ 'aria-label': `Input ${size}` })))}${select}</div>`;
  }).join('');
  return block('control-heights', items);
}

const SHADOWS = ['raised', 'overlay', 'dialog', ...SIZES.map((s) => `ui-${s}`), ...SIZES.map((s) => `layout-${s}`)];
function shadowScale(wrong) {
  const panel = (scheme) => `<div data-theme="${scheme}" class="tiles" style="background:var(--color-bg-primary);color:var(--color-text-primary);padding:16px">${SHADOWS.map((name) => {
    const drawn = wrong.has('shadow') && scheme === 'dark' && name === 'raised' ? 'overlay' : name;
    return `<div data-token="--shadow-${name}" data-scheme="${scheme}" data-measure="box-shadow" style="box-shadow:var(--shadow-${drawn});width:48px;height:48px;background:var(--color-bg-raised, var(--color-bg-primary))"><span style="font-size:10px">${name}</span></div>`;
  }).join('')}</div>`;
  return block('shadow-scale', `<div class="two">${panel('light')}${panel('dark')}</div>`);
}

function motionTokens(wrong) {
  const ms = (name) => TOKENS.transition[name].$value.value;
  const rows = ['duration-fast', 'duration', 'duration-slow'].map((name) => {
    const drawn = wrong.has('duration') && name === 'duration-fast' ? 'duration' : name;
    const reduced = wrong.has('motion-reduced-moves') ? '' : ' motion-off';
    return `<div class="motion-row${reduced}"><span>--transition-${name} ${ms(name)}ms</span>
<div data-token="--transition-${name}" data-value="${ms(name)}" data-measure="duration" class="dot" style="transition:transform var(--transition-${drawn}) linear"></div>
<button type="button" class="play">Play ${name}</button><span class="off">Motion is off</span></div>`;
  }).join('');
  const curves = ['timing', 'timing-enter', 'timing-exit'].map((name) => {
    const drawn = wrong.has('timing') && name === 'timing-exit' ? 'timing-enter' : name;
    const points = valueAt(`transition.${name}`);
    return `<div class="motion-row"><svg width="48" height="48" viewBox="0 0 1 1" aria-hidden="true"><path d="M0 1 C${points[0]} ${1 - points[1]} ${points[2]} ${1 - points[3]} 1 0" fill="none" stroke="currentColor" stroke-width="0.04"/></svg>
<span>--transition-${name} cubic-bezier(${points.join(', ')})</span><div data-token="--transition-${name}" data-measure="timing" style="transition:opacity 1ms var(--transition-${drawn})"></div></div>`;
  }).join('');
  const auto = wrong.has('motion-auto') ? '<div class="spin"></div>' : '';
  return block('motion-tokens', rows + curves + auto);
}

function zLayers(wrong) {
  return block('z-layers', ['overlay', 'modal', 'popup'].map((name) => {
    const value = TOKENS.zIndex[name].$value;
    return `<div data-token="--z-${name}" data-value="${wrong.has('z') && name === 'popup' ? value - 50 : value}">--z-${name} ${value}</div>`;
  }).join(''));
}

function breakpoints() {
  return block('breakpoints', `<div style="position:relative;height:32px">${['mobile', 'tablet', 'desktop'].map((name) => {
    const value = px(TOKENS.breakpoint[name].$value);
    return `<span data-token="--breakpoint-${name}" data-value="${value}" style="position:absolute;inset-inline-start:${((value - 320) / 1120) * 100}%;font-size:11px">${name} ${value}px</span>`;
  }).join('')}</div>`);
}

/** What each group of the list is for, above its rows */
const GROUP_LEADS = {
  typography: 'The font size, line height and weight of Text and the titles at each size.',
  spacing: 'The steps of the spacing base that the padding and the gap of a component take.',
  radius: 'The corner of a surface (a Card, a Modal, a Popup) and of a control at each size.',
  height: 'The height of a Button, an IconButton, a field and an Avatar at each size.',
  shadow: 'The shadow of a raised Card, of a Popup and of a Modal, in order of elevation.',
};

/** The all-tokens list: a search, a group choice, a status line, and one row per token by group */
function allTokens(wrong) {
  const rows = new Map();
  for (const [path, node, type] of leaves()) {
    const name = cssName(path, node) ?? path;
    const entry = rows.get(name) ?? { name, paths: [], type, descriptions: [] };
    entry.paths.push(path);
    if (node.$description && !entry.descriptions.includes(node.$description)) entry.descriptions.push(node.$description);
    rows.set(name, entry);
  }
  const groupOf = (path) => {
    const [top, second] = path.split('.');
    if (top === 'palette' || second === 'color') return 'color';
    if (second === 'shadow') return 'shadow';
    return { typography: 'typography', spacing: 'spacing', radius: 'radius', controlHeight: 'height', transition: 'motion', zIndex: 'z-index', breakpoint: 'breakpoint' }[top] ?? 'other';
  };
  const groups = new Map();
  for (const row of rows.values()) {
    if (wrong.has('all-missing') && row.name === '--z-popup') continue;
    const g = groupOf(row.paths[0]);
    groups.set(g, [...(groups.get(g) ?? []), row]);
  }
  const rowHtml = (row) => {
    const values = row.paths.map((path) => {
      let text = valueText(path, row.type);
      if (wrong.has('all-value') && path === 'spacing.4') text = '15px';
      const chip = /^--color-/.test(row.name) && /^(light|dark)\./.test(path) ? `<span data-token="${row.name}" data-scheme="${path.split('.')[0]}" data-theme="${path.split('.')[0]}" style="display:inline-block;width:16px;height:16px;background:var(${row.name}, var(--color-bg-primary));box-shadow:inset 0 0 0 1px rgb(128 128 128 / 0.5)"></span>` : '';
      const scheme = /^(light|dark)\./.test(path) ? `${path.split('.')[0]} ` : '';
      return `<span class="value">${chip}${scheme}${esc(text)}</span>`;
    }).join(' ');
    return `<div data-token-row="${esc(row.name)}" class="token-row"><code style="overflow-wrap:anywhere">${esc(row.name)}</code><button type="button" class="copy" aria-label="Copy ${esc(row.name)}">Copy</button>${values}<span class="desc">${esc(row.descriptions.join(' '))}</span></div>`;
  };
  const extra = wrong.has('all-unknown') ? '<div data-token-row="--no-such-token" class="token-row"><code>--no-such-token</code> 4px</div>' : '';
  // Each group names what its tokens are for, in the words a reader searches with
  const sections = [...groups].map(([g, list]) => `<section data-token-group="${g}"><h3>${g}</h3>${GROUP_LEADS[g] ? `<p class="lead">${GROUP_LEADS[g]}</p>` : ''}${list.map(rowHtml).join('')}</section>`).join('');
  const options = ['all', ...groups.keys()].map((g) => `<option value="${g}">${g}</option>`).join('');
  const live = wrong.has('search-assertive') ? 'aria-live="assertive"' : 'role="status"';
  // A page that ignores the URL and keeps nothing for Back (no back-forward cache, no form restore)
  const forget = wrong.has('search-ignores-url') ? ' autocomplete="off"' : '';
  return block('all-tokens', `<div class="search"><label>Search tokens <input type="search" name="q"${forget}></label>
<label>Group <select name="group">${options}</select></label><p ${live} id="count"></p></div>${sections}${extra}`);
}

/** The page's script: copy buttons, Play buttons, the search and the group choice in the URL */
const script = (wrong) => `<script>
for (const el of document.querySelectorAll('button, input, select')) el.__reactProps$test = {};
const status = document.querySelector('#copied');
for (const button of document.querySelectorAll('[data-token-row] button')) {
  button.addEventListener('click', async () => {
    const token = button.closest('[data-token-row]').dataset.tokenRow;
    const text = ${wrong.has('copy-path-var') ? "'var(' + token + ')'" : "token.startsWith('--') ? 'var(' + token + ')' : token"};
    await navigator.clipboard.writeText(text);
    status.textContent = ''; setTimeout(() => { status.textContent = 'Copied ' + text; }, 50);
  });
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
for (const button of document.querySelectorAll('.play')) {
  button.addEventListener('click', () => {
    ${wrong.has('motion-blur') ? 'button.blur();' : ''}
    if (reduce && ${!wrong.has('motion-reduced-moves')}) return;
    ${wrong.has('motion-still') ? 'return;' : "button.closest('.motion-row').querySelector('.dot').classList.toggle('moved');"}
  });
}
const search = document.querySelector('[data-reference="all-tokens"] input[type=search]');
const group = document.querySelector('[data-reference="all-tokens"] select');
const count = document.querySelector('#count');
const apply = () => {
  const q = search.value.trim().toLowerCase();
  let shown = 0;
  for (const row of document.querySelectorAll('[data-token-row]')) {
    const g = row.closest('[data-token-group]')?.dataset.tokenGroup;
    const groupText = [...(row.closest('[data-token-group]')?.querySelectorAll('h3, .lead') ?? [])].map((el) => el.textContent).join(' ');
    const own = ${wrong.has('search-name-only') ? 'row.dataset.tokenRow' : 'row.textContent'};
    // search-row-only: a row is found by its own text alone, not by what its group is for
    const text = (${wrong.has('search-name-only') || wrong.has('search-row-only') ? 'own' : "own + ' ' + groupText"}).toLowerCase();
    const found = ${wrong.has('search-too-wide') ? "!q || text.includes(q) || q.length > 3" : '!q || text.includes(q)'};
    const on = found && (${wrong.has('group-ignored') ? 'true' : "group.value === 'all' || g === group.value"});
    row.hidden = !on;
    if (on) shown++;
  }
  ${wrong.has('search-silent') ? '' : "count.textContent = shown + ' tokens';"}
  ${wrong.has('search-no-url') ? '' : "const params = new URLSearchParams(location.search); params.delete('q'); params.delete('group'); if (search.value) params.set('q', search.value); if (group.value !== 'all') params.set('group', group.value); history.replaceState(null, '', params.size ? '?' + params : location.pathname);"}
};
if (search) {
  const params = new URLSearchParams(location.search);
  ${wrong.has('search-ignores-url') ? "addEventListener('unload', () => {}); search.value = ''; group.value = 'all';" : "search.value = params.get('q') ?? ''; group.value = params.get('group') ?? 'all';"}
  apply();
  search.addEventListener('input', apply);
  group.addEventListener('change', apply);
}
</script>`;

export const STYLE = `
  body { margin: 0; padding: 16px; font: 14px/20px sans-serif; }
  .ref { display: flex; flex-direction: column; gap: 8px; margin-bottom: 24px; min-width: 0; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .tiles, .steps { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
  .step { min-width: 0; max-width: 100%; }
  .bar-row, .motion-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .dot { width: 12px; height: 12px; border-radius: 50%; background: var(--color-bg-filled-accent); }
  .dot.moved { transform: translateX(48px); }
  .token-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 4px 0; }
  .token-row[hidden] { display: none; }
  .spin { width: 8px; height: 8px; background: currentColor; animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: translateX(40px); } }
  .off { display: none; }
  @media (prefers-reduced-motion: reduce) {
    .motion-off .play { display: none; }
    .motion-off .off { display: inline; }
  }
  @media (max-width: 767px) { .two { grid-template-columns: minmax(0, 1fr); } }
`;

/** The blocks each test page holds */
export const PAGES = {
  '/scales': (wrong) => [spacingScale(wrong), radiusScale(wrong), controlHeights(wrong), shadowScale(wrong), zLayers(wrong), breakpoints(wrong)].join('\n'),
  '/motion': (wrong) => motionTokens(wrong),
  '/all-tokens': (wrong) => allTokens(wrong),
};
export const EXPECTED = {
  '/scales': ['spacing-scale', 'radius-scale', 'control-heights', 'shadow-scale', 'z-layers', 'breakpoints'],
  '/motion': ['motion-tokens'],
  '/all-tokens': ['all-tokens'],
};

/** The response headers of a test page: one that keeps nothing for Back is never kept in the back-forward cache */
export const pageHeaders = (wrong) => ({ 'content-type': 'text/html; charset=utf-8', ...(wrong.has('search-ignores-url') ? { 'cache-control': 'no-store' } : {}) });

export function pageHtml(path, wrong) {
  const body = PAGES[path]?.(wrong) ?? '<p>Another page. <a href="/all-tokens">All tokens</a></p>';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Reference stage 2</title>
<link rel="icon" href="data:,">
<style>${CSS}</style>
<style>${STYLE}</style>
</head>
<body>
<main>${body}<p role="status" id="copied"></p></main>
${PAGES[path] ? script(wrong) : ''}
</body>
</html>`;
}
