import test from 'node:test';
import assert from 'node:assert/strict';
import { INTERACTION_PAGES, runCheck } from '../interaction-audit.mjs';

/** A browser with the contexts a check opens and closes, like Playwright's */
function fakeBrowser() {
  const contexts = new Set();
  return {
    contexts: () => [...contexts],
    open() {
      const context = { closed: false, async close() { this.closed = true; contexts.delete(this); } };
      contexts.add(context);
      return context;
    },
  };
}

test('the pages the audit opens include a block page whose long code collapses', () => {
  // 340 lines; the code check (code-check.test.mjs) skips a page whose code is short
  assert.ok(INTERACTION_PAGES.includes('/blocks/careers-page'), INTERACTION_PAGES.join(', '));
});

test('the pages the audit opens include both text editors and a block whose preview holds a form', () => {
  // The draft, snippet, mac-keys, deep-text and preview-form checks have nothing to do on the other pages
  for (const path of ['/tools/markdown-editor', '/playground', '/blocks/footer']) assert.ok(INTERACTION_PAGES.includes(path), `${path} is not in ${INTERACTION_PAGES.join(', ')}`);
});

test('a check returns its issues', async () => {
  const browser = fakeBrowser();
  assert.deepEqual(await runCheck(browser, 'copy', async () => ['copy: silent']), ['copy: silent']);
});

test('a check that throws is one issue, and its contexts are closed', async () => {
  const browser = fakeBrowser();
  const issues = await runCheck(browser, 'editor', async () => {
    browser.open();
    throw new Error('Target closed\nstack');
  });
  assert.deepEqual(issues, ['editor: the check could not run: Error: Target closed']);
  assert.equal(browser.contexts().length, 0);
});

test('a check that never finishes is reported and closed instead of holding the audit', async () => {
  const browser = fakeBrowser();
  const kept = browser.open();
  const started = Date.now();
  const issues = await runCheck(browser, 'keyboard', () => {
    browser.open();
    return new Promise(() => {});
  }, 50);
  assert.ok(Date.now() - started < 2_000);
  assert.deepEqual(issues, ['keyboard: the check could not run: Error: it did not finish in 0.05s']);
  // only the context the check opened is closed
  assert.deepEqual(browser.contexts(), [kept]);
  assert.equal(kept.closed, false);
});
