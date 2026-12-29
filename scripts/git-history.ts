// Vercel clones shallow, and docs pages take their dates from the commits. Never fails the build.
import { ensureFullHistory } from '../lib/docs/gitDate';

const result = ensureFullHistory();
if (result === 'unshallowed') console.log('Fetched the full git history for page dates.');
if (result === 'shallow') console.log('Git history is shallow: page dates are left out of the sitemap and article metadata.');
