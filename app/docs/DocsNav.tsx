"use client";

import React from 'react';
import { Col, NavLink } from '@vaneui/ui';
import { docsSections } from "./docsSections";
import Link from "next/link";
import { Eyebrow } from "../landing/frame";

/** A sidebar link to the page the current page sits under: NavLink's "page" becomes "true" */
const SectionLink = React.forwardRef<HTMLAnchorElement, React.ComponentPropsWithoutRef<typeof Link>>(
  function SectionLink(props, ref) {
    return <Link ref={ref} {...props} aria-current={props['aria-current'] ? 'true' : undefined}/>;
  },
);

/** Sidebar: one `[01] Section` eyebrow per category, its pages hanging off a hairline track */
export function DocsNav({currentPath, onMenuItemClickAction}: { currentPath?: string, onMenuItemClickAction?: () => void }) {
  return (
    <Col lg className="lp-chrome">
      {docsSections.map((section, i) => (
        <Col sm key={section.slug}>
          <Eyebrow tight index={String(i + 1).padStart(2, '0')}>{section.name}</Eyebrow>
          <Col noGap>
            {section.pages.map(page => {
              const path = `/docs/${section.slug}/${page.slug}`;
              // A page's own pages light it up too (an older version under Changelog), as the
              // current section: `aria-current="true"`, since "page" belongs to the page itself
              const isPage = currentPath === path;
              const isActive = isPage || Boolean(currentPath?.startsWith(`${path}/`));
              return (
                <NavLink
                  key={page.slug} href={path} tag={isPage || !isActive ? Link : SectionLink}
                  ghost sharp secondary={!isActive} active={isActive} indicatorStart
                  className="pl-4"
                  onClick={onMenuItemClickAction}
                >
                  {page.name}
                </NavLink>
              );
            })}
          </Col>
        </Col>
      ))}
    </Col>
  );
}
