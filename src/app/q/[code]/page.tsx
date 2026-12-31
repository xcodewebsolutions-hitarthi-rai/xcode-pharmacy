import { redirect } from 'next/navigation';
import { pharmacyRepository } from '@/lib/data/repository';
import { UnknownLinkView } from '@/components/UnknownLinkView';

interface ShortLinkPageProps {
  params: Promise<{ code: string }>;
}

/**
 * Permanent short-link redirect route (/q/SHNT01 -> /s/shanti-medical-store).
 * Keeping this separate from /s/[slug] ensures printed counter QRs stay valid
 * even if a store's page address (slug) changes later.
 */
export default async function ShortLinkRedirectPage({ params }: ShortLinkPageProps) {
  const { code } = await params;
  const record = pharmacyRepository.resolveShortCode(code);

  if (!record) {
    return <UnknownLinkView requestedCode={`/q/${code}`} />;
  }

  redirect(`/s/${record.slug}`);
}
