// untilHydrated (scripts/interaction-audit.mjs) waits until React has hydrated the one control a
// check is about to press. A locator that matches no element, or several, is a wrong selector, not
// a slow page: on the Menu page the sidebar check's locator matched the docs menu button and a
// demo's button named "Menu", Playwright's strict mode threw, and the audit reported "React did not
// hydrate the control within 30s".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { untilHydrated } from '../interaction-audit.mjs';

// What a Playwright locator prints as (String(locator))
const SELECTOR = "getByRole('button', { name: 'Menu', exact: true })";

/**
 * A Playwright locator that matches `count` elements. Its evaluate fails as Playwright's does then:
 * a strict mode violation for several, a timeout for none; for one it runs, and fails as the
 * page's wait does when React never hydrates the control.
 */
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
