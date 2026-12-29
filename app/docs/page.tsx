import type { Metadata } from 'next';
import DocsIndex from './DocsIndex';
import { BASE_OPEN_GRAPH } from '../constants';
import { docsSections } from './docsSections';
import { JsonLd } from '../components/JsonLd';
import { docsIndexGraph, SITE_URL } from '../../lib/seo/structuredData';

// A server component, so it has its own metadata; the root layout's called it a copy of the homepage.
const title = 'Documentation: React Components for Tailwind CSS v4 | VaneUI';
const description =
  'VaneUI documentation: installation, 40+ React components, layout, typography and theming guides for Tailwind CSS v4, each with live examples and a props table.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/docs',
  },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    type: 'website',
    url: '/docs',
    title,
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
};

// Every docs page in sidebar order, for the hub's machine-readable list
const pages = docsSections.flatMap(section =>
  section.pages.map(page => ({ name: page.name, url: `${SITE_URL}/docs/${section.slug}/${page.slug}` })),
);

export default function DocsPage() {
  return (
    <>
      <JsonLd data={docsIndexGraph({ name: 'VaneUI documentation', description, pages })}/>
      <DocsIndex />
    </>
  );
}
