import type { MetadataRoute } from 'next';

// AI crawlers are welcome too. No `host`: it writes a line that is no standard and that Google ignores.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
    ],
    sitemap: 'https://vaneui.com/sitemap.xml',
  };
}
