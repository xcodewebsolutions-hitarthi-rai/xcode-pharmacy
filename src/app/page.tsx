import Link from 'next/link';
import { QrCode, SlidersHorizontal, ArrowRight } from 'lucide-react';
import { pharmacyRepository } from '@/lib/data/repository';
import { PRODUCT_NAME_EN } from '@/i18n/en';
import { PwaRegistrar } from '@/components/PwaRegistrar';

export default function DemoDirectoryPage() {
  const stores = pharmacyRepository.listStores();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <PwaRegistrar />
      <div className="border-b border-slate-200 bg-white px-4 py-1.5 text-center text-sm font-medium text-slate-700">
        Demo page, sample data · डेमो पेज, नमूना डेटा
      </div>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <header className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#156D3F] text-base font-bold text-white"
              aria-hidden="true"
            >
              XP
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{PRODUCT_NAME_EN}</h1>
              <p className="text-sm text-slate-600">
                QR counter-page prototype for pharmacies in Uttar Pradesh
              </p>
            </div>
          </div>
          <p className="mt-4 text-base leading-relaxed text-slate-700">
            Open any demo pharmacy below via its direct link, short QR redirect link (
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">/q/…</code>), or with{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">?demo=1</code> to switch
            template, colour, and page state.
          </p>
        </header>

        <section className="mt-6 space-y-4" aria-label="Demo stores">
          {stores.map((store) => (
            <article
              key={store.slug}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full"
                      style={{ backgroundColor: store.primaryColor }}
                      aria-hidden="true"
                    />
                    <h2 className="text-lg font-bold text-slate-900">{store.name}</h2>
                  </div>
                  {store.counterName ? (
                    <p className="mt-0.5 text-sm font-semibold text-slate-700">
                      {store.counterName}
                    </p>
                  ) : null}
                  <p className="mt-1 text-sm text-slate-600">
                    {store.city}, {store.state} · Template:{' '}
                    <span className="capitalize font-medium text-slate-800">{store.template}</span>{' '}
                    · {store.medicineCount.toLocaleString('en-IN')} medicines
                    {store.priceListEnabled ? ' · Price list (PTR/PTC)' : ''}
                  </p>
                  <p className="mt-1 font-mono text-sm text-slate-600">
                    QR short link: <span className="font-semibold">/q/{store.shortCode}</span>
                  </p>
                </div>

                {/* Print-ready QR preview */}
                <a
                  href={`/qr/${store.slug}.png`}
                  download={`${store.slug}-qr.png`}
                  className="flex shrink-0 flex-col items-center rounded-xl border border-slate-200 bg-white p-2 text-center hover:bg-slate-50"
                  title="Download print-ready QR PNG"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/qr/${store.slug}.png`}
                    alt={`QR code for ${store.name}`}
                    className="h-24 w-24 object-contain"
                  />
                  <span className="mt-1 text-xs font-medium text-slate-700">
                    Download PNG
                  </span>
                </a>
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href={`/q/${store.shortCode}`}
                  className="inline-flex min-h-tap items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white"
                  style={{ backgroundColor: store.primaryColor }}
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  <span>Open via QR link</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={`/s/${store.slug}?demo=1`}
                  className="inline-flex min-h-tap items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>Open with ?demo=1</span>
                </Link>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-bold text-slate-900">Disclaimer</h2>
          <p className="mt-1">
            Information on this page is provided by the pharmacy, which is responsible for it.{' '}
            {PRODUCT_NAME_EN} has not verified it. We do not sell medicines online. This page is
            for information only and does not take orders, payments or prescriptions.{' '}
            {PRODUCT_NAME_EN} is a private service, not a government website.
          </p>
        </section>
      </main>
    </div>
  );
}
