import type { Language } from '@/types/pharmacy';

export interface Dictionary {
  language: Language;
  switchToLabel: string;
  demoBanner: string;
  offlineLabel: string;
  offlineUpdatedPrefix: string;
  openNow: string;
  open24Hours: string;
  openTill: (time: string) => string;
  closedNow: string;
  opensTodayAt: (time: string) => string;
  opensTomorrowAt: (time: string) => string;
  opensOnDayAt: (day: string, time: string) => string;
  dayNames: [string, string, string, string, string, string, string];
  dayShortNames: [string, string, string, string, string, string, string];
  todayTag: string;
  weeklyHoliday: string;
  closedDay: string;
  counterLabel: string;
  otherCounterLabel: string;

  // Search
  searchLabel: string;
  searchPlaceholder: string;
  searchHint: string;
  searchMinCharsHint: string;
  clearSearch: string;
  noExactMatchPrefix: string;
  noExactMatchShowing: (term: string) => string;
  noMedicineFound: string;
  noMedicineFoundHint: string;
  askStoreOnWhatsApp: string;
  resultCount: (shown: number, total: number) => string;
  searchResultsLabel: string;

  // Summary line
  licenceDetailsLink: string;
  stockUpdatedOn: (date: string) => string;
  staleStockWarning: (days: number) => string;

  // Tabs & Filters
  medicinesTab: string;
  priceListTab: string;
  filterLabel: string;
  filters: {
    all: string;
    inStock: string;
    tablet: string;
    syrup: string;
    cream: string;
    injection: string;
    other: string;
  };
  shelfHeadings: {
    tablet: string;
    syrup: string;
    cream: string;
    injection: string;
    other: string;
  };

  // Medicine card
  inStock: string;
  outOfStock: string;
  mrpLabel: string;
  sellingRateLabel: string;
  prescriptionNeeded: string;
  askButton: string;
  showMore: (remaining: number) => string;
  loadingMedicines: string;
  stockListNotAddedTitle: string;
  stockListNotAddedBody: string;
  errorLoadingStock: string;
  retry: string;

  // Hospital Price list
  ptrExplanationTitle: string;
  ptrExplanation: string;
  ptcExplanationTitle: string;
  ptcExplanation: string;
  priceListColumns: {
    manufacturer: string;
    brand: string;
    generic: string;
    ptr: string;
    ptc: string;
  };

  // WhatsApp prefill & Ask dialog
  whatsAppAskMessage: (medicineName: string, strength: string, pack: string) => string;
  whatsAppSearchMissingMessage: (query: string) => string;
  whatsAppGeneralMessage: (storeName: string) => string;
  askDialogTitle: string;
  askDialogSubtitle: string;
  openWhatsAppButton: string;
  cancelButton: string;

  // Licence & Pharmacist
  licenceSectionHeading: string;
  providedByStore: string;
  form20Label: string;
  form21Label: string;
  otherLicenceLabel: string;
  holderLabel: string;
  premisesAddressLabel: string;
  validityLabel: string;
  pharmacistHeading: string;
  pharmacistRegLabel: string;
  jumpToTop: string;

  // Address, Hours & Map
  addressAndHoursHeading: string;
  addressLabel: string;
  hoursHeading: string;
  mapHeading: string;
  loadMapButton: string;
  mapTapHint: string;
  openInMapsLink: string;

  // Disclaimer & Report
  disclaimerHeading: string;
  disclaimerBody: string;
  reportLink: string;
  reportTitle: string;
  reportIntro: string;
  reportReasonLabel: string;
  reportReasons: string[];
  reportNoteLabel: string;
  reportNotePlaceholder: string;
  reportSubmit: string;
  reportThanksTitle: string;
  reportThanksBody: string;
  closeButton: string;

  // Bottom Contact Bar
  callAction: string;
  whatsAppAction: string;
  directionsAction: string;

  // Special Page States
  notLiveTitle: string;
  notLiveBody: string;
  unknownLinkTitle: string;
  unknownLinkBody: string;
  backToDemoDirectory: string;

  // Demo options panel (?demo=1)
  demoOptionsButton: string;
  demoOptionsTitle: string;
  demoStoreLabel: string;
  demoTemplateLabel: string;
  demoColourLabel: string;
  demoCustomColourLabel: string;
  demoContrastAutoDarkened: string;
  demoStateLabel: string;
  demoStates: {
    live: string;
    'not-live': string;
    unknown: string;
    'no-stock': string;
    'stale-stock': string;
    closed: string;
    'slow-network': string;
    offline: string;
  };
  templateNames: {
    counter: string;
    shelf: string;
    register: string;
  };
  colourNames: {
    green: string;
    blue: string;
    teal: string;
    purple: string;
    amber: string;
  };
}
