'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { Dictionary } from '@/i18n/types';

interface ReportModalProps {
  open: boolean;
  dict: Dictionary;
  onClose: () => void;
}

export function ReportModal({ open, dict, onClose }: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState(0);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    setNote('');
    setSelectedReason(0);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <h2 id="report-modal-title" className="text-lg font-bold text-slate-900">
            {submitted ? dict.reportThanksTitle : dict.reportTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.closeButton}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-brand-border bg-brand-soft p-4">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
              <p className="text-base leading-relaxed text-slate-800">{dict.reportThanksBody}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex min-h-tap w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-base font-semibold text-white hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {dict.closeButton}
            </button>
          </div>
        ) : (
          <form
            className="mt-3 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
          >
            <p className="text-sm text-slate-600">{dict.reportIntro}</p>

            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-slate-900">
                {dict.reportReasonLabel}
              </legend>
              {dict.reportReasons.map((reason, idx) => (
                <label
                  key={reason}
                  className="flex min-h-tap cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 text-base text-slate-800 has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
                >
                  <input
                    type="radio"
                    name="report-reason"
                    checked={selectedReason === idx}
                    onChange={() => setSelectedReason(idx)}
                    className="h-5 w-5 accent-[var(--store-color)]"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </fieldset>

            <div>
              <label
                htmlFor="report-note"
                className="block text-sm font-semibold text-slate-900"
              >
                {dict.reportNoteLabel}
              </label>
              <textarea
                id="report-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={dict.reportNotePlaceholder}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
              />
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row-reverse">
              <button
                type="submit"
                className="flex min-h-tap flex-1 items-center justify-center rounded-xl bg-brand px-4 py-3 text-base font-semibold text-white hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {dict.reportSubmit}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex min-h-tap items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                {dict.cancelButton}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
