import { DEMO_STORES, SHORT_LINKS, SLUG_ALIASES } from '@/data/stores';
import type { ShortLinkRecord, StoreDto } from '@/types/pharmacy';

/**
 * Data access boundary.
 * Demo implementation reads from static local files.
 * To connect a future NestJS + Supabase/PostgreSQL backend, set
 * NEXT_PUBLIC_API_BASE_URL and swap this repository implementation.
 */
export interface PharmacyRepository {
  listStores(): StoreDto[];
  getStoreBySlug(slug: string): StoreDto | null;
  resolveShortCode(code: string): ShortLinkRecord | null;
  listShortLinks(): ShortLinkRecord[];
}

class FilePharmacyRepository implements PharmacyRepository {
  listStores(): StoreDto[] {
    return DEMO_STORES;
  }

  getStoreBySlug(slug: string): StoreDto | null {
    const normalized = slug.trim().toLowerCase();
    const resolvedSlug = SLUG_ALIASES[normalized] ?? normalized;
    return DEMO_STORES.find((store) => store.slug === resolvedSlug) ?? null;
  }

  resolveShortCode(code: string): ShortLinkRecord | null {
    const normalized = code.trim().toUpperCase();
    return SHORT_LINKS.find((entry) => entry.code.toUpperCase() === normalized) ?? null;
  }

  listShortLinks(): ShortLinkRecord[] {
    return SHORT_LINKS;
  }
}

export const pharmacyRepository: PharmacyRepository = new FilePharmacyRepository();
