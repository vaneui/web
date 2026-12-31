// In a real Chromium: pages that treat their reader well pass, and each way they can go wrong is reported.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  FAILING_SNIPPETS, deepText, emptiedDraft, failingSnippet, macShortcuts, newTabClicks, previewForm, refusedCopy, searchFails, secondCopy,
} from '../interaction-audit.mjs';
import { launchChromium, skipWithoutChromium } from './chromium.mjs';

/** Stands in for React's hydration: the audit waits for a __reactProps$ key on a control */
const HYDRATE = "for (const el of document.querySelectorAll('a, button, textarea')) el.__reactProps$test = {};";
const page = (body, script, wrong) => `<!doctype html><html lang="en"><head><title>x</title><style>main :is(textarea, [contenteditable]) { display: block; width: 300px; min-height: 60px; }</style></head>
<body>${body}<script>const wrong = ${JSON.stringify(wrong)};${script}${HYDRATE}</script></body></html>`;

/** A copy button, links that move the page by script, and a search that loads its index when it opens */
const USE = page(`<header><button aria-haspopup="dialog">Search docs</button></header>
  <main><button id="copy">Copy</button><span role="status" id="said"></span><a href="#there">There</a><a href="/other">Other</a><h2 id="there">There</h2></main>
  <div role="dialog" hidden><p id="shown">Loading search</p><span role="status" id="search-said"></span></div>`, `
  const $ = (id) => document.getElementById(id);
  let timer;
  $('copy').onclick = () => {
    const copied = () => {
      $('copy').textContent = 'Copied!';
      $('said').textContent = 'Code copied';
      if (wrong !== 'copy-forgets') clearTimeout(timer);
      timer = setTimeout(() => { $('copy').textContent = 'Copy'; $('said').textContent = ''; }, 400);
    };
    const done = navigator.clipboard.writeText('x').then(copied);
    if (wrong === 'copy-throws') return;
    done.catch(() => {
      if (wrong === 'copy-lies') copied();
      else if (wrong !== 'copy-silent') $('said').textContent = 'Could not copy';
    });
  };
  document.querySelector('a').onclick = (e) => {
    if (wrong !== 'keeps-clicks' && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return;
    e.preventDefault();
    $('there').scrollIntoView();
  };
  document.querySelector('header button').onclick = () => {
    document.querySelector('[role=dialog]').hidden = false;
    fetch('/search-index.json').then(() => {}, () => {
      if (wrong !== 'search-hangs') $('shown').textContent = 'Search could not load.';
      if (!/^search/.test(wrong)) $('search-said').textContent = 'Search could not load.';
    });
  };`, '');

/** A Markdown field with shortcuts, a kept draft, two outputs, a download and a sample that asks first */
const TEXT = page(`<main><button id="link"></button><textarea aria-label="Markdown"></textarea><button id="download">Download .html</button>
  <div role="group" aria-label="Output"><button>Preview</button><button>HTML</button></div>
  <div><span>Start from</span><button id="sample">Sample</button></div><pre id="out"></pre></main><div role="dialog" hidden></div>`, `
  const $ = (id) => document.getElementById(id);
  const field = document.querySelector('textarea');
  const dialog = document.querySelector('[role=dialog]');
  const mac = /Mac/.test(navigator.platform) && wrong !== 'mac-names';
  const key = mac ? '⌘' : 'Ctrl+';
  $('link').textContent = 'Link';
  $('link').title = 'Link (' + key + 'K)';
  const saved = localStorage.getItem('draft');
  field.value = (wrong === 'draft-back' ? saved : saved !== null) ? saved : 'The sample';
  let timer;
  field.oninput = () => { clearTimeout(timer); timer = setTimeout(() => localStorage.setItem('draft', field.value), 200); };
  field.onkeydown = (e) => {
    const held = wrong === 'mac-takes-ctrl' ? e.ctrlKey || e.metaKey : /Mac/.test(navigator.platform) ? e.metaKey : e.ctrlKey;
    if (e.key !== 'k' || !held || (wrong === 'mac-no-cmd' && e.metaKey)) return;
    e.preventDefault();
    field.setRangeText('[' + field.value.slice(field.selectionStart, field.selectionEnd) + '](https://)');
  };
  $('sample').onclick = () => { dialog.hidden = false; dialog.textContent = 'To get your draft back, press ' + (wrong === 'mac-undo' ? 'Ctrl+' : key) + 'Z.'; };
  // Several calls for a level, so 5,000 levels are more than the stack holds
  const nest = (text, again = 20) => (again ? nest(text, again - 1) : /^[*\\[{]/.test(text) ? nest(text.slice(1)) : text) + ' ';
  const html = () => { try { return nest(field.value); } catch { return 'Nested too deep to export.'; } };
  const [preview, output] = document.querySelectorAll('[role=group] button');
  preview.onclick = () => { $('out').textContent = 'Preview'; };
  output.onclick = () => {
    if (wrong === 'deep-gone') { try { nest(field.value); } catch { document.body.textContent = 'This page could not load'; } }
    else $('out').textContent = wrong === 'deep-throws' ? nest(field.value) : html();
  };
  $('download').onclick = () => { if (wrong === 'download-throws') nest(field.value); else html(); };`, '');

