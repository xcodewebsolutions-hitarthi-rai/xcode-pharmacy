import type { MetadataRoute } from 'next';

/**
 * Hidden from search engines per the demo prototype brief.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      disallow: '/',
    },
  };
}
