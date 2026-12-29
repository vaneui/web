/** RFC 9116: where to report a security problem in VaneUI or on vaneui.com. */

import { PRODUCT } from '../../app/constants';
import { SITE_URL } from '../seo/structuredData';

/** The security policy of the VaneUI organization on GitHub */
export const SECURITY_POLICY_URL = 'https://github.com/vaneui/.github/blob/main/SECURITY.md';

/** RFC 9116 asks for less than a year, and every deploy moves the date forward. */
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
