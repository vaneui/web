import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocsPageContent } from "../../../DocsPageContent";
import { JsonLd } from "../../../../components/JsonLd";
import { BASE_OPEN_GRAPH } from "../../../../constants";
import { docsPageGraph, SITE_URL } from "../../../../../lib/seo/structuredData";
import { minorPageText } from "../../../../../lib/docs/changelog";
import { findMinorPage, minorParams, packageNameOf, type MinorParams } from "../../../../../lib/docs/changelogPages";

// One page per older minor version of the changelog (/docs/reference/changelog/1-7). The newest
// minor stays on the changelog page; when a new minor ships, the one before it moves here.

interface MinorPageProps {
  params: Promise<MinorParams>;
}

export const dynamicParams = false;

export function generateStaticParams(): MinorParams[] {
  return minorParams();
}

/** First and last release dates of the minor, for the article dates */
function dates(releases: { date?: string }[]) {
  const known = releases.map(r => r.date).filter((d): d is string => Boolean(d)).map(d => new Date(`${d}T00:00:00Z`));
  return { published: known[known.length - 1], modified: known[0] };
}

export async function generateMetadata({ params }: MinorPageProps): Promise<Metadata> {
  const found = findMinorPage(await params);
  if (!found) return {};
  const text = minorPageText(found.minor, packageNameOf(found.page));
  const { published, modified } = dates(found.minor.releases);
  return {
    title: text.seoTitle,
    description: text.description,
    alternates: { canonical: found.path },
    openGraph: {
      ...BASE_OPEN_GRAPH,
      type: 'article',
      url: found.path,
      title: text.seoTitle,
      description: text.description,
      publishedTime: published?.toISOString(),
      modifiedTime: modified?.toISOString(),
    },
    twitter: { card: 'summary_large_image', title: text.seoTitle, description: text.description },
  };
}

export default async function Page({ params }: MinorPageProps) {
  const resolved = await params;
  const found = findMinorPage(resolved);
  if (!found) return notFound();

  const text = minorPageText(found.minor, packageNameOf(found.page));
  const { published, modified } = dates(found.minor.releases);
  const structuredData = docsPageGraph({
    category: found.section.slug,
    slug: `${found.page.slug}/${found.minor.slug}`,
    pageName: text.name,
    description: text.description,
    articleSection: found.section.name,
    image: `${SITE_URL}${found.path}/opengraph-image/card`,
    datePublished: published?.toISOString(),
    dateModified: modified?.toISOString(),
    parents: [{ name: found.page.name, path: found.base }],
  });

  return (
    <>
      <JsonLd data={structuredData}/>
      <DocsPageContent
        pageData={{ ...found.page, name: text.name, description: text.description }}
        section={found.section}
        md={found.minor.md + '\n'}
        changelog={{ kind: 'minor', newer: found.newer, older: found.older }}
      />
    </>
  );
}
