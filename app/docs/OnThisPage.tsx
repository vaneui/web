'use client'

import React, { useEffect, useState, useRef } from 'react';
import { Col, NavLink, Text } from '@vaneui/ui';

/**
 * The anchor of a TOC entry. NavLink marks an `active` link `aria-current="page"`, but the entry in
 * view is a location in this page: "page" belongs to the sidebar link, so it becomes "location".
 */
export const TocAnchor = React.forwardRef<HTMLAnchorElement, React.ComponentPropsWithoutRef<'a'>>(
  function TocAnchor(props, ref) {
    return <a ref={ref} {...props} aria-current={props['aria-current'] ? 'location' : undefined}/>;
  },
);

const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex]';

interface OnThisPageProps {
  sections: Array<{
    title: string;
    id: string;
    level: number;
  }>;
}

export function OnThisPage({sections}: OnThisPageProps) {
  // Empty on the server and first client render; the observer's first callback marks the visible section
  const [activeSection, setActiveSection] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const isClickNavigating = useRef(false);

  useEffect(() => {
    const observerOptions = {
      rootMargin: '-10% 0px -70% 0px',
      threshold: 0
    };

    const handleIntersection = (entries: IntersectionObserverEntry[]) => {
      // Don't update active section if we're in the middle of click navigation
      if (isClickNavigating.current) return;

      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersection, observerOptions);

    sections.forEach(section => {
      const element = document.getElementById(section.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [sections]);

  // Only scroll navigation when activeSection changes from scroll (not clicks)
  useEffect(() => {
    if (activeSection && containerRef.current) {
      const activeIndex = sections.findIndex(section => section.id === activeSection);
      if (activeIndex >= 0) {
        const linkElements = containerRef.current.querySelectorAll('a');
        const activeLink = linkElements[activeIndex];

        // Only auto-scroll the navigation if the active link is not visible
        if (activeLink && containerRef.current.scrollHeight > containerRef.current.clientHeight) {
          const containerRect = containerRef.current.getBoundingClientRect();
          const linkRect = activeLink.getBoundingClientRect();

          // Check if element is outside the visible area
          const isAbove = linkRect.top < containerRect.top;
          const isBelow = linkRect.bottom > containerRect.bottom;

          // Only scroll if the element is actually out of view
          if (isAbove || isBelow) {
            const containerHeight = containerRef.current.clientHeight;
            const linkTop = activeLink.offsetTop;
            const linkHeight = activeLink.clientHeight;

            const scrollTop = linkTop - (containerHeight / 2) + (linkHeight / 2);

            containerRef.current.scrollTo({
              top: Math.max(0, scrollTop),
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
            });
          }
        }
      }
    }
  }, [activeSection, sections]);

  const handleClick = (sectionId: string) => {
    // Set active section immediately on click
    setActiveSection(sectionId);

    // Disable observer during navigation
    isClickNavigating.current = true;

    // Scroll to the section instantly
    const element = document.getElementById(sectionId);
    if (element) {
      // The scroll padding on <html> (landing.css) stops it below the sticky header
      element.scrollIntoView({behavior: 'auto', block: 'start'});
      window.history.pushState(null, '', `#${sectionId}`);
      // The click is not a native jump to the anchor, so move focus as one would: the next Tab
      // goes into the section, and a screen reader reads its heading. A heading's id sits on its
      // own anchor link; a props table's on the box around its heading link.
      const target = element.matches(FOCUSABLE) ? element : element.querySelector<HTMLElement>(`a[href="#${CSS.escape(sectionId)}"]`) ?? element;
      if (!target.matches(FOCUSABLE)) target.setAttribute('tabindex', '-1');
      target.focus({preventScroll: true});

      // Re-enable observer after a short delay
      setTimeout(() => {
        isClickNavigating.current = false;
      }, 100); // Short delay since scroll is instant
    }
  };

  return (
    // The scroller clips at its padding edge, and the links fill its width: the padding makes room for
    // their focus ring (2px at a 2px offset), and the negative margin keeps them where they were. The
    // scroll padding does the same for a link that focus scrolls to the top or bottom edge
    // eslint-disable-next-line @vaneui/no-theme-classes -- p-1.5 with -m-1.5 is the focus ring room described above
    <Col ref={containerRef} overflowYAuto sm hFit className="lp-chrome -m-1.5 p-1.5 scroll-py-2">
      <Text xs fontMono uppercase trackingWider tertiary>On this page</Text>
      <Col noGap>
        {sections.map((section, index) => {
          const isActive = activeSection === section.id;
          return (
            <NavLink
              key={index}
              href={`#${section.id}`}
              tag={TocAnchor}
              active={isActive}
              xs ghost sharp noPadding secondary={!isActive} indicatorStart
              className={`py-1.5 ${
                section.level === 0 ? 'pl-3' :
                section.level === 1 ? 'pl-6' :
                section.level === 2 ? 'pl-9' :
                'pl-12'
              }`}
              onClick={(e: React.MouseEvent) => {
                e.preventDefault();
                handleClick(section.id);
              }}
            >
              {section.title}
            </NavLink>
          );
        })}
      </Col>
    </Col>
  );
}
