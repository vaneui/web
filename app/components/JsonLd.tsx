import React from 'react';
import { serializeJsonLd, type JsonLdGraph } from '../../lib/seo/structuredData';

/** Server-rendered, so search engines and AI crawlers read it without running JavaScript. */
export function JsonLd({ data }: { data: JsonLdGraph }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
