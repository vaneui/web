// The browser tests in this folder skip on a machine without Chromium, but never in CI: there a
// skip means they did not run, and the keyboard walk's tests skipped in every CI run while the
// workflows installed Chromium after `npm test`. Each browser test file runs here in a child
// process with a Chromium path that does not exist, once as CI (GitHub Actions sets CI=true) and
// once as a local run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inCI } from './chromium.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SELF = path.basename(fileURLToPath(import.meta.url));

/** Every test file in this folder that drives a browser: it imports Playwright or ./chromium.mjs */
const BROWSER_TESTS = fs.readdirSync(here)
  .filter((name) => name.endsWith('.test.mjs') && name !== SELF)
  .filter((name) => /^import .* from '(playwright|\.\/chromium\.mjs)';$/m.test(fs.readFileSync(path.join(here, name), 'utf8')));

/**
 * Runs one test file with Node's test runner, with no Chromium to start, and counts its results.
 * @param {string} file
 * @param {Record<string, string | undefined>} env variables to set (undefined: unset)
 */
function runWithoutChromium(t, file, env) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'no-chromium-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const childEnv = { ...process.env, ...env, CHROMIUM_PATH: path.join(dir, 'chrome') };
  // set by the test runner around this file; the child must run as a test runner of its own
  delete childEnv.NODE_TEST_CONTEXT;
  for (const [key, value] of Object.entries(childEnv)) if (value === undefined) delete childEnv[key];
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', path.join(here, file)], {
    env: childEnv,
    encoding: 'utf8',
    timeout: 120_000,
  });
  const count = (name) => Number(new RegExp(`^# ${name} (\\d+)$`, 'm').exec(result.stdout)?.[1]);
  return {
    status: result.status,
    tests: count('tests'),
    fail: count('fail'),
    skipped: count('skipped'),
    output: `${result.stdout}\n${result.stderr}`.slice(-4000),
  };
}

test('the browser test files are found', () => {
  assert.ok(BROWSER_TESTS.includes('keyboard-walk.test.mjs'), BROWSER_TESTS.join(', '));
  assert.ok(BROWSER_TESTS.includes('sidebar-check.test.mjs'), BROWSER_TESTS.join(', '));
});

test('CI is a CI variable set to anything but empty, 0 or false', () => {
  for (const value of ['true', '1', 'yes', 'TRUE']) assert.equal(inCI({ CI: value }), true, value);
  for (const value of [undefined, '', '0', 'false', 'False']) assert.equal(inCI({ CI: value }), false, String(value));
});

for (const file of BROWSER_TESTS) {
  test(`${file} fails in CI when Chromium does not start, instead of skipping`, { timeout: 150_000 }, (t) => {
    const run = runWithoutChromium(t, file, { CI: 'true' });
    assert.ok(run.tests > 0, `no tests counted\n${run.output}`);
    assert.equal(run.skipped, 0, `tests were skipped in CI\n${run.output}`);
    assert.equal(run.fail, run.tests, `not every test failed\n${run.output}`);
    assert.notEqual(run.status, 0);
    assert.match(run.output, /Chromium did not start/);
  });

  test(`${file} skips its tests on a machine without Chromium`, { timeout: 150_000 }, (t) => {
    const run = runWithoutChromium(t, file, { CI: undefined });
    assert.ok(run.tests > 0, `no tests counted\n${run.output}`);
    assert.equal(run.skipped, run.tests, `not every test was skipped\n${run.output}`);
    assert.equal(run.status, 0, run.output);
  });
}
