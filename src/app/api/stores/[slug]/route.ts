import { NextResponse } from 'next/server';
import { pharmacyRepository } from '@/lib/data/repository';

/**
 * Read-only store metadata endpoint mirroring the future NestJS API contract:
 * GET /api/stores/:slug
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const store = pharmacyRepository.getStoreBySlug(slug);
  if (!store) {
    return NextResponse.json({ message: 'Store not found' }, { status: 404 });
  }
  return NextResponse.json(store, {
    headers: {
      'Cache-Control': 'public, max-age=60, stale-while-revalidate=300',
    },
  });
}
