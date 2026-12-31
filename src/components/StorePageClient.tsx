'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Clock,
  ExternalLink,
  Languages,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  WifiOff,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getDictionary } from '@/i18n';
import { buildAccessiblePalette } from '@/lib/color';
import {
  computeOpenStatus,
  daysSinceIsoDate,
  formatDateTimeLabel,
  formatHoursRange,
  formatShortDate,
  shiftDateDays,
} from '@/lib/hours';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  getInitials,
  inflateMedicines,
} from '@/lib/medicines';
import {
  buildSearchIndex,
  type FilterKey,
  searchMedicines,
} from '@/lib/search';
import type {
  CompactMedicineTuple,
  DemoPageState,
  Language,
  MedicineCategory,
  MedicineDto,
  StoreDto,
  TemplateId,
} from '@/types/pharmacy';
import { AskWhatsAppModal } from './AskWhatsAppModal';
import { DemoOptionsDrawer } from './DemoOptionsDrawer';
import { MedicineCard } from './MedicineCard';
import { PriceListView } from './PriceListView';
import { PwaRegistrar } from './PwaRegistrar';
import { ReportModal } from './ReportModal';

interface StorePageClientProps {
  store: StoreDto;
  initialPreviewTuples: CompactMedicineTuple[];
  isDemoMode: boolean;
}

const PAGE_SIZE = 20;
const LANGUAGE_STORAGE_KEY = 'xps_language_preference';

const FILTER_OPTIONS: { key: FilterKey; labelKey: keyof ReturnType<typeof getDictionary>['filters'] }[] = [
  { key: 'all', labelKey: 'all' },
  { key: 'inStock', labelKey: 'inStock' },
  { key: 'tablet', labelKey: 'tablet' },
  { key: 'syrup', labelKey: 'syrup' },
  { key: 'cream', labelKey: 'cream' },
  { key: 'injection', labelKey: 'injection' },
  { key: 'other', labelKey: 'other' },
];

const SHELF_ORDER: MedicineCategory[] = [
  'tablet',
  'syrup',
  'cream',
  'injection',
  'other',
];