/** A live editor: what the snippet throws is shown next to it, and kept for the next visit */
const LIVE = page(`<main><button id="reset">Reset</button><div contenteditable="true" role="textbox" aria-label="Code"></div><p id="out"></p></main>`, `
  const field = document.querySelector('[contenteditable]');
  const out = document.getElementById('out');
  const START = 'return 1;';
  const run = () => {
    const code = field.innerText.trim();
    localStorage.setItem('code', code);
    out.textContent = '';
    const failed = (error) => {
      const message = error instanceof Error ? error.message : String(error);
      if (message || wrong === '') out.textContent = 'Error ' + (message || 'without a message');
      else if (wrong === 'snippet-gone') document.querySelector('main').remove();
    };
    try { new Function('React', code.replace(/<p>x<\\/p>/, '1'))({ useEffect: (effect) => setTimeout(() => { try { effect(); } catch (error) { failed(error); } }, 50) }); }
    catch (error) { failed(error); }
  };
  field.textContent = localStorage.getItem('code') ?? START;
  field.oninput = () => setTimeout(run, 100);
  document.getElementById('reset').onclick = () => { if (wrong !== 'reset-dead') field.textContent = START; run(); };
  run();`, '');

/** A block page whose preview is as tall as the block at each width */
const BLOCK = page(`<main><div role="group" aria-label="Preview width"><button aria-label="Desktop 900px">900</button><button aria-label="Phone 390px">390</button></div>
  <iframe title="Form block preview" style="width:900px;border:0"></iframe></main>`, `
  const frame = document.querySelector('iframe');
  const src = '/preview' + (wrong === 'leaves' ? '?wrong=leaves' : '');
  const fit = () => {
    if (wrong === 'loses-fit' && frame.dataset.sent) return;
    frame.style.height = '0px';
    frame.style.height = frame.contentDocument.documentElement.scrollHeight + 'px';
  };
  frame.onload = () => { fit(); frame.contentDocument.addEventListener('submit', () => { frame.dataset.sent = 'yes'; }); };
  frame.src = src;
  for (const button of document.querySelectorAll('button')) button.onclick = () => { frame.style.width = button.textContent + 'px'; fit(); };`, '');
const PREVIEW = page(`<form action="/subscribe"><p>${'A long text that takes more lines in a narrow frame. '.repeat(20)}</p><input name="email"></form>`,
  "if (wrong !== 'leaves') document.addEventListener('submit', (e) => e.preventDefault());", '');

const PAGES = { '/use': USE, '/text': TEXT, '/live': LIVE, '/preview': PREVIEW, '/blocks/form': BLOCK, '/blocks/form-leaves': BLOCK, '/blocks/form-loses-fit': BLOCK };

let server;
let base;
let browser;
let unavailable = '';
before(async () => {
  server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    // The check of a block page knows it by its path alone, so there the path names what is wrong
    const wrong = url.searchParams.get('wrong') ?? url.pathname.match(/^\/blocks\/form-(.+)$/)?.[1] ?? '';
    const html = PAGES[url.pathname] ?? page('<main><p>Nothing to use here</p></main>', '', '');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html.replace('const wrong = ""', `const wrong = ${JSON.stringify(wrong)}`));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  ({ browser, unavailable } = await launchChromium());
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

/** Asserts that `issues` has one matching each pattern */
const reports = (issues, ...patterns) => {
  for (const pattern of patterns) assert.ok(issues.some((issue) => pattern.test(issue)), `nothing matches ${pattern}:\n${issues.join('\n') || '(no issues)'}`);
};

test('a page without a copy button, an editor or a preview has nothing to check', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  for (const check of [refusedCopy, secondCopy, newTabClicks, searchFails, emptiedDraft, failingSnippet, macShortcuts, deepText, previewForm]) {
    assert.deepEqual(await check(browser, base, '/other'), [], check.name);
  }
});

