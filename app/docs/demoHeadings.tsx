'use client';

// A <div> by default, so a demo of `<PageTitle>` adds no h1 to the page. The code shown to readers is unchanged.

import { forwardRef, type ComponentPropsWithoutRef, type ElementType } from 'react';
import {
  PageTitle as VanePageTitle,
  SectionTitle as VaneSectionTitle,
  Title as VaneTitle,
} from '@vaneui/ui';

type HeadingProps = ComponentPropsWithoutRef<typeof VaneTitle>;

/** The demo's own element (`as` wins over `tag`), else VaneUI's <a> for a link, else a <div> */
function specimenElement(as: ElementType | undefined, tag: ElementType | undefined, href: string | undefined): ElementType | undefined {
  return as ?? tag ?? (href ? undefined : 'div');
}

export const PageTitle = forwardRef<HTMLHeadingElement, HeadingProps>(
  function PageTitle({ as, tag, ...props }, ref) {
    return <VanePageTitle ref={ref} as={specimenElement(as, tag, props.href)} {...props}/>;
  }
);

export const SectionTitle = forwardRef<HTMLHeadingElement, HeadingProps>(
  function SectionTitle({ as, tag, ...props }, ref) {
    return <VaneSectionTitle ref={ref} as={specimenElement(as, tag, props.href)} {...props}/>;
  }
);

export const Title = forwardRef<HTMLHeadingElement, HeadingProps>(
  function Title({ as, tag, ...props }, ref) {
    return <VaneTitle ref={ref} as={specimenElement(as, tag, props.href)} {...props}/>;
  }
);
