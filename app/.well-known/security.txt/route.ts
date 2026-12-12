import { securityTxt } from '../../../lib/security/securityTxt';

// Built once per deploy, which also renews its Expires date
export const dynamic = 'force-static';

export function GET() {
  return new Response(securityTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
