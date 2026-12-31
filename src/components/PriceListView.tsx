'use client';

import type { Dictionary } from '@/i18n/types';
import { formatPrice } from '@/lib/medicines';
import type { MedicineDto, TemplateId } from '@/types/pharmacy';

interface PriceListViewProps {
  items: MedicineDto[];
  template: TemplateId;
  dict: Dictionary;
}

export function PriceListView({ items, template, dict }: PriceListViewProps) {
  const isRegister = template === 'register';

  return (
    <div className="space-y-4">
      {/* Plain-language PTR & PTC explanation right above the list */}
      <div
        className={`rounded-xl border p-3.5 text-sm leading-relaxed ${
          isRegister
            ? 'border-paper-line bg-paper text-slate-800'
            : 'border-brand-border bg-brand-soft text-slate-800'
        }`}
      >
        <p>
          <span className="font-semibold text-slate-900">{dict.ptrExplanationTitle}:</span>{' '}
          {dict.ptrExplanation}
        </p>
        <p className="mt-1">
          <span className="font-semibold text-slate-900">{dict.ptcExplanationTitle}:</span>{' '}
          {dict.ptcExplanation}
        </p>
      </div>

      {/* Mobile (< md): card layout so nothing ever scrolls sideways on a 360px phone */}
      <div className="space-y-2.5 md:hidden">
        {items.map((med) => {
          const ptrText = formatPrice(med.ptr);
          const ptcText = formatPrice(med.ptc);
          return (
            <article
              key={`pl-m-${med.id}`}
              className={`rounded-xl border p-3.5 ${
                isRegister
                  ? 'border-paper-line bg-paper'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-slate-900">{med.brand}</h3>
                  <p className="mt-0.5 text-sm text-slate-700">
                    {med.generic}
                    {med.strength ? ` ${med.strength}` : ''}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">{med.manufacturer}</p>
                </div>
                {med.prescription ? (
                  <span className="shrink-0 rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-sm font-medium text-slate-800">
                    Rx
                  </span>
                ) : null}
              </div>

              {(ptrText || ptcText) ? (
                <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-2.5 text-sm">
                  {ptrText ? (
                    <div>
                      <dt className="text-slate-600">{dict.priceListColumns.ptr}</dt>
                      <dd className="text-base font-semibold text-slate-900">{ptrText}</dd>
                    </div>
                  ) : null}
                  {ptcText ? (
                    <div>
                      <dt className="text-slate-600">{dict.priceListColumns.ptc}</dt>
                      <dd className="text-base font-semibold text-brand-ink">{ptcText}</dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}
            </article>
          );
        })}
      </div>

      {/* Tablet / Desktop (md+): crisp table */}
      <div
        className={`hidden overflow-hidden rounded-xl border md:block ${
          isRegister ? 'border-paper-line bg-paper' : 'border-slate-200 bg-white'
        }`}
      >
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr
              className={`border-b text-slate-700 ${
                isRegister
                  ? 'border-paper-line bg-stone-100/80'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <th className="px-4 py-3 font-semibold">{dict.priceListColumns.manufacturer}</th>
              <th className="px-4 py-3 font-semibold">{dict.priceListColumns.brand}</th>
              <th className="px-4 py-3 font-semibold">{dict.priceListColumns.generic}</th>
              <th className="px-4 py-3 text-right font-semibold">{dict.priceListColumns.ptr}</th>
              <th className="px-4 py-3 text-right font-semibold">{dict.priceListColumns.ptc}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((med) => {
              const ptrText = formatPrice(med.ptr);
              const ptcText = formatPrice(med.ptc);
              return (
                <tr
                  key={`pl-d-${med.id}`}
                  className={`border-b last:border-b-0 ${
                    isRegister ? 'border-paper-line' : 'border-slate-200'
                  }`}
                >
                  <td className="px-4 py-3 text-slate-700">{med.manufacturer}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{med.brand}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {med.generic}
                    {med.strength ? ` ${med.strength}` : ''}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-900">
                    {ptrText ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-brand-ink">
                    {ptcText ?? '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
