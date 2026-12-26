'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Row, Container, Button, IconButton, Text, Menu, MenuItem, NavLink } from '@vaneui/ui';
import { MenuIcon } from 'lucide-react';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { DocsSearch } from '../components/search/DocsSearch';
import { NAV, PRODUCT, VERSION } from './content';
import { Crosshairs, FRAME, GitHubMark } from './frame';

/** The current nav item: the longest matching href, so the changelog doesn't also light up Documentation */
function useCurrentHref() {
  const pathname = usePathname() ?? '';
  return NAV
    .map(item => item.href)
    .filter(href => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}

/**
 * A nav cell's link. NavLink marks the `active` cell `aria-current="page"`, which is true only on
 * the page the cell links to; on a page inside its section (a docs page under Documentation) the
 * cell is the current section, `aria-current="true"`, and "page" stays with the sidebar link.
 */
const NavCellLink = React.forwardRef<HTMLAnchorElement, React.ComponentPropsWithoutRef<typeof Link>>(
  function NavCellLink(props, ref) {
    const pathname = usePathname();
    const current = props['aria-current'] && props.href !== pathname ? 'true' : props['aria-current'];
    return <Link ref={ref} {...props} aria-current={current}/>;
  },
);

/** The id of each page's main region: the target of the skip link */
export const MAIN_CONTENT_ID = 'main-content';

/** Site header, identical on every page so nothing shifts when moving between landing, docs and playground */
export function LandingHeader() {
  const current = useCurrentHref();
  const pathname = usePathname();
  return (
    <Row as="header" sticky primary borderB noGap justifyCenter className="lp-chrome top-0 z-40">
      {/* First Tab stop on every page: jumps past the header and, on docs, the sidebar. Parked above
          the viewport until the keyboard focuses it. */}
      <Button filled absolute href={`#${MAIN_CONTENT_ID}`}
              className="top-2 left-2 z-50 -translate-y-[200%] focus-visible:translate-y-0">
        Skip to content
      </Button>
      <Container xl row noGap borderX itemsStretch relative className={`${FRAME} h-14`}>
        <Crosshairs bottom/>
        {/* Brand cell: as wide as the docs sidebar, so on docs the nav starts at the content column */}
        <Row sm noShrink className="px-5 max-mobile:px-4 lg:w-[calc(16rem-1px)]">
          <Logo mobileMarkOnly/>
          {/* In a line as tall as the name's, so both stand on one baseline */}
          <Text as="span" mobileHide><Text as="span" xs fontMono tertiary>v{VERSION}</Text></Text>
        </Row>

        {/* Nav links: no cell borders; the current section keeps its accent bar on the bottom line */}
        <Row noGap itemsStretch tabletHide as="nav" aria-label="Main">
          {NAV.map(item => (
            <NavLink key={item.label} ghost sharp secondary={item.href !== current} active={item.href === current}
                     indicatorBottom fontNormal hFull wAuto laptopHide={item.wide} as={NavCellLink} href={item.href}
                     className="px-3">
              {item.label}
            </NavLink>
          ))}
        </Row>

        {/* Search fills the remaining width: a field on wide screens, an icon on phones */}
        <Row flex1 justifyEnd className="px-2 max-mobile:px-1">
          <DocsSearch className="w-56 max-desktop:w-44 max-tablet:w-64 max-mobile:w-auto"/>
        </Row>
        <Row sm noGap noShrink className="pe-3 max-mobile:pe-2">
          <ThemeToggle/>
          {/* Below 1024px the nav links are hidden, so they move into a menu */}
          <Row as="nav" aria-label="Main" tabletShow>
            {/* The current section is marked as in the wide nav: "page" on the page itself, "true"
                on a page inside the section */}
            <Menu trigger={<IconButton ghost secondary aria-label="Open menu"><MenuIcon aria-hidden="true"/></IconButton>}>
              {NAV.map(item => (
                <MenuItem key={item.label} as={Link} href={item.href}
                          aria-current={item.href !== current ? undefined : item.href === pathname ? 'page' : 'true'}>
                  {item.label}
                </MenuItem>
              ))}
            </Menu>
          </Row>
          <Button pill ghost as="a" href={PRODUCT.githubUrl} target="_blank" rel="noopener noreferrer"
                  aria-label="VaneUI on GitHub (opens in a new tab)">
            <GitHubMark className="size-3.5"/>
            <Text as="span" inheritSize mobileHide>GitHub</Text>
          </Button>
        </Row>
      </Container>
    </Row>
  );
}
