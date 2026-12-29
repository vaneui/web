"use client";

import React, { useEffect, useRef } from 'react';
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

/** Scrolls the sidebar or the phone menu, never the page, so a page low in the list is in sight. */
function revealCurrent(root: HTMLElement) {
  const link = root.querySelector<HTMLElement>('[aria-current]:not([aria-current="false"])');
  if (!link) return;
  let box = link.parentElement;
  while (box && box !== document.body) {
    if (/(auto|scroll)/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) break;
    box = box.parentElement;
  }
  if (!box || box === document.body) return;
  const view = box.getBoundingClientRect();
  const rect = link.getBoundingClientRect();
  if (rect.top >= view.top && rect.bottom <= view.bottom) return;
  box.scrollTop += rect.top - view.top - (box.clientHeight - rect.height) / 2;
}

/** Sidebar: one `[01] Section` eyebrow per category, its pages hanging off a hairline track */
export function DocsNav({currentPath, onMenuItemClickAction}: { currentPath?: string, onMenuItemClickAction?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) revealCurrent(ref.current);
  }, [currentPath]);

  return (
    <Col ref={ref} lg className="lp-chrome">
      {docsSections.map((section, i) => (
        <Col sm key={section.slug}>
          <Eyebrow tight index={String(i + 1).padStart(2, '0')}>{section.name}</Eyebrow>
          <Col noGap>
            {section.pages.map(page => {
              const path = `/docs/${section.slug}/${page.slug}`;
              // A page's own pages light it up too, as `true`: "page" belongs to the page itself.
              const isPage = currentPath === path;
              const isActive = isPage || Boolean(currentPath?.startsWith(`${path}/`));
              return (
                <NavLink
                  key={page.slug} href={path} as={isPage || !isActive ? Link : SectionLink}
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
