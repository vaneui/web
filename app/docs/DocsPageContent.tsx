import React from 'react';
import {
  Col, Text, Title, PageTitle, Container, Divider,
  ThemeProvider, Row, Grid3,
} from '@vaneui/ui';
import { DocsPageProps } from './types';
import { toHtmlId, extractMarkdownHeadings } from "../utils/stringUtils";
import { DocsMarkdown } from "./DocsMarkdown";
import { OnThisPage } from './OnThisPage';
import { MetaStrip } from './MetaStrip';
import { DocsPropsTable } from './DocsPropsTable';
import { propsTableTitle } from '../../lib/docs/propsTables';
import Link from "next/link";
import { docsSections } from "./docsSections";
import { Eyebrow } from "../landing/frame";
import { DocsTile } from "./DocsTile";
import { pageDrawing } from "../blueprint/PageDrawing";
import { ChangelogEarlierVersions, ChangelogPager } from "./ChangelogVersions";

/** A release heading in the changelog: `1.8.5` */
const RELEASE_TITLE = /^\d+\.\d+\.\d+$/;

// Server component: the shell renders on the server; demos and OnThisPage hydrate as client islands
export function DocsPageContent(
  {
    pageData,
    section,
    md,
    changelog,
  }: DocsPageProps) {

  const pageTitle = pageData.name;
  const pageTitleId = toHtmlId(pageTitle);

  // One props table per component or part the page documents (Menu, MenuItem and MenuLabel on Menu)
  const propsTables = (pageData.propsTables ?? []).map(table => {
    const title = propsTableTitle(table);
    return { title, id: toHtmlId(title), node: table.node };
  });

  // The changelog lists its releases, not the Added / Changed / Fixed under each of them
  const headings = md && md.trim() ? extractMarkdownHeadings(md) : [];
  const markdownSections = changelog
    ? headings.filter(h => h.level === 1 && RELEASE_TITLE.test(h.title))
    : headings;
  const earlierVersions = changelog?.kind === 'latest' && changelog.older.length > 0
    ? { title: 'Earlier versions', id: 'earlier-versions' }
    : null;

  // Sections for OnThisPage; computed inline because server components don't re-render
  const sections: Array<{ title: string; id: string; level: number }> = [
    { title: pageTitle, id: pageTitleId, level: 0 },
    ...markdownSections.map(h => ({ title: h.title, id: h.id, level: h.level })),
    ...(earlierVersions ? [{ ...earlierVersions, level: 1 }] : []),
    ...propsTables.map(table => ({ title: table.title, id: table.id, level: 0 })),
  ];

  const drawing = pageDrawing(pageData.slug, pageTitle);

  const titleClasses = "after:content-['#'] after:invisible hover:after:visible after:ml-2 after:opacity-25";

  // Same `[02]` index the sidebar shows next to this category
  const sectionIndex = String(docsSections.findIndex(s => s.slug === section.slug) + 1).padStart(2, '0');

  return (
    <ThemeProvider
      themeDefaults={{
        code: { secondary: true },
        // Tight headline tracking, as on the landing (PageTitle already has it)
        sectionTitle: { trackingTight: true },
      }}
      extraClasses={{
        // Anchor "#" on the page H1; markdown headings get theirs from CustomMdHeading
        pageTitle: {
          md: titleClasses,
        },
      }}>
      <Container>
        <Row xl relative itemsStart wFull>
          {/* Main Content */}
          <Col flex1 minW0>
            <Col>
              <Eyebrow index={sectionIndex}>{section.name}</Eyebrow>
              <PageTitle>
                <Link href={`#${pageTitleId}`} id={pageTitleId}>{pageTitle}</Link>
              </PageTitle>
              <Text secondary>{pageData.description}</Text>
              {/* The @vaneui/ui release the component first shipped in, from the page's frontmatter */}
              {pageData.frontmatter?.since && (
                <Text sm secondary tabularNums>Since {pageData.frontmatter.since}</Text>
              )}
              {pageData.frontmatter && (
                <MetaStrip
                  frontmatter={pageData.frontmatter}
                  slug={pageData.slug}
                  category={section.slug}
                />
              )}
            </Col>

            {/* A component page opens with a drawing of the component, its sizes marked */}
            {drawing ?? <Divider />}

            {md !== "" && md !== undefined &&
              <DocsMarkdown md={md} slug={pageData.slug} />
            }

            {earlierVersions && changelog?.kind === 'latest' && (
              <ChangelogEarlierVersions {...earlierVersions} versions={changelog.older}/>
            )}

            {changelog?.kind === 'minor' && (
              <ChangelogPager index={sectionIndex} newer={changelog.newer} older={changelog.older}/>
            )}

            {/* Auto-generated props tables; common layout categories collapse into a <details>.
                Each heading is an h2 like the markdown sections, so it doesn't nest under the last one */}
            {propsTables.map(table => (
              <Col wFull id={table.id} key={table.id}>
                <Title xl as="h2" className={titleClasses}>
                  <Link href={`#${table.id}`}>{table.title}</Link>
                </Title>
                <DocsPropsTable node={table.node} title={table.title} />
              </Col>
            ))}

            {/* Sibling pages: internal links for crawlers and readers, same tiles as the docs index */}
            {section.pages.length > 1 && (
              <Col lg wFull as="nav" aria-label={`More in ${section.name}`}>
                <Divider/>
                <Eyebrow index={sectionIndex}>More in {section.name}</Eyebrow>
                {/* Tiles at least 9rem wide: two across on a phone, one at 320px, where a name like
                    SegmentedControl does not fit half the width */}
                <Grid3 divided autoFit style={{ '--grid-min': '9rem' } as React.CSSProperties}>
                  {section.pages
                    // An older minor's page links back to the changelog too
                    .filter(p => p.slug !== pageData.slug || changelog?.kind === 'minor')
                    .map(p => (
                      <DocsTile key={p.slug} href={`/docs/${section.slug}/${p.slug}`} name={p.name}/>
                    ))}
                </Grid3>
              </Col>
            )}
          </Col>

          {/* On This Page Navigation */}
          <Col sticky tabletHide noShrink className="styled-scrollbar top-26 w-52 max-h-[calc(100dvh-8.5rem)]">
            <OnThisPage sections={sections} />
          </Col>
        </Row>
      </Container>
    </ThemeProvider>
  );
}
