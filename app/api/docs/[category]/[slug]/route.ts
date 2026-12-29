import { NextRequest } from 'next/server';
import { docsSectionsMeta } from '../../../../docs/docsMetadata';
import { findDocsPage, renderPageMarkdown } from '../../../../../lib/docs/renderPageMarkdown';

// Public at /docs/<category>/<slug>.md by a rewrite. All are rendered at build time, so a partial is never served.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams(): { category: string; slug: string }[] {
  return docsSectionsMeta.flatMap((section) =>
    section.pages.map((page) => ({ category: section.slug, slug: page.slug })),
  );
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ category: string; slug: string }> }
) {
  const { category, slug } = await params;
  const found = findDocsPage(category, slug);
  if (!found) {
    return new Response('Not found', { status: 404 });
  }

  // A broken include throws, which fails the build.
  return new Response(renderPageMarkdown(process.cwd(), found.section, found.page), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      // For the page URL, which can answer with this body. Also in next.config.mjs, whose Vary the host may replace.
      Vary: 'Accept',
    },
  });
}
