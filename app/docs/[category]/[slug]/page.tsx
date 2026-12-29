import { DocsPageContent } from "../../DocsPageContent";
import React from "react";
import { Metadata } from "next";
import { docsSections } from "../../docsSections";
import { notFound } from "next/navigation";
import { promises as fs } from 'fs';
import path from 'path';
import { parseFrontmatter } from "../../../../lib/docs/frontmatter";
import { docPageDates } from "../../../../lib/docs/gitDate";
import { expandDocIncludes, isMissingFileError } from "../../../../lib/docs/includes.mjs";
import { packageMarkdownBody } from "../../../../lib/docs/pageMarkdown";
import { pagePropsTables } from "../../../../lib/docs/propsTables";
import type { ChangelogView, DocPageFrontmatter, DocsPage } from "../../types";
import { latestChangelogMarkdown, minorLink, splitChangelog } from "../../../../lib/docs/changelog";
import { MovedReleaseRedirect } from "../../MovedReleaseRedirect";
import { JsonLd } from "../../../components/JsonLd";
import { docsPageGraph, SITE_URL } from "../../../../lib/seo/structuredData";
import { faqEntries } from "../../../../lib/seo/faq";
import { BASE_OPEN_GRAPH } from "../../../constants";

interface DocsPageProps {
  params: Promise<{ category: string, slug: string }>
}

// Otherwise the page is rendered, and its file read, on every request.
export function generateStaticParams(): { category: string, slug: string }[] {
  return docsSections.flatMap(section =>
    section.pages.map(page => ({ category: section.slug, slug: page.slug }))
  );
}

export async function generateMetadata({params}: DocsPageProps): Promise<Metadata> {
  const {category, slug} = await params
  const docsCategory = docsSections.find(c => c.slug === category);
  const docsPage = docsCategory?.pages.find(page => page.slug === slug);

  const pageName = docsPage?.name || slug;
  // The page's name first, within Google's cut of about 60 characters. The fallback keeps a raw slug out of results.
  const title = docsPage?.seoTitle
    ?? (docsPage?.componentKey
      ? `${pageName} Component for React + Tailwind CSS | VaneUI`
      : `${pageName} | VaneUI`);
  const description = docsPage?.description
    ?? docsCategory?.description
    ?? `${pageName} documentation for VaneUI, a React component library built on Tailwind CSS v4.`;

  const url = `/docs/${category}/${slug}`;

  // A date that is not known is left out. Only for a known page, so no other slug reaches the file system or git.
  const dates = docsCategory && docsPage ? docPageDates(docsCategory.slug, docsPage) : {};
  const publishedTime = dates.published?.toISOString();
  const modifiedTime = dates.modified?.toISOString();

  // Without these every docs page takes the homepage's card. opengraph-image.tsx supplies the og:image.
  return {
    title,
    description,
    alternates: {
      canonical: url,
      types: { 'text/markdown': `${url}.md` },
    },
    openGraph: {
      ...BASE_OPEN_GRAPH,
      type: 'article',
      url,
      title,
      description,
      publishedTime,
      modifiedTime,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

async function readIfExists(filePath: string): Promise<string | null> {
  try {
    return await fs.readFile(filePath, 'utf8');
  } catch (error: unknown) {
    if (isMissingFileError(error)) return null;
    throw error;
  }
}

/** From cwd: the bundler rewrites import.meta.url into .next, so require.resolve fails at build time. */
async function readPackageMd(packageMdPath: string): Promise<string | null> {
  const file = path.join(process.cwd(), 'node_modules', packageMdPath);
  const raw = await readIfExists(file);
  if (raw === null) {
    console.error(`Could not read package markdown from ${file}`);
    return null;
  }
  // Drops the file's own H1 (DocsPageContent renders the title) and an empty Unreleased section
  return packageMarkdownBody(raw);
}

export default async function Page({params}: DocsPageProps) {
  const {category, slug} = await params

  const docsSection = docsSections.find(c => c.slug === category);

  if (!docsSection)
    return notFound();

  const docsPage = docsSection.pages.find(page => page.slug === slug);

  if (!docsPage) {
    return notFound();
  }

  let md = "";
  let frontmatter: DocPageFrontmatter | undefined;
  let changelog: ChangelogView | undefined;
  let olderMinorSlugs: string[] = [];

  // Includes are expanded before anything reads the text, so the table of contents and the demos cover them.
  const componentMdPath = path.join(
    process.cwd(),
    'app/docs/data',
    docsSection.slug,
    `${docsPage.slug}.md`,
  );
  const componentMd = await readIfExists(componentMdPath);

  if (componentMd !== null) {
    const parsed = parseFrontmatter(expandDocIncludes(componentMd, componentMdPath));
    md = parsed.body;
    frontmatter = parsed.frontmatter as DocPageFrontmatter;
  } else if (docsPage.packageMdPath) {
    // The changelog shows its newest minor version; each older one has a page of its own.
    const parts = splitChangelog((await readPackageMd(docsPage.packageMdPath)) ?? "");
    const base = `/docs/${docsSection.slug}/${docsPage.slug}`;
    md = latestChangelogMarkdown(parts);
    changelog = { kind: 'latest', older: parts.minors.slice(1).map(minor => minorLink(minor, base)) };
    olderMinorSlugs = parts.minors.slice(1).map(minor => minor.slug);
  } else if (docsPage.mdPath) {
    // Path 2: legacy markdown guide referenced by mdPath.
    const filePath = path.join(process.cwd(), './app/docs/data/', docsSection.slug, docsPage.mdPath);
    let raw: string | null = null;
    try {
      raw = await fs.readFile(filePath, 'utf8');
    } catch (error) {
      console.error(`Error reading markdown file: ${docsPage.mdPath}`, error);
    }
    // Outside the try: a broken include must fail the build, not render an empty page
    if (raw !== null) {
      const parsed = parseFrontmatter(expandDocIncludes(raw, filePath));
      md = parsed.body;
      frontmatter = parsed.frontmatter as DocPageFrontmatter;
    }
  }

  // The props table reads its `componentKey` from the page, which may get it from the frontmatter.
  const enrichedPage: DocsPage = {
    ...docsPage,
    frontmatter,
    componentKey: docsPage.componentKey
      ?? (frontmatter?.componentKey as DocsPage['componentKey'] | undefined),
    // One table per component or part the page lists, else one for its componentKey
    propsTables: pagePropsTables(docsPage, frontmatter),
  };

  const dates = docPageDates(docsSection.slug, docsPage);
  const structuredData = docsPageGraph({
    category: docsSection.slug,
    slug: docsPage.slug,
    pageName: docsPage.name,
    description: docsPage.description,
    articleSection: docsSection.name,
    // The page's own social card (the co-located opengraph-image route, image id "card")
    image: `${SITE_URL}/docs/${docsSection.slug}/${docsPage.slug}/opengraph-image/card`,
    datePublished: dates.published?.toISOString(),
    dateModified: dates.modified?.toISOString(),
    // The page's "Frequently asked questions" section, as an FAQPage node
    faq: faqEntries(md),
  });

  return (
    <>
      <JsonLd data={structuredData} />
      <DocsPageContent
        pageData={enrichedPage}
        section={docsSection}
        md={md}
        changelog={changelog}
      />
      {changelog?.kind === 'latest' && (
        <MovedReleaseRedirect base={`/docs/${docsSection.slug}/${docsPage.slug}`} olderSlugs={olderMinorSlugs}/>
      )}
    </>
  );
}
