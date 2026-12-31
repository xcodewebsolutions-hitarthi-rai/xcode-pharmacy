import type { Metadata } from 'next';
import { pharmacyRepository } from '@/lib/data/repository';
import seedPreviewJson from '@/data/seed-preview.json';
import { StorePageClient } from '@/components/StorePageClient';
import { UnknownLinkView } from '@/components/UnknownLinkView';
import type { CompactMedicineTuple } from '@/types/pharmacy';

interface StoreRouteProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ demo?: string }>;
}

const seedPreviewMap = seedPreviewJson as unknown as Record<string, CompactMedicineTuple[]>;

export async function generateMetadata({ params }: StoreRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const store = pharmacyRepository.getStoreBySlug(slug);
  if (!store) {
    return {
      title: 'Pharmacy not found — Xcode Pharmacy Store',
      robots: { index: false, follow: false },
    };
  }
  const title = store.counterName
    ? `${store.name} (${store.counterName})`
    : store.name;
  return {
    title,
    description: `${title}, ${store.city}, ${store.state}. Demo page, sample data.`,
    manifest: `/s/${store.slug}/manifest.webmanifest`,
    robots: {
      index: false,
      follow: false,
      nocache: true,
    },
  };
}

export default async function StorePage({ params, searchParams }: StoreRouteProps) {
  const { slug } = await params;
  const query = await searchParams;
  const store = pharmacyRepository.getStoreBySlug(slug);

  if (!store) {
    return <UnknownLinkView requestedCode={`/s/${slug}`} />;
  }

  const initialPreviewTuples = seedPreviewMap[store.id] ?? [];
  const isDemoMode = query.demo === '1';

  return (
    <StorePageClient
      store={store}
      initialPreviewTuples={initialPreviewTuples}
      isDemoMode={isDemoMode}
    />
  );
}
