// The interaction pass runs inside an audit script that node runs as the entry point:
// `node scripts/audit-site.mjs` (npm run audit, CI, the hourly update) or `node
// scripts/interaction-audit.mjs` on its own. The all-tokens check imports audit-site.mjs for the
// token helpers, and an import of a module waits until the module's top level has run. A script
// that awaits its whole run at its top level (`await main()`) is still running its top level while
// the check runs, so the import waited for the audit, which waited for the check: the all-tokens
// check timed out at 120s in every audit run, and passed when a test called it.
//
// Each script runs here as the entry point with ./auditEntryStub.mjs in place of Playwright: where
// the script starts the browser, the stub runs the all-tokens check (through runCheck, with a 5s
// limit) on a stub page that holds the list and no search field. The check must get past its
// import and report that page. No browser starts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const STUB = new URL('./auditEntryStub.mjs', import.meta.url).href;
/** The stub's ENTRY_MARK (importing the stub here would set its hooks in this process too) */
const ENTRY_MARK = 'all-tokens check: ';

/**
 * Runs `script` as node's entry point with the stub, and returns what it printed
 * @param {string} script relative to this folder
 * @param {string[]} args
 */
function runEntry(script, args) {
  return new Promise((resolve, reject) => {
    // A Chromium path that does not exist: should the stub not be used, no real browser starts
    const child = spawn(process.execPath, ['--import', STUB, fileURLToPath(new URL(script, import.meta.url)), ...args], {
      env: { ...process.env, CHROMIUM_PATH: '/nonexistent/chromium' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    const timer = setTimeout(() => child.kill('SIGKILL'), 60_000);
    child.on('error', reject);
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      resolve({ code, signal, stdout, stderr });
    });
  });
}

const ENTRIES = [
  { script: '../audit-site.mjs', args: ['--checks', 'interaction', '--base', 'http://stub.invalid', '--only', '/all-tokens'] },
  { script: '../interaction-audit.mjs', args: ['--base', 'http://stub.invalid', '--only', '/all-tokens'] },
];

for (const { script, args } of ENTRIES) {
  test(`the all-tokens check gets past its import of audit-site.mjs when node runs ${script.slice(3)} as the entry point`, async () => {
    const { code, signal, stdout, stderr } = await runEntry(script, args);
    const said = `exit ${code ?? signal}\nstdout:\n${stdout}\nstderr:\n${stderr.slice(-1500)}`;
    const line = stdout.split('\n').find((l) => l.startsWith(ENTRY_MARK));
    assert.ok(line, `the script never reached the point where it starts the browser:\n${said}`);
    const issues = JSON.parse(line.slice(ENTRY_MARK.length));
    assert.ok(!issues.some((issue) => /could not run/.test(issue)), `the check did not finish: its import of audit-site.mjs waits for the script's own top level:\n${issues.join('\n')}`);
    assert.deepEqual(issues, ['all-tokens: no search field above the list'], said);
  });
}
