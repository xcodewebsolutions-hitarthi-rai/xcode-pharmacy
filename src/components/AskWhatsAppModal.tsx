'use client';

import { useEffect, useRef } from 'react';
import { MessageCircle, X } from 'lucide-react';
import type { Dictionary } from '@/i18n/types';
import { buildWhatsAppUrl } from '@/lib/medicines';

interface AskWhatsAppModalProps {
  open: boolean;
  message: string;
  whatsappDigits?: string;
  dict: Dictionary;
  onClose: () => void;
}

export function AskWhatsAppModal({
  open,
  message,
  whatsappDigits,
  dict,
  onClose,
}: AskWhatsAppModalProps) {
  const openBtnRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (!open) return;
    openBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const waUrl = buildWhatsAppUrl(whatsappDigits, message);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-wa-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="ask-wa-title" className="text-lg font-bold text-slate-900">
              {dict.askDialogTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{dict.askDialogSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.closeButton}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-brand-border bg-brand-soft p-4 text-base font-medium leading-relaxed text-slate-900">
          “{message}”
        </div>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row-reverse">
          {waUrl ? (
            <a
              ref={openBtnRef}
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex min-h-tap flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-base font-semibold text-white hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>{dict.openWhatsAppButton}</span>
            </a>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-tap items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 sm:flex-none sm:px-6"
          >
            {dict.cancelButton}
          </button>
        </div>
      </div>
    </div>
  );
}
