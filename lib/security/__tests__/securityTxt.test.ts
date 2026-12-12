// /.well-known/security.txt: the fields RFC 9116 requires, the contact address from
// app/constants.ts and an expiry less than a year after the build.
// Run with:
//   npx tsx --test lib/security/__tests__/securityTxt.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';

import { PRODUCT } from '../../../app/constants';
import { SECURITY_POLICY_URL, securityTxt } from '../securityTxt';

const NOW = new Date('2026-12-12T10:00:00.000Z');

/** The file as field name to values, in order */
function fields(text: string): Map<string, string[]> {
  const result = new Map<string, string[]>();
  for (const line of text.split('\n').filter(Boolean)) {
    const match = /^([A-Za-z-]+): (.+)$/.exec(line);
    assert.ok(match, `"${line}" is a "Field: value" line`);
    result.set(match[1], [...(result.get(match[1]) ?? []), match[2]]);
  }
  return result;
}

test('security.txt names the contact address as a mailto URI', () => {
  assert.deepEqual(fields(securityTxt(NOW)).get('Contact'), [`mailto:${PRODUCT.email}`]);
});

test('security.txt expires once, less than a year after the build', () => {
  const expires = fields(securityTxt(NOW)).get('Expires');
  assert.equal(expires?.length, 1);
  assert.match(expires![0], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  const days = (Date.parse(expires![0]) - NOW.getTime()) / (24 * 60 * 60 * 1000);
  assert.ok(days > 180 && days < 365, `expires ${days} days after the build`);
});

test('security.txt links its canonical URL and the security policy', () => {
  const parsed = fields(securityTxt(NOW));
  assert.deepEqual(parsed.get('Canonical'), ['https://vaneui.com/.well-known/security.txt']);
  assert.deepEqual(parsed.get('Policy'), [SECURITY_POLICY_URL]);
});

test('security.txt ends with a line break', () => {
  assert.ok(securityTxt(NOW).endsWith('\n'));
});
