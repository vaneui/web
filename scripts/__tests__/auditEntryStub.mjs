// Stands in for Playwright when audit-entry.test.mjs runs an audit script as the entry point
// (`node --import ./auditEntryStub.mjs scripts/audit-site.mjs ...`). Loaded with --import, it
// points the script's own `playwright` import at this file. Its chromium.launch() is called where
// the script would start the browser, while the script is still running as the entry point, as it
// is during the interaction pass: it runs the all-tokens check there, through runCheck with a 5s
// limit as auditInteractions runs it, on a stub browser whose one page holds the all-tokens list and
// no search field, prints the issues after ENTRY_MARK and ends the process. No browser starts.
// Not a test file itself: `npm test` runs `*.test.mjs` only.
import { registerHooks } from 'node:module';

/** The line the issues follow on stdout */
export const ENTRY_MARK = 'all-tokens check: ';

const scripts = new Set(['../audit-site.mjs', '../interaction-audit.mjs'].map((file) => new URL(file, import.meta.url).href));
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'playwright' && scripts.has(context.parentURL)) return { url: import.meta.url, shortCircuit: true };
    return nextResolve(specifier, context);
  },
});

/**
 * An object whose methods resolve to nothing, but for the ones given (and no `then`, so awaiting it
 * gives the object)
 * @param {Record<string, unknown>} methods
 */
const stub = (methods) => new Proxy(methods, { get: (target, key) => (key in target ? target[key] : key === 'then' ? undefined : async () => {}) });

/** A locator that finds the all-tokens list and nothing inside or outside it */
const locator = (selector) => stub({
  count: async () => (selector === '[data-reference="all-tokens"]' ? 1 : 0),
  locator: () => locator(''),
  first: () => locator(''),
});

function stubBrowser() {
  const contexts = new Set();
  const browser = stub({
    contexts: () => [...contexts],
    async newContext() {
      const context = stub({
        async newPage() {
          return stub({ context: () => context, locator, on() {} });
        },
        async close() {
          contexts.delete(context);
        },
      });
      contexts.add(context);
      return context;
    },
  });
  return browser;
}

export const chromium = {
  async launch() {
    // When interaction-audit.mjs is the entry point, this import waits for its entry code as the
    // check's own import of audit-site.mjs does (audit-site.mjs imports it), so it gets 5s too
    const audit = await Promise.race([import('../interaction-audit.mjs'), new Promise((resolve) => setTimeout(resolve, 5_000))]);
    const browser = stubBrowser();
    const issues = audit
      ? await audit.runCheck(browser, 'all-tokens', () => audit.allTokensSearch(browser, 'http://stub.invalid', '/all-tokens'), 5_000)
      : ['all-tokens: the check could not run: interaction-audit.mjs, imported while node runs it as the entry point, did not load in 5s'];
    process.stdout.write(`${ENTRY_MARK}${JSON.stringify(issues)}\n`);
    process.exit(0);
  },
};
