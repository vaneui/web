// Not a test file. Without a Chromium a browser test is skipped with its reason, and in CI it fails.
import { chromium } from 'playwright';
import { browserWith } from '../interaction-audit.mjs';

/** Whether this is a CI run: the CI variable is set to anything but '', '0' or 'false' */
export function inCI(env = process.env) {
  return Boolean(env.CI) && !/^(0|false)$/i.test(env.CI.trim());
}

/**
 * Letters are drawn one way on every machine (browserWith in interaction-audit.mjs). Never throws.
 * @param {'exact' | 'rounded'} [letters]
 * @returns {Promise<{ browser?: import('playwright').Browser, unavailable: string }>} the browser, or the reason it did not start
 */
export async function launchChromium(letters = 'exact') {
  try {
    return { browser: await chromium.launch(browserWith(letters)), unavailable: '' };
  } catch (error) {
    return { unavailable: `Chromium did not start (${String(error).split('\n')[0].slice(0, 200)}); run npx playwright install chromium or set CHROMIUM_PATH` };
  }
}

/**
 * `rate` times as slow, so a check that passes here waits on the page and not on the clock.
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
 * The first line of a browser test, which must return when this is true. In CI it throws instead.
 * @param {import('node:test').TestContext} t
 * @param {string} unavailable the reason from launchChromium, '' when Chromium started
 */
export function skipWithoutChromium(t, unavailable) {
  if (!unavailable) return false;
  if (inCI()) throw new Error(`${unavailable}. In CI the browser tests must run: install Chromium before npm test`);
  t.skip(unavailable);
  return true;
}
