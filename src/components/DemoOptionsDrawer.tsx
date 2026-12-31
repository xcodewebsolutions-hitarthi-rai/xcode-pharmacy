'use client';

import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Dictionary } from '@/i18n/types';
import { DEMO_STORES } from '@/data/stores';
import type { DemoPageState, TemplateId } from '@/types/pharmacy';
import { buildAccessiblePalette } from '@/lib/color';

interface DemoOptionsDrawerProps {
  currentSlug: string;
  template: TemplateId;
  colorHex: string;
  pageState: DemoPageState;
  dict: Dictionary;
  onSelectStore: (slug: string) => void;
  onSelectTemplate: (template: TemplateId) => void;
  onSelectColor: (hex: string) => void;
  onSelectState: (state: DemoPageState) => void;
}

const COLOUR_PRESETS = [
  { key: 'green' as const, hex: '#156D3F' },
  { key: 'blue' as const, hex: '#17509A' },
  { key: 'teal' as const, hex: '#0E5E63' },
  { key: 'purple' as const, hex: '#6B2F7A' },
  { key: 'amber' as const, hex: '#A15C07' },
];

const TEMPLATE_OPTIONS: TemplateId[] = ['counter', 'shelf', 'register'];

const PAGE_STATE_OPTIONS: DemoPageState[] = [
  'live',
  'not-live',
  'unknown',
  'no-stock',
  'stale-stock',
  'closed',
  'slow-network',
  'offline',
];

export function DemoOptionsDrawer({
  currentSlug,
  template,
  colorHex,
  pageState,
  dict,
  onSelectStore,
  onSelectTemplate,
  onSelectColor,
  onSelectState,
}: DemoOptionsDrawerProps) {
  const [open, setOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState(colorHex);
  const palette = buildAccessiblePalette(colorHex);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setHexDraft(colorHex);
          setOpen(true);
        }}
        className="fixed bottom-20 right-3 z-40 flex min-h-tap items-center gap-2 rounded-full border border-slate-300 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        <span>{dict.demoOptionsButton}</span>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-options-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <h2 id="demo-options-title" className="text-lg font-bold text-slate-900">
                {dict.demoOptionsTitle}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={dict.closeButton}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-5">
              {/* Store switcher */}
              <div>
                <div className="text-sm font-semibold text-slate-900">{dict.demoStoreLabel}</div>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  {DEMO_STORES.map((store) => {
                    const active = store.slug === currentSlug;
                    return (
                      <button
                        key={store.slug}
                        type="button"
                        onClick={() => {
                          onSelectStore(store.slug);
                          setOpen(false);
                        }}
                        className={`flex min-h-tap flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition ${
                          active
                            ? 'border-brand bg-brand-soft text-slate-900'
                            : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-sm font-semibold">{store.name}</span>
                        <span className="text-xs text-slate-600">
                          {store.counterName ? `${store.counterName} · ` : ''}
                          {store.city} · {store.medicineCount.toLocaleString('en-IN')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Template switcher */}
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  {dict.demoTemplateLabel}
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {TEMPLATE_OPTIONS.map((tpl) => {
                    const active = tpl === template;
                    return (
                      <button
                        key={tpl}
                        type="button"
                        onClick={() => onSelectTemplate(tpl)}
                        className={`min-h-tap rounded-xl border px-3 py-2 text-sm font-semibold ${
                          active
                            ? 'border-brand bg-brand text-white'
                            : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        {dict.templateNames[tpl]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colour switcher */}
              <div>
                <div className="text-sm font-semibold text-slate-900">{dict.demoColourLabel}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {COLOUR_PRESETS.map((preset) => {
                    const active =
                      colorHex.toUpperCase() === preset.hex.toUpperCase();
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => {
                          setHexDraft(preset.hex);
                          onSelectColor(preset.hex);
                        }}
                        className={`flex min-h-tap items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium ${
                          active
                            ? 'border-slate-900 bg-slate-100 text-slate-900'
                            : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-black/15"
                          style={{ backgroundColor: preset.hex }}
                          aria-hidden="true"
                        />
                        <span>{dict.colourNames[preset.key]}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <label htmlFor="demo-hex-input" className="text-sm text-slate-700">
                    {dict.demoCustomColourLabel}
                  </label>
                  <input
                    id="demo-hex-input"
                    type="text"
                    value={hexDraft}
                    onChange={(e) => setHexDraft(e.target.value)}
                    onBlur={() => {
                      if (/^#?[0-9a-fA-F]{3,6}$/.test(hexDraft.trim())) {
                        const val = hexDraft.trim().startsWith('#')
                          ? hexDraft.trim()
                          : `#${hexDraft.trim()}`;
                        onSelectColor(val);
                      }
                    }}
                    placeholder="#156D3F"
                    className="min-h-tap w-32 rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm text-slate-900"
                  />
                  <input
                    type="color"
                    aria-label={dict.demoCustomColourLabel}
                    value={palette.input}
                    onChange={(e) => {
                      setHexDraft(e.target.value);
                      onSelectColor(e.target.value);
                    }}
                    className="h-11 w-11 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
                  />
                </div>
                {palette.wasDarkened ? (
                  <p className="mt-1.5 text-sm text-slate-700">
                    {dict.demoContrastAutoDarkened} ({palette.input} → {palette.base},{' '}
                    {palette.contrastOnWhite}:1)
                  </p>
                ) : null}
              </div>

              {/* Page state switcher */}
              <div>
                <div className="text-sm font-semibold text-slate-900">{dict.demoStateLabel}</div>
                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {PAGE_STATE_OPTIONS.map((st) => {
                    const active = st === pageState;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          onSelectState(st);
                          setOpen(false);
                        }}
                        className={`min-h-tap rounded-xl border px-3 py-2 text-left text-sm font-medium ${
                          active
                            ? 'border-brand bg-brand text-white'
                            : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        {dict.demoStates[st]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
