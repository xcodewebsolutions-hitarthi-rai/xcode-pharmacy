'use client';

import { MessageCircle } from 'lucide-react';
import type { Dictionary } from '@/i18n/types';
import { formatPrice } from '@/lib/medicines';
import type { MedicineDto, TemplateId } from '@/types/pharmacy';

interface MedicineCardProps {
  medicine: MedicineDto;
  template: TemplateId;
  sellingRateEnabled: boolean;
  canAskWhatsApp: boolean;
  dict: Dictionary;
  onAsk: (medicine: MedicineDto) => void;
}

export function MedicineCard({
  medicine,
  template,
  sellingRateEnabled,
  canAskWhatsApp,
  dict,
  onAsk,
}: MedicineCardProps) {
  const mrpText = formatPrice(medicine.mrp);
  const rateText = sellingRateEnabled ? formatPrice(medicine.sellingRate) : null;

  const isRegister = template === 'register';
  const isShelf = template === 'shelf';

  const containerClass = isRegister
    ? 'border-b border-paper-line bg-paper px-3 py-3'
    : isShelf
      ? 'border-b border-slate-200 bg-white px-4 py-3.5 last:border-b-0'
      : 'rounded-xl border border-slate-200 bg-white p-4 shadow-sm';

  return (
    <article className={containerClass}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3
            className={`font-semibold text-slate-900 ${
              isRegister ? 'text-base leading-snug' : 'text-[17px] leading-snug'
            }`}
          >
            <span>{medicine.brand}</span>
            {medicine.strength ? (
              <span className="font-normal text-slate-700"> {medicine.strength}</span>
            ) : null}
          </h3>

          <p className="mt-0.5 text-sm text-slate-600">
            {medicine.generic}
            {medicine.pack ? <span> · {medicine.pack}</span> : null}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
            {/* Stock status MUST be in words, never colour alone. Never show quantity. */}
            <span
              className={`font-semibold ${
                medicine.inStock ? 'text-brand-ink' : 'text-slate-700'
              }`}
            >
              {medicine.inStock ? dict.inStock : dict.outOfStock}
            </span>

            {mrpText ? (
              <span className="text-slate-800">
                <span className="text-slate-600">{dict.mrpLabel} </span>
                <span className="font-medium">{mrpText}</span>
              </span>
            ) : null}

            {rateText ? (
              <span className="text-slate-900">
                <span className="text-slate-600">{dict.sellingRateLabel} </span>
                <span className="font-semibold">{rateText}</span>
              </span>
            ) : null}

            {medicine.prescription ? (
              <span className="inline-flex items-center rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-sm font-medium text-slate-800">
                {dict.prescriptionNeeded}
              </span>
            ) : null}
          </div>
        </div>

        {canAskWhatsApp ? (
          <button
            type="button"
            onClick={() => onAsk(medicine)}
            className={`flex min-h-tap shrink-0 items-center justify-center gap-1.5 rounded-lg border border-brand px-3.5 py-2 text-sm font-semibold text-brand-ink transition hover:bg-brand hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              isRegister ? 'min-w-[72px]' : 'min-w-[78px]'
            }`}
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{dict.askButton}</span>
          </button>
        ) : null}
      </div>
    </article>
  );
}
