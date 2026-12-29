'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Row } from '@vaneui/ui';
import { ArrowLeft, BookOpen, House } from 'lucide-react';

/** Where Go Back leads when the tab has no earlier page */
export const GO_BACK_FALLBACK = '/docs';

/** A dead link opened in a new tab has no page before it, so `history.back()` would do nothing. */
export function goBack(history: Pick<History, 'length' | 'back'>, navigate: (href: string) => void) {
  if (history.length > 1) history.back();
  else navigate(GO_BACK_FALLBACK);
}

// Only this button needs the browser's history, so the rest of the page stays on the server.
export function NotFoundActions() {
  const router = useRouter();
  return (
    <Row sm flexWrap justifyCenter>
      <Button onClick={() => goBack(window.history, href => router.push(href))} secondary>
        <ArrowLeft className="size-5" />
        Go Back
      </Button>
      <Button href="/" as={Link}>
        <House className="size-5" />
        Go Home
      </Button>
      <Button href="/docs" as={Link}>
        <BookOpen className="size-5" />
        Browse the Docs
      </Button>
    </Row>
  );
}
