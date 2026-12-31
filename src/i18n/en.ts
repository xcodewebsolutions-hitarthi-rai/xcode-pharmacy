import type { Dictionary } from './types';

export const PRODUCT_NAME_EN = 'Xcode Pharmacy Store';

export const en: Dictionary = {
  language: 'en',
  switchToLabel: 'हिन्दी',
  demoBanner: 'Demo page, sample data',
  offlineLabel: 'Offline',
  offlineUpdatedPrefix: 'Last loaded on',
  openNow: 'Open now',
  open24Hours: 'Open 24 hours',
  openTill: (time) => `Open now, till ${time}`,
  closedNow: 'Closed',
  opensTodayAt: (time) => `Closed. Opens today at ${time}`,
  opensTomorrowAt: (time) => `Closed. Opens tomorrow at ${time}`,
  opensOnDayAt: (day, time) => `Closed. Opens ${day} at ${time}`,
  dayNames: [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ],
  dayShortNames: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  todayTag: 'Today',
  weeklyHoliday: 'Weekly holiday',
  closedDay: 'Closed',
  counterLabel: 'Counter',
  otherCounterLabel: 'Switch counter',

  // Search
  searchLabel: 'Search medicine or salt',
  searchPlaceholder: 'Search medicine or salt (e.g. Paracetamol, पैरासिटामोल)',
  searchHint: 'Works with brand names, salt names, spelling mistakes and Hindi.',
  searchMinCharsHint: 'Type at least 2 letters to search.',
  clearSearch: 'Clear search',
  noExactMatchPrefix: 'No exact match.',
  noExactMatchShowing: (term) => `No exact match. Showing ${term}`,
  noMedicineFound: 'No medicine found',
  noMedicineFoundHint: 'This name is not in the store’s list. You can ask the store directly on WhatsApp.',
  askStoreOnWhatsApp: 'Ask on WhatsApp',
  resultCount: (shown, total) => `Showing ${shown} of ${total}`,
  searchResultsLabel: 'Search results',

  // Summary line
  licenceDetailsLink: 'Licence details',
  stockUpdatedOn: (date) => `Stock updated on ${date}`,
  staleStockWarning: (days) => `Updated ${days} days ago. Please call to confirm.`,

  // Tabs & Filters
  medicinesTab: 'Medicines',
  priceListTab: 'Price list',
  filterLabel: 'Filter medicines',
  filters: {
    all: 'All',
    inStock: 'In stock',
    tablet: 'Tablets',
    syrup: 'Syrups',
    cream: 'Creams',
    injection: 'Injections',
    other: 'Other',
  },
  shelfHeadings: {
    tablet: 'Tablets & Capsules',
    syrup: 'Syrups & Liquids',
    cream: 'Creams, Gels & Ointments',
    injection: 'Injections & IV',
    other: 'Other Items',
  },

  // Medicine card
  inStock: 'In stock',
  outOfStock: 'Out of stock',
  mrpLabel: 'MRP',
  sellingRateLabel: 'Rate',
  prescriptionNeeded: 'Prescription needed',
  askButton: 'Ask',
  showMore: (remaining) => `Show more (${remaining} left)`,
  loadingMedicines: 'Loading medicines…',
  stockListNotAddedTitle: 'Stock list not added yet',
  stockListNotAddedBody:
    'This pharmacy has not added its medicine list yet. Message on WhatsApp or call to ask about a medicine.',
  errorLoadingStock: 'Could not load the medicine list right now.',
  retry: 'Try again',

  // Hospital Price list
  ptrExplanationTitle: 'PTR (Price to Retailer)',
  ptrExplanation: 'The rate the pharmacy pays to buy this medicine.',
  ptcExplanationTitle: 'PTC (Price to Customer)',
  ptcExplanation: 'The price the pharmacy charges the patient.',
  priceListColumns: {
    manufacturer: 'Manufacturer',
    brand: 'Brand name',
    generic: 'Generic name',
    ptr: 'PTR',
    ptc: 'PTC',
  },

  // WhatsApp prefill & Ask dialog
  whatsAppAskMessage: (medicineName, strength, pack) => {
    const details = [medicineName, strength].filter(Boolean).join(' ');
    const packText = pack ? ` (${pack.toLowerCase()})` : '';
    return `Hello, is ${details}${packText} available today?`;
  },
  whatsAppSearchMissingMessage: (query) =>
    `Hello, do you have "${query}" available today?`,
  whatsAppGeneralMessage: (storeName) =>
    `Hello ${storeName}, I would like to ask about medicine availability.`,
  askDialogTitle: 'Ask on WhatsApp',
  askDialogSubtitle: 'This message will be ready in WhatsApp. You can edit it before sending.',
  openWhatsAppButton: 'Open WhatsApp',
  cancelButton: 'Cancel',

  // Licence & Pharmacist
  licenceSectionHeading: 'Licence and pharmacist',
  providedByStore: 'Provided by the store',
  form20Label: 'Form 20 licence',
  form21Label: 'Form 21 licence',
  otherLicenceLabel: 'Other licence',
  holderLabel: 'Licence holder',
  premisesAddressLabel: 'Premises address',
  validityLabel: 'Validity',
  pharmacistHeading: 'Registered pharmacist',
  pharmacistRegLabel: 'Registration no.',
  jumpToTop: 'Back to search',

  // Address, Hours & Map
  addressAndHoursHeading: 'Address, hours and map',
  addressLabel: 'Address',
  hoursHeading: 'Opening hours',
  mapHeading: 'Location map',
  loadMapButton: 'Load map',
  mapTapHint: 'Map loads only when tapped to save mobile data.',
  openInMapsLink: 'Open in Google Maps',

  // Disclaimer & Report
  disclaimerHeading: 'Disclaimer',
  disclaimerBody:
    `Information on this page is provided by the pharmacy, which is responsible for it. ${PRODUCT_NAME_EN} has not verified it. We do not sell medicines online. This page is for information only and does not take orders, payments or prescriptions. ${PRODUCT_NAME_EN} is a private service, not a government website.`,
  reportLink: 'Report wrong information',
  reportTitle: 'Report wrong information',
  reportIntro: 'Tell us what looks wrong on this page. In this demo, nothing is sent to a server.',
  reportReasonLabel: 'What is wrong?',
  reportReasons: [
    'Medicine stock status is wrong',
    'Phone number or WhatsApp is wrong',
    'Opening hours or address is wrong',
    'Licence or pharmacist detail looks wrong',
    'Price looks wrong',
    'Other issue',
  ],
  reportNoteLabel: 'Short note (optional)',
  reportNotePlaceholder: 'Share a brief detail…',
  reportSubmit: 'Submit report',
  reportThanksTitle: 'Thank you',
  reportThanksBody: 'Thanks for letting us know. This is a demo page, so no report was saved.',
  closeButton: 'Close',

  // Bottom Contact Bar
  callAction: 'Call',
  whatsAppAction: 'WhatsApp',
  directionsAction: 'Directions',

  // Special Page States
  notLiveTitle: 'Page not available',
  notLiveBody: 'This pharmacy page is not available now.',
  unknownLinkTitle: 'Pharmacy not found',
  unknownLinkBody: 'We could not find this pharmacy. Please check the QR code or web address.',
  backToDemoDirectory: 'View all demo stores',

  // Demo options panel (?demo=1)
  demoOptionsButton: 'Demo options',
  demoOptionsTitle: 'Demo options',
  demoStoreLabel: 'Store',
  demoTemplateLabel: 'Template',
  demoColourLabel: 'Store colour',
  demoCustomColourLabel: 'Custom hex',
  demoContrastAutoDarkened: 'Darkened automatically so text stays easy to read.',
  demoStateLabel: 'Page state',
  demoStates: {
    live: 'Live',
    'not-live': 'Not live (unpaid / preview)',
    unknown: 'Unknown link',
    'no-stock': 'No stock list yet',
    'stale-stock': 'Stock not updated (> 7 days)',
    closed: 'Closed now',
    'slow-network': 'Slow network',
    offline: 'No internet (Offline)',
  },
  templateNames: {
    counter: 'Counter',
    shelf: 'Shelf',
    register: 'Register',
  },
  colourNames: {
    green: 'Green',
    blue: 'Blue',
    teal: 'Dark teal',
    purple: 'Plum',
    amber: 'Deep amber',
  },
};
