/**
 * /.well-known/security.txt (RFC 9116): where to report a security problem in VaneUI or on
 * vaneui.com. It points at the contact address and at the organization's security policy,
 * which covers every repository and the site.
 */

import { PRODUCT } from '../../app/constants';
import { SITE_URL } from '../seo/structuredData';

/** The security policy of the VaneUI organization on GitHub */
export const SECURITY_POLICY_URL = 'https://github.com/vaneui/.github/blob/main/SECURITY.md';

/**
 * RFC 9116 asks for an expiry date less than a year ahead. The file is built at deploy time,
 * so every deploy moves the date forward, and the site deploys far more often than this.
 */
const EXPIRES_AFTER_DAYS = 300;

/** The file's text, with `Expires` counted from `now` */
export function securityTxt(now: Date = new Date()): string {
  const expires = new Date(now.getTime() + EXPIRES_AFTER_DAYS * 24 * 60 * 60 * 1000);
  return [
    `Contact: mailto:${PRODUCT.email}`,
    `Expires: ${expires.toISOString().replace(/\.\d{3}Z$/, 'Z')}`,
    'Preferred-Languages: en',
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    `Policy: ${SECURITY_POLICY_URL}`,
    '',
  ].join('\n');
}