export function StorePageClient({
  store,
  initialPreviewTuples,
  isDemoMode,
}: StorePageClientProps) {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Language defaults to Hindi ('hi') and remembers customer choice
  const [language, setLanguage] = useState<Language>(store.defaultLanguage || 'hi');
  const [template, setTemplate] = useState<TemplateId>(store.template);
  const [colorHex, setColorHex] = useState<string>(store.primaryColor);
  const [pageState, setPageState] = useState<DemoPageState>('live');

  // Data loading & search state
  const [medicines, setMedicines] = useState<MedicineDto[]>(() =>
    inflateMedicines(initialPreviewTuples, store.id),
  );
  const [fullDataLoaded, setFullDataLoaded] = useState(false);
  const [loadingFullData, setLoadingFullData] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [activeTab, setActiveTab] = useState<'medicines' | 'priceList'>('medicines');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // UI overlays & offline detection
  const [mapLoaded, setMapLoaded] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [askMessage, setAskMessage] = useState<string | null>(null);
  const [isBrowserOffline, setIsBrowserOffline] = useState(false);
  const [lastLoadedLabel, setLastLoadedLabel] = useState<string>('');
  const [slowSimLoading, setSlowSimLoading] = useState(false);
  const [nowDate, setNowDate] = useState<Date>(() => new Date());

  const dict = useMemo(() => getDictionary(language), [language]);
  const palette = useMemo(() => buildAccessiblePalette(colorHex), [colorHex]);

  // Restore saved language preference & update <html lang>
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'en' || saved === 'hi') {
        setLanguage(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => {
    const next: Language = language === 'hi' ? 'en' : 'hi';
    setLanguage(next);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  // Track browser online/offline state & keep last loaded date ready
  useEffect(() => {
    const syncOnline = () => setIsBrowserOffline(!navigator.onLine);
    syncOnline();
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);

    try {
      const savedIso = window.localStorage.getItem(`xps_last_loaded_${store.slug}`);
      const ref = savedIso ? new Date(savedIso) : new Date();
      setLastLoadedLabel(formatDateTimeLabel(ref, language));
    } catch {
      setLastLoadedLabel(formatDateTimeLabel(new Date(), language));
    }

    const timer = window.setInterval(() => setNowDate(new Date()), 60_000);
    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
      window.clearInterval(timer);
    };
  }, [store.slug, language]);

  // Reset overrides when navigating to a different demo store
  useEffect(() => {
    setTemplate(store.template);
    setColorHex(store.primaryColor);
    setPageState('live');
    setActiveTab('medicines');
    setActiveFilter('all');
    setQuery('');
    setVisibleCount(PAGE_SIZE);
    setMapLoaded(false);
    setMedicines(inflateMedicines(initialPreviewTuples, store.id));
    setFullDataLoaded(false);
  }, [store, initialPreviewTuples]);

  // Lazy-fetch full medicine JSON (cached by Service Worker for offline use!)
  useEffect(() => {
    let cancelled = false;
    setLoadingFullData(true);
    setLoadError(false);

    fetch(store.medicineDataPath, { cache: 'force-cache' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load medicines');
        return res.json() as Promise<CompactMedicineTuple[]>;
      })
      .then((tuples) => {
        if (cancelled) return;
        setMedicines(inflateMedicines(tuples, store.id));
        setFullDataLoaded(true);
        setLoadingFullData(false);
      })
      .catch(() => {
        if (cancelled) return;
        // If we still have initial preview tuples, keep showing them gracefully
        setLoadError(initialPreviewTuples.length === 0);
        setLoadingFullData(false);
      });

    return () => {
      cancelled = true;
    };
  }, [store.medicineDataPath, store.id, initialPreviewTuples.length, retryToken]);

  // Simulate slow network delay when selected in ?demo=1
  useEffect(() => {
    if (pageState !== 'slow-network') {
      setSlowSimLoading(false);
      return;
    }
    setSlowSimLoading(true);
    const t = window.setTimeout(() => setSlowSimLoading(false), 2600);
    return () => window.clearTimeout(t);
  }, [pageState]);

  // Build search index once per loaded dataset (fast even for 10,000 items!)
  const searchIndex = useMemo(() => buildSearchIndex(medicines), [medicines]);

  const searchResult = useMemo(
    () => searchMedicines(searchIndex, query, activeFilter),
    [searchIndex, query, activeFilter],
  );

  // Reset pagination whenever search or filter changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, activeFilter, activeTab]);

  // IST open/closed calculation
  const openStatus = useMemo(
    () => computeOpenStatus(store.hours, dict, pageState === 'closed', nowDate),
    [store.hours, dict, pageState, nowDate],
  );

  // Effective stock update date (stale-stock demo forces 9 days ago)
  const effectiveStockDateIso = useMemo(() => {
    if (pageState === 'stale-stock') {
      return shiftDateDays(nowDate.toISOString().slice(0, 10), -9);
    }
    return store.stockUpdatedAt;
  }, [pageState, nowDate, store.stockUpdatedAt]);

  const daysSinceUpdate = useMemo(
    () => (pageState === 'stale-stock' ? 9 : daysSinceIsoDate(effectiveStockDateIso, nowDate)),
    [pageState, effectiveStockDateIso, nowDate],
  );
  const isStaleStock = pageState === 'stale-stock' || daysSinceUpdate > 7;
  const formattedStockDate = formatShortDate(effectiveStockDateIso, language);

  const visibleItems = useMemo(
    () => searchResult.items.slice(0, visibleCount),
    [searchResult.items, visibleCount],
  );
  const remainingCount = Math.max(0, searchResult.items.length - visibleItems.length);

  // Group items by category when using Shelf template & no specific category filter is active
  const shelfGroups = useMemo(() => {
    if (template !== 'shelf' || (activeFilter !== 'all' && activeFilter !== 'inStock')) {
      return null;
    }
    const grouped = new Map<MedicineCategory, MedicineDto[]>();
    for (const cat of SHELF_ORDER) grouped.set(cat, []);
    for (const med of visibleItems) {
      grouped.get(med.category)?.push(med);
    }
    return SHELF_ORDER.map((cat) => ({
      category: cat,
      items: grouped.get(cat) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [template, activeFilter, visibleItems]);

  const showOfflineBanner = isBrowserOffline || pageState === 'offline';

  const cssVars = {
    '--store-color': palette.base,
    '--store-color-dark': palette.dark,
    '--store-color-soft': palette.soft,
    '--store-color-border': palette.border,
    '--store-color-ink': palette.ink,
  } as React.CSSProperties;

  const telUrl = buildTelUrl(store.phone);
  const generalWaUrl = buildWhatsAppUrl(
    store.whatsapp,
    dict.whatsAppGeneralMessage(store.name),
  );
  const hasAnyContact = Boolean(telUrl || generalWaUrl || store.directionsUrl);

  const handleAskMedicine = (med: MedicineDto) => {
    setAskMessage(dict.whatsAppAskMessage(med.brand, med.strength, med.pack));
  };

  const handleAskMissing = () => {
    setAskMessage(dict.whatsAppSearchMissingMessage(query.trim()));
  };

  // Special Page State: Not live (no store details at all!)
  if (pageState === 'not-live') {
    return (
      <div style={cssVars} className="min-h-screen bg-slate-50 text-slate-900">
        <PwaRegistrar />
        <div className="border-b border-slate-200 bg-white px-4 py-2 text-center text-sm font-medium text-slate-700">
          {dict.demoBanner}
        </div>
        <main className="mx-auto flex max-w-lg flex-col items-center px-5 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-200 text-slate-700">
            <AlertCircle className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">{dict.notLiveTitle}</h1>
          <p className="mt-2 text-base leading-relaxed text-slate-700">{dict.notLiveBody}</p>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex min-h-tap items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              <Languages className="h-4 w-4" aria-hidden="true" />
              <span>{dict.switchToLabel}</span>
            </button>
          </div>
          <section className="mt-12 rounded-xl border border-slate-200 bg-white p-4 text-left text-sm leading-relaxed text-slate-700">
            <h2 className="font-semibold text-slate-900">{dict.disclaimerHeading}</h2>
            <p className="mt-1">{dict.disclaimerBody}</p>
          </section>
        </main>
        {isDemoMode ? (
          <DemoOptionsDrawer
            currentSlug={store.slug}
            template={template}
            colorHex={colorHex}
            pageState={pageState}
            dict={dict}
            onSelectStore={(slug) => router.push(`/s/${slug}?demo=1`)}
            onSelectTemplate={setTemplate}
            onSelectColor={setColorHex}
            onSelectState={setPageState}
          />
        ) : null}
      </div>
    );
  }

  // Special Page State: Unknown link
  if (pageState === 'unknown') {
    return (
      <div style={cssVars} className="min-h-screen bg-slate-50 text-slate-900">
        <PwaRegistrar />
        <div className="border-b border-slate-200 bg-white px-4 py-2 text-center text-sm font-medium text-slate-700">
          {dict.demoBanner}
        </div>
        <main className="mx-auto flex max-w-lg flex-col items-center px-5 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-700">
            <AlertCircle className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">{dict.unknownLinkTitle}</h1>
          <p className="mt-2 text-base leading-relaxed text-slate-700">{dict.unknownLinkBody}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex min-h-tap items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              <Languages className="h-4 w-4" aria-hidden="true" />
              <span>{dict.switchToLabel}</span>
            </button>
            <Link
              href="/"
              className="flex min-h-tap items-center justify-center rounded-xl bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              {dict.backToDemoDirectory}
            </Link>
          </div>
          <section className="mt-12 rounded-xl border border-slate-200 bg-white p-4 text-left text-sm leading-relaxed text-slate-700">
            <h2 className="font-semibold text-slate-900">{dict.disclaimerHeading}</h2>
            <p className="mt-1">{dict.disclaimerBody}</p>
          </section>
        </main>
        {isDemoMode ? (
          <DemoOptionsDrawer
            currentSlug={store.slug}
            template={template}
            colorHex={colorHex}
            pageState={pageState}
            dict={dict}
            onSelectStore={(slug) => router.push(`/s/${slug}?demo=1`)}
            onSelectTemplate={setTemplate}
            onSelectColor={setColorHex}
            onSelectState={setPageState}
          />
        ) : null}
      </div>
    );
  }

  const isCounter = template === 'counter';
  const isShelf = template === 'shelf';
  const isRegister = template === 'register';

  const pageBgClass = isRegister ? 'bg-[#F4F1EA]' : 'bg-slate-50';
  const headerClass = isCounter
    ? 'bg-brand text-white'
    : isShelf
      ? 'border-t-4 border-brand bg-white text-slate-900 border-b border-slate-200'
      : 'border-b-2 border-paper-line bg-paper text-slate-900';

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    store.mapQuery,
  )}&z=15&output=embed`;

  // Order days starting with Monday for readability in India
  const orderedHours = [1, 2, 3, 4, 5, 6, 0]
    .map((dayIdx) => store.hours.find((h) => h.day === dayIdx))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <div style={cssVars} className={`min-h-screen ${pageBgClass} pb-24 text-slate-900`}>
      <PwaRegistrar cacheKey={store.slug} />

      {/* Small demo banner on every page (per brief) */}
      <div className="border-b border-slate-200 bg-white px-4 py-1.5 text-center text-sm font-medium text-slate-700">
        {dict.demoBanner}
      </div>

      {/* Offline status banner when offline or simulated via ?demo=1 */}
      {showOfflineBanner ? (
        <div
          role="status"
          className="flex items-center justify-center gap-2 border-b border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-slate-900"
        >
          <WifiOff className="h-4 w-4 shrink-0 text-amber-800" aria-hidden="true" />
          <span>
            {dict.offlineLabel}
            {lastLoadedLabel ? ` · ${dict.offlineUpdatedPrefix} ${lastLoadedLabel}` : ''}
          </span>
        </div>
      ) : null}

      {/* SECTION 1: Header (Name/logo, Open or Closed in IST, Language switch) */}
      <header className={headerClass}>
        <div className="mx-auto max-w-3xl px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
                {/* Clean monogram tile — NEVER a red cross on white */}
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                    isCounter
                      ? 'bg-white text-brand-ink'
                      : 'bg-brand text-white'
                  }`}
                  aria-hidden="true"
                >
                  {getInitials(store.name)}
                </span>
                <div className="min-w-0">
                  <h1
                    className={`text-xl font-bold leading-tight sm:text-2xl ${
                      isCounter ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {store.name}
                  </h1>
                  {store.counterName ? (
                    <p
                      className={`mt-0.5 text-sm font-semibold ${
                        isCounter ? 'text-white/90' : 'text-brand-ink'
                      }`}
                    >
                      {store.counterName}
                    </p>
                  ) : null}
                </div>
              </div>

              <p
                className={`mt-2.5 flex items-center gap-1.5 text-sm font-medium ${
                  isCounter
                    ? 'text-white/95'
                    : openStatus.isOpen
                      ? 'text-brand-ink'
                      : 'text-slate-700'
                }`}
              >
                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{openStatus.label}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={toggleLanguage}
              className={`flex min-h-tap shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isCounter
                  ? 'border-white/40 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-white'
                  : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-100 focus-visible:outline-brand'
              }`}
              aria-label={`Switch language to ${dict.switchToLabel}`}
            >
              <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{dict.switchToLabel}</span>
            </button>
          </div>

          {/* Hospital pharmacy counter switcher (each counter has its own page, QR, licences & stock) */}
          {store.siblingCounters && store.siblingCounters.length > 1 ? (
            <nav
              aria-label={dict.counterLabel}
              className="mt-3 flex flex-wrap gap-2"
            >
              {store.siblingCounters.map((counter) => {
                const isCurrent = counter.slug === store.slug;
                return (
                  <Link
                    key={counter.slug}
                    href={`/s/${counter.slug}${isDemoMode ? '?demo=1' : ''}`}
                    className={`flex min-h-tap items-center rounded-lg border px-3 py-1.5 text-sm font-medium ${
                      isCurrent
                        ? isCounter
                          ? 'border-white bg-white text-brand-ink'
                          : 'border-brand bg-brand text-white'
                        : isCounter
                          ? 'border-white/35 bg-white/10 text-white hover:bg-white/20'
                          : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {language === 'hi' ? counter.labelHi : counter.labelEn}
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </div>
      </header>

      {/* SECTION 2: Sticky Medicine Search (stays at top while scrolling) */}
      <div
        className={`sticky top-0 z-30 border-b ${
          isRegister
            ? 'border-paper-line bg-paper'
            : 'border-slate-200 bg-white'
        }`}
      >
        <div className="mx-auto max-w-3xl px-4 py-3">
          <label htmlFor="medicine-search" className="sr-only">
            {dict.searchLabel}
          </label>
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-5 w-5 text-slate-500"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="medicine-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.searchPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className={`w-full rounded-xl border bg-white pl-11 pr-12 text-base text-slate-900 placeholder:text-slate-500 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 ${
                isCounter ? 'min-h-[52px] border-2 border-brand/70' : 'min-h-[48px] border-slate-300'
              }`}
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label={dict.clearSearch}
                className="absolute right-1.5 flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          {query.trim().length === 1 ? (
            <p className="mt-1.5 text-sm text-slate-600">{dict.searchMinCharsHint}</p>
          ) : null}
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-4 pt-3">
        {/* SECTION 3: Summary line (Licence details jump link + Stock updated date; NEVER "verified") */}
        <section
          aria-label={dict.licenceDetailsLink}
          className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 rounded-xl border px-3.5 py-2.5 text-sm ${
            isRegister
              ? 'border-paper-line bg-paper'
              : 'border-slate-200 bg-white'
          }`}
        >
          <a
            href="#licence-section"
            className="inline-flex min-h-[36px] items-center font-semibold text-brand-ink underline underline-offset-4 hover:text-brand-dark"
          >
            {dict.licenceDetailsLink}
          </a>

          <div className="text-right">
            <span className="text-slate-700">{dict.stockUpdatedOn(formattedStockDate)}</span>
            {isStaleStock ? (
              <p className="font-semibold text-red-700">
                {dict.staleStockWarning(daysSinceUpdate)}
              </p>
            ) : null}
          </div>
        </section>

        {/* SECTION 4: Medicine List (and Price List tab for hospitals) */}
        <section className="mt-4" aria-label={dict.medicinesTab}>
          {/* Hospital Price List tab bar */}
          {store.priceListEnabled ? (
            <div
              role="tablist"
              aria-label={dict.medicinesTab}
              className="mb-3 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'medicines'}
                onClick={() => setActiveTab('medicines')}
                className={`min-h-tap rounded-lg px-3 text-base font-semibold transition ${
                  activeTab === 'medicines'
                    ? 'bg-brand text-white'
                    : 'text-slate-800 hover:bg-slate-100'
                }`}
              >
                {dict.medicinesTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'priceList'}
                onClick={() => setActiveTab('priceList')}
                className={`min-h-tap rounded-lg px-3 text-base font-semibold transition ${
                  activeTab === 'priceList'
                    ? 'bg-brand text-white'
                    : 'text-slate-800 hover:bg-slate-100'
                }`}
              >
                {dict.priceListTab}
              </button>
            </div>
          ) : null}

          {/* Filter chips */}
          {pageState !== 'no-stock' && activeTab === 'medicines' ? (
            <div
              className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2"
              role="group"
              aria-label={dict.filterLabel}
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = activeFilter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveFilter(opt.key)}
                    className={`min-h-tap shrink-0 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                      active
                        ? 'border-brand bg-brand text-white'
                        : isRegister
                          ? 'border-paper-line bg-paper text-slate-800 hover:bg-stone-100'
                          : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {dict.filters[opt.labelKey]}
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Page State: No stock list yet */}
          {pageState === 'no-stock' ? (
            <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-6 text-center">
              <h2 className="text-lg font-bold text-slate-900">
                {dict.stockListNotAddedTitle}
              </h2>
              <p className="mt-2 text-base leading-relaxed text-slate-700">
                {dict.stockListNotAddedBody}
              </p>
              {generalWaUrl ? (
                <a
                  href={generalWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex min-h-tap items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-base font-semibold text-white hover:bg-brand-dark"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>{dict.askStoreOnWhatsApp}</span>
                </a>
              ) : null}
            </div>
          ) : slowSimLoading ? (
            /* Page State: Slow network skeleton (header & search already usable!) */
            <div className="mt-3 space-y-2.5" aria-live="polite" aria-busy="true">
              <p className="text-sm font-medium text-slate-600">{dict.loadingMedicines}</p>
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="h-4 w-2/3 rounded bg-slate-200" />
                  <div className="mt-2.5 h-3.5 w-1/2 rounded bg-slate-200" />
                  <div className="mt-3 h-3.5 w-1/3 rounded bg-slate-200" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-5 text-center">
              <p className="text-base font-medium text-red-800">{dict.errorLoadingStock}</p>
              <button
                type="button"
                onClick={() => setRetryToken((t) => t + 1)}
                className="mt-3 inline-flex min-h-tap items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white"
              >
                {dict.retry}
              </button>
            </div>
          ) : (
            <>
              {/* Fuzzy correction notice (e.g. "No exact match. Showing Paracetamol") */}
              {searchResult.fuzzyTerm ? (
                <div
                  role="status"
                  className="mt-2 rounded-xl border border-brand-border bg-brand-soft px-3.5 py-2.5 text-sm font-semibold text-slate-900"
                >
                  {dict.noExactMatchShowing(searchResult.fuzzyTerm)}
                </div>
              ) : null}

              {/* Result count line */}
              <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
                <span>
                  {dict.resultCount(
                    visibleItems.length,
                    fullDataLoaded
                      ? searchResult.total
                      : Math.max(searchResult.total, store.medicineCount),
                  )}
                </span>
                {loadingFullData && store.medicineCount > 20 ? (
                  <span>{dict.loadingMedicines}</span>
                ) : null}
              </div>

              {/* Empty search result */}
              {searchResult.items.length === 0 ? (
                <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-6 text-center">
                  <h2 className="text-lg font-bold text-slate-900">{dict.noMedicineFound}</h2>
                  <p className="mt-1.5 text-base text-slate-700">{dict.noMedicineFoundHint}</p>
                  {store.whatsapp ? (
                    <button
                      type="button"
                      onClick={handleAskMissing}
                      className="mt-4 inline-flex min-h-tap items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-base font-semibold text-white hover:bg-brand-dark"
                    >
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                      <span>{dict.askStoreOnWhatsApp}</span>
                    </button>
                  ) : null}
                </div>
              ) : activeTab === 'priceList' && store.priceListEnabled ? (
                <div className="mt-3">
                  <PriceListView items={visibleItems} template={template} dict={dict} />
                </div>
              ) : shelfGroups ? (
                /* Shelf template: medicines grouped under shelf-label headings */
                <div className="mt-3 space-y-5">
                  {shelfGroups.map((group) => (
                    <div key={group.category}>
                      <h2 className="rounded-t-lg border border-b-0 border-brand-border bg-brand-soft px-4 py-2 text-sm font-bold uppercase tracking-wide text-brand-ink">
                        {dict.shelfHeadings[group.category]}
                      </h2>
                      <div className="overflow-hidden rounded-b-lg border border-slate-200 bg-white">
                        {group.items.map((med) => (
                          <MedicineCard
                            key={med.id}
                            medicine={med}
                            template="shelf"
                            sellingRateEnabled={store.sellingRateEnabled}
                            canAskWhatsApp={Boolean(store.whatsapp)}
                            dict={dict}
                            onAsk={handleAskMedicine}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : isRegister ? (
                /* Register template: paper tones, thin ledger lines, compact rows */
                <div className="mt-3 overflow-hidden rounded-xl border border-paper-line bg-paper">
                  {visibleItems.map((med) => (
                    <MedicineCard
                      key={med.id}
                      medicine={med}
                      template="register"
                      sellingRateEnabled={store.sellingRateEnabled}
                      canAskWhatsApp={Boolean(store.whatsapp)}
                      dict={dict}
                      onAsk={handleAskMedicine}
                    />
                  ))}
                </div>
              ) : (
                /* Counter template: roomy card list */
                <div className="mt-3 space-y-2.5">
                  {visibleItems.map((med) => (
                    <MedicineCard
                      key={med.id}
                      medicine={med}
                      template={template}
                      sellingRateEnabled={store.sellingRateEnabled}
                      canAskWhatsApp={Boolean(store.whatsapp)}
                      dict={dict}
                      onAsk={handleAskMedicine}
                    />
                  ))}
                </div>
              )}

              {/* Show more button */}
              {remainingCount > 0 ? (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className={`flex min-h-tap w-full items-center justify-center rounded-xl border px-4 py-3 text-base font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                      isRegister
                        ? 'border-paper-line bg-paper text-brand-ink hover:bg-stone-100'
                        : 'border-brand bg-white text-brand-ink hover:bg-brand-soft'
                    }`}
                  >
                    {dict.showMore(remainingCount)}
                  </button>
                </div>
              ) : null}
            </>
          )}
        </section>

        {/* SECTION 5: Licence and Pharmacist (always marked "Provided by the store") */}
        <section
          id="licence-section"
          className={`mt-8 scroll-mt-24 rounded-2xl border p-4 sm:p-5 ${
            isRegister ? 'border-paper-line bg-paper' : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {dict.licenceSectionHeading}
              </h2>
              <p className="text-sm font-medium text-slate-600">
                {dict.providedByStore}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                searchInputRef.current?.focus();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="min-h-[36px] text-sm font-semibold text-brand-ink underline underline-offset-4"
            >
              {dict.jumpToTop}
            </button>
          </div>

          <dl className="mt-4 grid grid-cols-1 gap-3 text-base sm:grid-cols-2">
            <div>
              <dt className="text-sm text-slate-600">{dict.form20Label}</dt>
              <dd className="font-semibold text-slate-900">{store.licence.form20}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-600">{dict.form21Label}</dt>
              <dd className="font-semibold text-slate-900">{store.licence.form21}</dd>
            </div>
            {store.licence.otherNumber ? (
              <div className="sm:col-span-2">
                <dt className="text-sm text-slate-600">
                  {store.licence.otherLabel || dict.otherLicenceLabel}
                </dt>
                <dd className="font-semibold text-slate-900">{store.licence.otherNumber}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-sm text-slate-600">{dict.holderLabel}</dt>
              <dd className="font-medium text-slate-900">{store.licence.holderName}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-600">{dict.validityLabel}</dt>
              <dd className="font-medium text-slate-900">{store.licence.validity}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm text-slate-600">{dict.premisesAddressLabel}</dt>
              <dd className="font-medium text-slate-900">{store.licence.premisesAddress}</dd>
            </div>
          </dl>

          {/* Pharmacists (1 or more; initials shown if no photo) */}
          <div className="mt-5 border-t border-slate-200 pt-4">
            <h3 className="text-base font-bold text-slate-900">{dict.pharmacistHeading}</h3>
            <ul className="mt-3 space-y-3">
              {store.pharmacists.map((ph) => (
                <li key={ph.registrationNumber} className="flex items-center gap-3">
                  {ph.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ph.photoUrl}
                      alt={ph.name}
                      className="h-12 w-12 shrink-0 rounded-full border border-slate-200 object-cover"
                    />
                  ) : (
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-soft text-base font-bold text-brand-ink border border-brand-border"
                      aria-hidden="true"
                    >
                      {getInitials(ph.name)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-slate-900">{ph.name}</p>
                    <p className="text-sm text-slate-600">
                      {dict.pharmacistRegLabel}:{' '}
                      <span className="font-medium text-slate-900">
                        {ph.registrationNumber}
                      </span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* SECTION 6: Address, Opening Hours (today highlighted) & Tap-to-load Map */}
        <section
          className={`mt-5 rounded-2xl border p-4 sm:p-5 ${
            isRegister ? 'border-paper-line bg-paper' : 'border-slate-200 bg-white'
          }`}
        >
          <h2 className="text-lg font-bold text-slate-900">
            {dict.addressAndHoursHeading}
          </h2>

          <div className="mt-3 flex items-start gap-2.5 text-base text-slate-800">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-brand-ink" aria-hidden="true" />
            <p>{store.fullAddress}</p>
          </div>

          {/* Weekly opening hours with today highlighted */}
          <div className="mt-5">
            <h3 className="text-base font-semibold text-slate-900">{dict.hoursHeading}</h3>
            <ul className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden">
              {orderedHours.map((entry) => {
                const isToday = entry.day === openStatus.todayDay;
                return (
                  <li
                    key={entry.day}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm sm:text-base ${
                      isToday
                        ? 'bg-brand-soft font-semibold text-slate-900'
                        : 'bg-white text-slate-800'
                    }`}
                  >
                    <span>
                      {dict.dayNames[entry.day]}
                      {isToday ? (
                        <span className="ml-2 rounded bg-brand px-1.5 py-0.5 text-xs font-semibold text-white">
                          {dict.todayTag}
                        </span>
                      ) : null}
                      {entry.closed ? (
                        <span className="ml-2 text-sm text-slate-600">
                          ({dict.weeklyHoliday})
                        </span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-right">
                      {formatHoursRange(entry, dict)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Tap-to-load Map (saves mobile data!) */}
          <div className="mt-5">
            <h3 className="text-base font-semibold text-slate-900">{dict.mapHeading}</h3>
            {mapLoaded ? (
              <div className="mt-2 overflow-hidden rounded-xl border border-slate-200">
                <iframe
                  title={`${store.name} location map`}
                  src={mapEmbedUrl}
                  className="h-60 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : (
              <div className="mt-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                <p className="text-sm text-slate-700">{dict.mapTapHint}</p>
                <button
                  type="button"
                  onClick={() => setMapLoaded(true)}
                  className="mt-3 inline-flex min-h-tap items-center justify-center gap-2 rounded-xl border border-brand bg-white px-5 py-2.5 text-base font-semibold text-brand-ink hover:bg-brand-soft"
                >
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                  <span>{dict.loadMapButton}</span>
                </button>
              </div>
            )}

            {store.directionsUrl ? (
              <a
                href={store.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-brand-ink underline underline-offset-4"
              >
                <span>{dict.openInMapsLink}</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </section>

        {/* SECTION 7: Disclaimer (always visible in full) & Report wrong information link */}
        <section
          className={`mt-5 rounded-2xl border p-4 text-sm leading-relaxed text-slate-700 ${
            isRegister ? 'border-paper-line bg-paper' : 'border-slate-200 bg-white'
          }`}
        >
          <h2 className="text-base font-bold text-slate-900">{dict.disclaimerHeading}</h2>
          <p className="mt-1.5 text-slate-800">{dict.disclaimerBody}</p>
          <div className="mt-3 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex min-h-tap items-center text-sm font-semibold text-brand-ink underline underline-offset-4 hover:text-brand-dark"
            >
              {dict.reportLink}
            </button>
          </div>
        </section>
      </main>

      {/* SECTION 8: Fixed bottom contact bar (Call | WhatsApp | Directions; hides missing details) */}
      {hasAnyContact ? (
        <nav
          aria-label="Contact pharmacy"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-300 bg-white/95 backdrop-blur-sm"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="mx-auto flex max-w-3xl items-stretch divide-x divide-slate-200">
            {telUrl ? (
              <a
                href={telUrl}
                className="flex min-h-[56px] flex-1 items-center justify-center gap-2 px-2 text-base font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand"
              >
                <Phone className="h-5 w-5 shrink-0 text-brand-ink" aria-hidden="true" />
                <span>{dict.callAction}</span>
              </a>
            ) : null}
            {generalWaUrl ? (
              <a
                href={generalWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[56px] flex-1 items-center justify-center gap-2 bg-brand px-2 text-base font-semibold text-white hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
              >
                <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{dict.whatsAppAction}</span>
              </a>
            ) : null}
            {store.directionsUrl ? (
              <a
                href={store.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[56px] flex-1 items-center justify-center gap-2 px-2 text-base font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand"
              >
                <Navigation className="h-5 w-5 shrink-0 text-brand-ink" aria-hidden="true" />
                <span>{dict.directionsAction}</span>
              </a>
            ) : null}
          </div>
        </nav>
      ) : null}

      {/* WhatsApp message preview dialog */}
      <AskWhatsAppModal
        open={Boolean(askMessage)}
        message={askMessage ?? ''}
        whatsappDigits={store.whatsapp}
        dict={dict}
        onClose={() => setAskMessage(null)}
      />

      {/* Report wrong information dialog */}
      <ReportModal
        open={reportOpen}
        dict={dict}
        onClose={() => setReportOpen(false)}
      />

      {/* ?demo=1 only: small floating Demo options button */}
      {isDemoMode ? (
        <DemoOptionsDrawer
          currentSlug={store.slug}
          template={template}
          colorHex={colorHex}
          pageState={pageState}
          dict={dict}
          onSelectStore={(slug) => router.push(`/s/${slug}?demo=1`)}
          onSelectTemplate={setTemplate}
          onSelectColor={setColorHex}
          onSelectState={setPageState}
        />
      ) : null}
    </div>
  );
}
