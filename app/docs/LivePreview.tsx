'use client';

import React from 'react';
import { ThemeProvider, Stack, Text } from '@vaneui/ui';
import { pageDemos } from './.generated/examples/registry';

interface LivePreviewProps {
  /** Fence id — matches the suffix used by build-examples.mjs (`<slug>-<id>`). */
  id: string;
  /** Page slug — typically the markdown filename without extension. */
  slug: string;
}

/** One lazy module per page, rendered on the server. A fence missing from the registry shows a warning. */
export function LivePreview({ id, slug }: LivePreviewProps) {
  const fullId = `${slug}-${id}`;
  const PageDemos = pageDemos[slug];
  const notFound = <Text danger sm>Demo not found: {fullId}</Text>;

  return (
    <ThemeProvider mergeStrategy="replace">
      {/* A wrapping column sizes its children to their content, so nothing in a demo could shrink. */}
      <Stack xl wFull overflowXAuto flexNowrap>
        {PageDemos
          ? <PageDemos id={fullId} fallback={notFound} />
          : notFound
        }
      </Stack>
    </ThemeProvider>
  );
}
