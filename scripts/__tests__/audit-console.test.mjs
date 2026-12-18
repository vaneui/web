import test from 'node:test';
import assert from 'node:assert/strict';
import { consoleIssue, unusedPreload } from '../audit-site.mjs';

test('a console warning or error is an issue, other messages are not', () => {
  assert.equal(consoleIssue('warning', 'Something  is\nwrong'), 'console warning: Something is wrong');
  assert.equal(consoleIssue('error', 'Hydration failed'), 'console error: Hydration failed');
  assert.equal(consoleIssue('log', 'hello'), null);
  assert.equal(consoleIssue('info', 'hello'), null);
});

test('a failed request is reported with its status, not as a console error', () => {
  assert.equal(consoleIssue('error', 'Failed to load resource: the server responded with a status of 404 (Not Found)'), null);
});

test('the URL of an unused preload is read from the browser warning', () => {
  const text = 'The resource http://127.0.0.1:3000/_next/static/chunks/abc.css was preloaded using link preload but not used within a few seconds from the window\'s load event. Please make sure it has an appropriate `as` value and it is preloaded intentionally.';
  assert.equal(unusedPreload(text), 'http://127.0.0.1:3000/_next/static/chunks/abc.css');
  assert.equal(unusedPreload('Some other warning'), null);
});
