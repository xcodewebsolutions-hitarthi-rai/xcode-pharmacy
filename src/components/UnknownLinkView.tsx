'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AlertCircle, Languages } from 'lucide-react';
import { getDictionary } from '@/i18n';
import type { Language } from '@/types/pharmacy';

interface UnknownLinkViewProps {
  requestedCode?: string;
}

export function UnknownLinkView({ requestedCode }: UnknownLinkViewProps) {
  const [language, setLanguage] = useState<Language>('hi');
  const dict = getDictionary(language);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="border-b border-slate-200 bg-white px-4 py-1.5 text-center text-sm font-medium text-slate-700">
        {dict.demoBanner}
      </div>
      <main className="mx-auto flex max-w-lg flex-col items-center px-5 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-700">
          <AlertCircle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">{dict.unknownLinkTitle}</h1>
        <p className="mt-2 text-base leading-relaxed text-slate-700">{dict.unknownLinkBody}</p>
        {requestedCode ? (
          <p className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-1 font-mono text-sm text-slate-600">
            {requestedCode}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setLanguage((l) => (l === 'hi' ? 'en' : 'hi'))}
            className="flex min-h-tap items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
          >
            <Languages className="h-4 w-4" aria-hidden="true" />
            <span>{dict.switchToLabel}</span>
          </button>
          <Link
            href="/"
            className="flex min-h-tap items-center justify-center rounded-xl bg-[#156D3F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#105330]"
          >
            {dict.backToDemoDirectory}
          </Link>
        </div>

        <section className="mt-12 rounded-xl border border-slate-200 bg-white p-4 text-left text-sm leading-relaxed text-slate-700">
          <h2 className="font-semibold text-slate-900">{dict.disclaimerHeading}</h2>
          <p className="mt-1">{dict.disclaimerBody}</p>
        </section>
      </main>
    </div>
  );
}