test('copy: a refused copy that throws, is silent or reads as copied is reported, and a second one whose "Copied" ends early', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await refusedCopy(browser, base, '/use'), []);
  assert.deepEqual(await secondCopy(browser, base, '/use'), []);
  reports(await refusedCopy(browser, base, '/use?wrong=copy-throws'), /"Copy" throws when the browser refuses the copy/, /"Copy" says nothing when the browser refuses the copy/);
  reports(await refusedCopy(browser, base, '/use?wrong=copy-silent'), /"Copy" says nothing when the browser refuses the copy/);
  reports(await refusedCopy(browser, base, '/use?wrong=copy-lies'), /"Copy" says "Code copied" though the browser refused the copy/);
  reports(await secondCopy(browser, base, '/use?wrong=copy-forgets'), /"Copy" pressed again says "Copied" for \d+ms, not the \d+ms of one press/);
});

test('new-tab: a link that scrolls by script leaves a click with a key held down to the browser', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await newTabClicks(browser, base, '/use'), []);
  assert.deepEqual(await newTabClicks(browser, base, '/use?wrong=keeps-clicks'), ['new-tab: Ctrl, Cmd, Shift, Alt held down on "There" does not open it as the browser would']);
});

test('search-offline: a search whose index does not load says so on the screen and in its status line', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await searchFails(browser, base, '/use'), []);
  assert.deepEqual(await searchFails(browser, base, '/use?wrong=search-silent'), ['search-offline: the search dialog shows that its index could not be loaded, and its status line is empty']);
  assert.deepEqual(await searchFails(browser, base, '/use?wrong=search-hangs'), ['search-offline: the search dialog does not say that its index could not be loaded']);
});

test('draft: an emptied draft that comes back as the sample is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await emptiedDraft(browser, base, '/text'), []);
  reports(await emptiedDraft(browser, base, '/text?wrong=draft-back'), /comes back after a reload with 10 characters it did not hold \("The sample/);
});

test('mac-keys: an editor that names Ctrl on a Mac, takes it, or does not take Cmd is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await macShortcuts(browser, base, '/text'), []);
  reports(await macShortcuts(browser, base, '/text?wrong=mac-names'), /name Ctrl: Link \(Ctrl\+K\)/);
  reports(await macShortcuts(browser, base, '/text?wrong=mac-takes-ctrl'), /on a Mac Ctrl\+K, which belongs to the text field/);
  reports(await macShortcuts(browser, base, '/text?wrong=mac-no-cmd'), /on a Mac Cmd\+K makes no link/);
  reports(await macShortcuts(browser, base, '/text?wrong=mac-undo'), /the dialog before the draft is replaced names Ctrl\+Z/);
});

test('deep-text: text nested 5,000 levels deep that takes the page away, throws, or cannot be downloaded is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await deepText(browser, base, '/text'), []);
  reports(await deepText(browser, base, '/text?wrong=deep-gone'), /nested emphasis marks on the HTML output take the whole editor away/);
  reports(await deepText(browser, base, '/text?wrong=deep-throws'), /nested emphasis marks on the HTML output throw/);
  reports(await deepText(browser, base, '/text?wrong=download-throws'), /"Download \.html" throws for 5,000 nested emphasis marks/);
});

test('snippet: one that fails without a message still leaves a notice, the editor and Reset', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  const [boom, noMessage, emptyText] = FAILING_SNIPPETS;
  assert.deepEqual(await failingSnippet(browser, base, '/live'), []);
  reports(await failingSnippet(browser, base, '/live?wrong=snippet-gone', [noMessage]), /`throw new Error\(\);` takes the editor away with the whole page/);
  reports(await failingSnippet(browser, base, '/live?wrong=snippet-silent', [emptyText]), /nothing says that `throw '';` failed/);
  reports(await failingSnippet(browser, base, '/live?wrong=reset-dead', [boom]), /after a reload with `throw new Error\("boom"\);` Reset does not bring the first snippet back/);
});

test('preview-form: a form that leaves the preview, or a preview that stops fitting after it, is reported', async (t) => {
  if (skipWithoutChromium(t, unavailable)) return;
  assert.deepEqual(await previewForm(browser, base, '/blocks/form'), []);
  reports(await previewForm(browser, base, '/blocks/form-leaves'), /sending the block's form loads \/subscribe\?email= into its preview/);
  reports(await previewForm(browser, base, '/blocks/form-loses-fit'), /the 390px width no longer fits the preview to the block/);
});
