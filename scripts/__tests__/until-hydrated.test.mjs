// No match, or several, is a wrong selector and not a slow page, so the message must say so.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { untilHydrated } from '../interaction-audit.mjs';

// What a Playwright locator prints as (String(locator))
const SELECTOR = "getByRole('button', { name: 'Menu', exact: true })";

/** It fails as Playwright's does: a strict mode violation for several, a timeout for none. */
function fakeLocator(count, { hydrated = true } = {}) {
  const page = { evaluate: async () => {}, waitForTimeout: async () => {} };
  const locator = {
    evaluated: 0,
    count: async () => count,
    async evaluate() {
      locator.evaluated++;
      if (count > 1) throw new Error(`locator.evaluate: Error: strict mode violation: ${SELECTOR} resolved to ${count} elements:`);
      if (count === 0) throw Object.assign(new Error(`locator.evaluate: Timeout 30000ms exceeded.\nCall log:\n  - waiting for ${SELECTOR}`), { name: 'TimeoutError' });
      if (!hydrated) throw new Error('timeout');
    },
    page: () => page,
    toString: () => SELECTOR,
  };
  return locator;
}

test('a locator that matches several elements is reported as that, not as a hydration timeout', async () => {
  await assert.rejects(untilHydrated(fakeLocator(2)), (error) => {
    assert.match(error.message, /\b2 elements match getByRole\('button', \{ name: 'Menu', exact: true \}\)/);
    assert.doesNotMatch(error.message, /hydrat/);
    return true;
  });
});

test('a locator that matches no element is reported as that, not as a hydration timeout', async () => {
  await assert.rejects(untilHydrated(fakeLocator(0)), (error) => {
    assert.match(error.message, /\bno element matches getByRole\('button', \{ name: 'Menu', exact: true \}\)/);
    assert.doesNotMatch(error.message, /hydrat/);
    return true;
  });
});

test('one control that React has hydrated is waited for and passes', async () => {
  const locator = fakeLocator(1);
  await untilHydrated(locator);
  assert.equal(locator.evaluated, 1);
});

test('one control that React never hydrates is still reported as not hydrated', async () => {
  await assert.rejects(untilHydrated(fakeLocator(1, { hydrated: false }), 50), /^Error: React did not hydrate the control within 0\.05s$/);
});
