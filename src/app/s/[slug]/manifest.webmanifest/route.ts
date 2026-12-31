import { NextResponse } from 'next/server';
import { pharmacyRepository } from '@/lib/data/repository';

/**
 * Dynamic per-store PWA manifest so "Add to Home screen" uses the pharmacy's
 * own name, start URL, and brand colour.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const store = pharmacyRepository.getStoreBySlug(slug);

  const name = store
    ? store.counterName
      ? `${store.name} — ${store.counterName}`
      : store.name
    : 'Xcode Pharmacy Store';

  const manifest = {
    name,
    short_name: store ? store.name.slice(0, 20) : 'Xcode Pharmacy',
    description: 'Customer pharmacy page (demo, sample data).',
    start_url: store ? `/s/${store.slug}` : '/',
    scope: '/',
    display: 'standalone',
    background_color: '#F8FAFC',
    theme_color: store?.primaryColor ?? '#156D3F',
    icons: [
      {
        src: '/icons/icon-192.svg',
        sizes: '192x192',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
        purpose: 'any maskable',
      },
    ],
  };

  return NextResponse.json(manifest, {
    headers: {
      'Content-Type': 'application/manifest+json',
    },
  });
}
