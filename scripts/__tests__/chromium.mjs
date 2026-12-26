// Chromium for the browser tests in this folder (keyboard-walk.test.mjs, sidebar-check.test.mjs,
// code-check.test.mjs):
// Playwright's Chromium (`npx playwright install chromium`), or CHROMIUM_PATH pointing at another
// Chromium binary. Not a test file itself: `npm test` runs `*.test.mjs` only.
//
// Without a Chromium a browser test is skipped with the reason on a local run, and fails in CI (the
// CI variable set, as GitHub Actions sets it): a skip there means the test never ran, which is how
// the keyboard walk's tests went unrun while the workflows installed Chromium after `npm test`
// (browser-tests-ci.test.mjs checks both).
import { chromium } from 'playwright';
import { browserWith } from '../interaction-audit.mjs';

/** Whether this is a CI run: the CI variable is set to anything but '', '0' or 'false' */
export function inCI(env = process.env) {
  return Boolean(env.CI) && !/^(0|false)$/i.test(env.CI.trim());
}

/**
 * Starts Chromium with the letters of a web font drawn one way on every machine (browserWith in
 * interaction-audit.mjs); never throws.
 * @param {'exact' | 'rounded'} [letters]
 * @returns {Promise<{ browser?: import('playwright').Browser, unavailable: string }>} the browser,
 *   or the reason it did not start
 */
export async function launchChromium(letters = 'exact') {
  try {
    return { browser: await chromium.launch(browserWith(letters)), unavailable: '' };
  } catch (error) {
    return { unavailable: `Chromium did not start (${String(error).split('\n')[0].slice(0, 200)}); run npx playwright install chromium or set CHROMIUM_PATH` };
  }
}

/**
 * The browser on a machine `rate` times as slow: all that a page opened with it does takes that much longer. A
 * check that passes a right page here waits on the page, and not on the clock.
 * @param {import('playwright').Browser} browser
 * @param {number} rate
 */
export function slowed(browser, rate) {
  const slow = async (page) => {
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate });
    return page;
  };
  return {
    newPage: async (options) => slow(await browser.newPage(options)),
    newContext: async (options) => {
      const context = await browser.newContext(options);
      const newPage = context.newPage.bind(context);
      context.newPage = async () => slow(await newPage());
      return context;
    },
  };
}

/**
 * The first line of a browser test: true when there is no Chromium and the test was skipped (it
 * must return then). In CI it throws instead, so the test fails.
 * @param {import('node:test').TestContext} t
 * @param {string} unavailable the reason from launchChromium, '' when Chromium started
 */
export function skipWithoutChromium(t, unavailable) {
  if (!unavailable) return false;
  if (inCI()) throw new Error(`${unavailable}. In CI the browser tests must run: install Chromium before npm test`);
  t.skip(unavailable);
  return true;
}
